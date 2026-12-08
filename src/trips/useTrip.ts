import { useEffect, useState } from 'preact/hooks';
import { loadTrip } from './registry';
import type { Trip } from './types';

export type TripState = { status: 'loading' } | { status: 'ready'; trip: Trip } | { status: 'missing' } | { status: 'error' };

export function useTrip(tripId: string | undefined): TripState {
  const [state, setState] = useState<TripState>({ status: 'loading' });
  useEffect(() => {
    if (!tripId) return;
    let live = true;
    setState({ status: 'loading' });
    loadTrip(tripId)
      .then((trip) => live && setState(trip ? { status: 'ready', trip } : { status: 'missing' }))
      .catch(() => live && setState({ status: 'error' }));
    return () => {
      live = false;
    };
  }, [tripId]);
  return state;
}
