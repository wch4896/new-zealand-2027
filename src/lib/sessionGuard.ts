import { type SessionStore, withoutTrip } from './session';

/**
 * Saved trips are only usable while the anonymous account they were joined with
 * still exists (iOS may evict IndexedDB but keep localStorage). An auth error keeps everything.
 */
export async function pruneStore(store: SessionStore, currentUid: () => Promise<string | null>): Promise<SessionStore> {
  let uid: string | null;
  try {
    uid = await currentUid();
  } catch {
    return store;
  }
  const stale = store.sessions.filter((s) => s.uid !== uid);
  return stale.reduce((st, s) => withoutTrip(st, s.tripId), store);
}
