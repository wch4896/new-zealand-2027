import { deleteDoc, doc, getDocFromServer, serverTimestamp, setDoc } from 'firebase/firestore';
import { ensureSignedIn, getDb } from '../../lib/firebase';
import { parseInviteCode, type Session } from '../../lib/session';
import type { MemberId } from '../../trips/types';

export class JoinError extends Error {
  constructor(readonly kind: 'bad-code' | 'offline' | 'unknown') {
    super(`join failed: ${kind}`);
    this.name = 'JoinError';
  }
}

export type JoinDeps = {
  signIn(): Promise<string>;
  /** The memberId registered for this uid, read from the server (never the cache). */
  readMember(tripId: string, uid: string): Promise<MemberId | null>;
  writeMember(tripId: string, uid: string, memberId: MemberId, code: string): Promise<void>;
  timeoutMs: number;
};

const codeOf = (e: unknown) => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : '');

/**
 * Joining is idempotent: member docs are immutable, so a retry after a lost ack
 * must find the existing registration rather than attempt an update (denied).
 * The whole attempt, sign-in included, is bounded by one timeout.
 */
export function createJoin(deps: JoinDeps) {
  return async function join(code: string, memberId: MemberId): Promise<Session> {
    const parsed = parseInviteCode(code);
    if (!parsed) throw new JoinError('bad-code');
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
      if (existing) return { tripId, memberId: existing, uid };
      try {
        await deps.writeMember(tripId, uid, memberId, parsed.code);
      } catch (e) {
        if (codeOf(e) !== 'permission-denied') throw e;
        const landed = await readExisting();
        if (landed) return { tripId, memberId: landed, uid };
        throw new JoinError('bad-code');
      }
      return { tripId, memberId, uid };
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
    return snap.exists() ? (snap.data().memberId as MemberId) : null;
  },
  writeMember: (tripId, uid, memberId, code) =>
    setDoc(doc(getDb(), `trips/${tripId}/members/${uid}`), { memberId, code, joinedAt: serverTimestamp() }),
  timeoutMs: 15_000,
});

/**
 * Leaving deletes only this device's registration in that trip. It must reach the server:
 * a leftover registration would make a later re-join keep the old identity.
 */
export function createLeave(deps: { deleteMember(tripId: string, uid: string): Promise<void>; timeoutMs: number }) {
  return async function leave(session: Session): Promise<void> {
    if (!navigator.onLine) throw new JoinError('offline');
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        deps.deleteMember(session.tripId, session.uid),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new JoinError('offline')), deps.timeoutMs);
        }),
      ]);
    } catch (e) {
      throw e instanceof JoinError ? e : new JoinError(codeOf(e) === 'unavailable' ? 'offline' : 'unknown');
    } finally {
      clearTimeout(timer);
    }
  };
}

export const leaveTrip = createLeave({
  deleteMember: (tripId, uid) => deleteDoc(doc(getDb(), `trips/${tripId}/members/${uid}`)),
  timeoutMs: 15_000,
});
