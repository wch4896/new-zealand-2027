import type { Place, PlaceId, Trip } from '../../trips/types';

export type Stamp = { uid: string; byName: string; placeId: PlaceId; at: Date };
export type PassportPage = { place: Place; dayN?: number; stamp?: Stamp };

/**
 * One page per sight on the plan, in the order the trip reaches it, marked with my stamp if I
 * have one. A sight I stamped that was not on the plan (a rainy-day backup) is added after.
 */
export function passportPages(trip: Trip, stamps: Stamp[], uid: string): PassportPage[] {
  const mine = new Map(stamps.filter((s) => s.uid === uid).map((s) => [s.placeId, s]));
  const pages: PassportPage[] = [];
  const seen = new Set<PlaceId>();
  trip.days.forEach((day, i) => {
    for (const item of day.items) {
      const place = item.placeId ? trip.places[item.placeId] : undefined;
      if (!place || place.kind !== 'spot' || seen.has(place.id)) continue;
      seen.add(place.id);
      pages.push({ place, dayN: i + 1, stamp: mine.get(place.id) });
    }
  });
  for (const s of [...mine.values()].sort(byTime)) {
    const place = trip.places[s.placeId];
    if (place && !seen.has(place.id)) {
      seen.add(place.id);
      pages.push({ place, stamp: s });
    }
  }
  return pages;
}

const byTime = (a: Stamp, b: Stamp) => a.at.getTime() - b.at.getTime();

/** Everyone who stamped this place, earliest first. */
export function stampsAt(stamps: Stamp[], placeId: PlaceId): Stamp[] {
  return stamps.filter((s) => s.placeId === placeId).sort(byTime);
}

/** How many stamps each person has, most first. */
export function leaderboard(stamps: Stamp[]): { uid: string; name: string; count: number }[] {
  const by = new Map<string, { uid: string; name: string; count: number }>();
  for (const s of stamps) {
    const row = by.get(s.uid) ?? { uid: s.uid, name: s.byName, count: 0 };
    row.count++;
    by.set(s.uid, row);
  }
  return [...by.values()].sort((a, b) => b.count - a.count);
}
