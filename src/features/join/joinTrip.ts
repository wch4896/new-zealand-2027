import { deleteDoc, doc, getDocFromServer, serverTimestamp, setDoc } from 'firebase/firestore';
import { ensureSignedIn, getDb } from '../../lib/firebase';
import { parseInviteCode, type Session } from '../../lib/session';

export class JoinError extends Error {
  constructor(readonly kind: 'bad-code' | 'bad-name' | 'offline' | 'unknown') {
    super(`join failed: ${kind}`);
    this.name = 'JoinError';
  }
}

export type JoinDeps = {
  signIn(): Promise<string>;
  /** The name registered for this uid, read from the server (never the cache). */
  readMember(tripId: string, uid: string): Promise<string | null>;
  writeMember(tripId: string, uid: string, name: string, code: string): Promise<void>;
  timeoutMs: number;
};

const codeOf = (e: unknown) => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : '');

/**
 * Joining is idempotent: member docs are immutable, so a retry after a lost ack
 * must find the existing registration rather than attempt an update (denied).
 * The whole attempt, sign-in included, is bounded by one timeout.
 */
export function createJoin(deps: JoinDeps) {
  return async function join(code: string, typedName: string): Promise<Session> {
    const parsed = parseInviteCode(code);
    if (!parsed) throw new JoinError('bad-code');
    const name = typedName.trim().slice(0, 20);
    if (!name) throw new JoinError('bad-name');
    if (!navigator.onLine) throw new JoinError('offline');
    const { tripId } = parsed;

    const attempt = async (): Promise<Session> => {
      const uid = await deps.signIn();
      const readExisting = async () => {
        try {
          return await deps.readMember(tripId, uid);
        } catch (e) {
          if (codeOf(e) === 'permission-denied') return null; // not a member yet
          throw e;
        }
      };
      const existing = await readExisting();
      if (existing) return { tripId, name: existing, uid };
      try {
        await deps.writeMember(tripId, uid, name, parsed.code);
      } catch (e) {
        if (codeOf(e) !== 'permission-denied') throw e;
        const landed = await readExisting();
        if (landed) return { tripId, name: landed, uid };
        throw new JoinError('bad-code');
      }
      return { tripId, name, uid };
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        attempt(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new JoinError('offline')), deps.timeoutMs);
        }),
      ]);
    } catch (e) {
      if (e instanceof JoinError) throw e;
      const c = codeOf(e);
      if (c === 'unavailable' || c === 'auth/network-request-failed' || c === 'deadline-exceeded') throw new JoinError('offline');
      throw new JoinError('unknown');
    } finally {
      clearTimeout(timer);
    }
  };
}

export const joinTrip = createJoin({
  signIn: ensureSignedIn,
  async readMember(tripId, uid) {
    const snap = await getDocFromServer(doc(getDb(), `trips/${tripId}/members/${uid}`));
    if (!snap.exists()) return null;
    const d = snap.data();
    // Registrations made before names were typed hold a memberId instead.
    return typeof d.name === 'string' ? d.name : String(d.memberId ?? '');
  },
  writeMember: (tripId, uid, name, code) =>
    setDoc(doc(getDb(), `trips/${tripId}/members/${uid}`), { name, code, joinedAt: serverTimestamp() }),
  timeoutMs: 15_000,
});

/** Runs a write that must reach the server, bounded by a timeout. */
async function confirmed(write: () => Promise<void>, timeoutMs: number): Promise<void> {
  if (!navigator.onLine) throw new JoinError('offline');
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      write(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new JoinError('offline')), timeoutMs);
      }),
    ]);
  } catch (e) {
    throw e instanceof JoinError ? e : new JoinError(codeOf(e) === 'unavailable' ? 'offline' : 'unknown');
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Leaving deletes only this device's registration in that trip. It must reach the server:
 * a leftover registration would make a later re-join keep the old identity.
 */
export function createLeave(deps: { deleteMember(tripId: string, uid: string): Promise<void>; timeoutMs: number }) {
  return (session: Session) => confirmed(() => deps.deleteMember(session.tripId, session.uid), deps.timeoutMs);
}

export const leaveTrip = createLeave({
  deleteMember: (tripId, uid) => deleteDoc(doc(getDb(), `trips/${tripId}/members/${uid}`)),
  timeoutMs: 15_000,
});
