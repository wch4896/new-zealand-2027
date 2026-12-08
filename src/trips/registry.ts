import type { Trip } from './types';

/**
 * The always-bundled list of trips: just enough to route an invite code and draw the
 * trip switcher. Each trip's full data is a separate chunk loaded on first use.
 */
export type TripEntry = {
  id: string;
  invitePrefix: string;
  title: string;
  emoji: string;
  startDate: string;
  endDate: string;
  load(): Promise<Trip>;
};

export const tripIndex: TripEntry[] = [
  {
    id: 'nz-2027',
    invitePrefix: 'NZ27',
    title: '紐西蘭南島自駕 2027',
    emoji: '🇳🇿',
    startDate: '2027-03-26',
    endDate: '2027-04-05',
    load: () => import('./nz-2027').then((m) => m.nz2027),
  },
];

export function tripEntry(tripId: string): TripEntry | undefined {
  return tripIndex.find((t) => t.id === tripId);
}

export function tripIdForInvitePrefix(prefix: string): string | undefined {
  return tripIndex.find((t) => t.invitePrefix === prefix.toUpperCase())?.id;
}

export async function loadTrip(tripId: string): Promise<Trip | undefined> {
  return tripEntry(tripId)?.load();
}
