import { collection, doc, onSnapshot, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { useEffect, useState } from 'preact/hooks';
import { getDb } from '../../lib/firebase';
import type { ActivityId } from '../../trips/types';
import type { ActivityStatusDoc } from './resolveActivity';

/** Live activity statuses for a trip, including how many local edits await the server. */
type StatusesState = { statuses: Record<ActivityId, ActivityStatusDoc>; pendingWrites: number; error?: boolean };

export function useActivityStatuses(tripId: string): StatusesState {
  const [state, setState] = useState<StatusesState>({ statuses: {}, pendingWrites: 0 });
  useEffect(
    () =>
      onSnapshot(
        collection(getDb(), `trips/${tripId}/activityStatus`),
        { includeMetadataChanges: true },
        (snap) => {
          const statuses: Record<ActivityId, ActivityStatusDoc> = {};
          let pendingWrites = 0;
          snap.forEach((d) => {
            // Pending server timestamps read as null until the write lands; estimate them locally.
            const data = d.data({ serverTimestamps: 'estimate' });
            const at = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date();
            statuses[d.id] = { ...(data as Omit<ActivityStatusDoc, 'updatedAt'>), updatedAt: at };
            if (d.metadata.hasPendingWrites) pendingWrites++;
          });
          setState({ statuses, pendingWrites });
        },
        (err) => {
          console.warn('activity status listener failed', err);
          setState((s) => ({ ...s, error: true }));
        },
      ),
    [tripId],
  );
  return state;
}

export function setActivityStatus(
  tripId: string,
  activityId: ActivityId,
  next: Omit<ActivityStatusDoc, 'updatedAt'>,
): Promise<void> {
  const data: Record<string, unknown> = { status: next.status, updatedBy: next.updatedBy, updatedAt: serverTimestamp() };
  if (next.byName) data.byName = next.byName.slice(0, 20);
  if (next.slotId) data.slotId = next.slotId;
  if (next.note) data.note = next.note.slice(0, 200);
  return setDoc(doc(getDb(), `trips/${tripId}/activityStatus/${activityId}`), data);
}
