import { FirebaseError } from 'firebase/app';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ensureSignedIn, getDb } from '../../lib/firebase';
import { parseInviteCode, type Session } from '../../lib/session';
import type { MemberId } from '../../trips/types';

export class JoinError extends Error {
  constructor(readonly kind: 'bad-code' | 'offline' | 'unknown') {
    super(`join failed: ${kind}`);
    this.name = 'JoinError';
  }
}

const TIMEOUT_MS = 15_000;

/** Signs in anonymously and registers this device as `memberId` of the invited trip. */
export async function joinTrip(code: string, memberId: MemberId): Promise<Session> {
  const parsed = parseInviteCode(code);
  if (!parsed) throw new JoinError('bad-code');
  if (!navigator.onLine) throw new JoinError('offline');
  try {
    const uid = await ensureSignedIn();
    const write = setDoc(doc(getDb(), `trips/${parsed.tripId}/members/${uid}`), {
      memberId,
      code: parsed.code,
      joinedAt: serverTimestamp(),
    });
    // With offline persistence a write can hang waiting for the server; give up and report.
    await Promise.race([
      write,
      new Promise((_, reject) => setTimeout(() => reject(new JoinError('offline')), TIMEOUT_MS)),
    ]);
    return { tripId: parsed.tripId, memberId, uid };
  } catch (e) {
    if (e instanceof JoinError) throw e;
    if (e instanceof FirebaseError && e.code === 'permission-denied') throw new JoinError('bad-code');
    if (e instanceof FirebaseError && (e.code === 'unavailable' || e.code === 'auth/network-request-failed')) throw new JoinError('offline');
    throw new JoinError('unknown');
  }
}

/** Member docs are immutable, so switching identity means a fresh anonymous account. */
export async function leaveTrip(): Promise<void> {
  const { signOut } = await import('firebase/auth');
  const { getAuthClient } = await import('../../lib/firebase');
  await signOut(getAuthClient()).catch(() => {});
}
