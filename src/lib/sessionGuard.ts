import type { Session } from './session';

/**
 * The saved session is only usable while the anonymous auth account it was made with
 * still exists (iOS may evict IndexedDB but keep localStorage). Errors keep the session.
 */
export async function sessionStillValid(session: Session, currentUid: () => Promise<string | null>): Promise<boolean> {
  try {
    return (await currentUid()) === session.uid;
  } catch {
    return true;
  }
}
