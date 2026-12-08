import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { useEffect, useState } from 'preact/hooks';
import { getDb } from '../../lib/firebase';
import type { PlaceId } from '../../trips/types';
import type { Stamp } from './passport';

/** Everyone's stamps for a trip, live. A stamp made offline shows at once and syncs later. */
export function useStamps(tripId: string): Stamp[] {
  const [stamps, setStamps] = useState<Stamp[]>([]);
  useEffect(
    () =>
      onSnapshot(
        collection(getDb(), `trips/${tripId}/stamps`),
        (snap) => {
          const out: Stamp[] = [];
          snap.forEach((d) => {
            const data = d.data({ serverTimestamps: 'estimate' });
            out.push({
              uid: data.uid,
              byName: data.byName,
              placeId: data.placeId,
              at: data.at instanceof Timestamp ? data.at.toDate() : new Date(),
            });
          });
          setStamps(out);
        },
        (err) => console.warn('stamps listener failed', err),
      ),
    [tripId],
  );
  return stamps;
}

const stampRef = (tripId: string, uid: string, placeId: PlaceId) => doc(getDb(), `trips/${tripId}/stamps/${uid}_${placeId}`);

export function addStamp(tripId: string, me: { uid: string; name: string }, placeId: PlaceId): Promise<void> {
  return setDoc(stampRef(tripId, me.uid, placeId), { uid: me.uid, byName: me.name.slice(0, 20), placeId, at: serverTimestamp() });
}

export function removeStamp(tripId: string, uid: string, placeId: PlaceId): Promise<void> {
  return deleteDoc(stampRef(tripId, uid, placeId));
}
