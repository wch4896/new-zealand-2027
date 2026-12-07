import { useEffect, useState } from 'preact/hooks';
import type { DayId, PlaceId } from './trips/types';

export type Route =
  | { tab: 'today' }
  | { tab: 'itinerary'; dayId?: DayId }
  | { tab: 'us' }
  | { tab: 'info' }
  | { tab: 'place'; placeId: PlaceId };

const SEG = /^[a-z0-9-]+$/i;

export function parseHash(hash: string): Route {
  const [tab, arg, extra] = hash.replace(/^#\/?/, '').split('/');
  if (extra !== undefined) return { tab: 'today' };
  switch (tab) {
    case 'today':
    case 'us':
    case 'info':
      return arg === undefined ? { tab } : { tab: 'today' };
    case 'itinerary':
      if (arg === undefined) return { tab: 'itinerary' };
      return /^d\d+$/.test(arg) ? { tab: 'itinerary', dayId: arg as DayId } : { tab: 'today' };
    case 'place':
      return arg && SEG.test(arg) ? { tab: 'place', placeId: arg } : { tab: 'today' };
    default:
      return { tab: 'today' };
  }
}

export function toHash(r: Route): string {
  switch (r.tab) {
    case 'itinerary':
      return r.dayId ? `#/itinerary/${r.dayId}` : '#/itinerary';
    case 'place':
      return `#/place/${r.placeId}`;
    default:
      return `#/${r.tab}`;
  }
}

export function navigate(r: Route): void {
  location.hash = toHash(r);
}

export function useRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return [route, navigate];
}
