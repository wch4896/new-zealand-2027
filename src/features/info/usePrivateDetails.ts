import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'preact/hooks';
import { getDb } from '../../lib/firebase';
import type { ActivityId, StayId } from '../../trips/types';

export type PrivateDetails = {
  flightPnr?: Record<string, string>;
  stays?: Record<StayId, { address?: string; host?: string; checkInNotes?: string; bookingRef?: string }>;
  activities?: Record<ActivityId, { bookingRef?: string; notes?: string }>;
  car?: { bookingRef?: string };
};

export type PrivateState =
  | { status: 'loading' }
  | { status: 'ready'; data: PrivateDetails }
  | { status: 'missing' }
  | { status: 'error' };

/** Booking refs and addresses live only in Firestore, readable by trip members, cached offline. */
export function usePrivateDetails(tripId: string): PrivateState {
  const [state, setState] = useState<PrivateState>({ status: 'loading' });
  useEffect(
    () =>
      onSnapshot(
        doc(getDb(), `trips/${tripId}/private/details`),
        (snap) => {
          // A cache-only miss while offline is not proof the doc is absent; keep waiting.
          if (!snap.exists() && snap.metadata.fromCache) return;
          setState(snap.exists() ? { status: 'ready', data: snap.data() as PrivateDetails } : { status: 'missing' });
        },
        (err) => {
          console.warn('private details unavailable', err);
          setState({ status: 'error' });
        },
      ),
    [tripId],
  );
  return state;
}
