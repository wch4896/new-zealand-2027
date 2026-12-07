import { nz2027 } from './nz-2027';
import type { Trip } from './types';

const trips: Trip[] = [nz2027];

export function getTrip(tripId: string): Trip | undefined {
  return trips.find((t) => t.id === tripId);
}

export function tripIdForInvitePrefix(prefix: string): string | undefined {
  return trips.find((t) => t.invitePrefix === prefix.toUpperCase())?.id;
}
