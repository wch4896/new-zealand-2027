import { loadTrip, tripEntry, tripIndex, tripIdForInvitePrefix } from '../../src/trips/registry';

test('every index entry matches the trip it loads', async () => {
  expect(tripIndex.length).toBeGreaterThan(0);
  for (const e of tripIndex) {
    const t = await loadTrip(e.id);
    expect(t).toBeDefined();
    expect({ id: t!.id, invitePrefix: t!.invitePrefix, title: t!.title, startDate: t!.startDate, endDate: t!.endDate }).toEqual({
      id: e.id, invitePrefix: e.invitePrefix, title: e.title, startDate: e.startDate, endDate: e.endDate,
    });
  }
});

test('invite prefixes are unique and case-insensitive', () => {
  const prefixes = tripIndex.map((e) => e.invitePrefix);
  expect(new Set(prefixes).size).toBe(prefixes.length);
  expect(tripIdForInvitePrefix('nz27')).toBe('nz-2027');
  expect(tripIdForInvitePrefix('XX99')).toBeUndefined();
});

test('unknown trips load as undefined', async () => {
  expect(tripEntry('nope')).toBeUndefined();
  expect(await loadTrip('nope')).toBeUndefined();
});
