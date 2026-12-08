import { nz2027 } from '../../src/trips/nz-2027';
import { leaderboard, passportPages, stampsAt, type Stamp } from '../../src/features/stamps/passport';

const at = (d: string) => new Date(`${d}T12:00:00+13:00`);
const stamps: Stamp[] = [
  { uid: 'u1', byName: 'Paul', placeId: 'lake-matheson', at: at('2027-03-27') },
  { uid: 'u2', byName: 'Misky', placeId: 'lake-matheson', at: at('2027-03-27') },
  { uid: 'u2', byName: 'Misky', placeId: 'arthurs-pass', at: at('2027-03-26') },
  { uid: 'u1', byName: 'Paul', placeId: 'ice-bar', at: at('2027-04-01') },
];

describe('passport pages', () => {
  const pages = passportPages(nz2027, stamps, 'u1');

  test('lists the planned sights in trip order, each once, with the day it is on', () => {
    const ids = pages.map((p) => p.place.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(pages.every((p) => p.place.kind === 'spot')).toBe(true);
    expect(ids.indexOf('arthurs-pass')).toBeLessThan(ids.indexOf('lake-matheson'));
    expect(pages.find((p) => p.place.id === 'arthurs-pass')?.dayN).toBe(1);
  });

  test('marks only my own stamps', () => {
    expect(pages.find((p) => p.place.id === 'lake-matheson')?.stamp?.uid).toBe('u1');
    expect(pages.find((p) => p.place.id === 'arthurs-pass')?.stamp).toBeUndefined();
  });

  test('a stamped place off the plan (a rainy-day backup) still gets a page', () => {
    expect(pages.find((p) => p.place.id === 'ice-bar')?.stamp?.byName).toBe('Paul');
  });
});

test('stampsAt lists who stamped a place, earliest first', () => {
  const later = { uid: 'u3', byName: 'Mason', placeId: 'lake-matheson', at: at('2027-03-28') };
  expect(stampsAt([later, ...stamps], 'lake-matheson').map((s) => s.byName)).toEqual(['Paul', 'Misky', 'Mason']);
});

test('leaderboard counts stamps per person, most first', () => {
  expect(leaderboard(stamps)).toEqual([
    { uid: 'u1', name: 'Paul', count: 2 },
    { uid: 'u2', name: 'Misky', count: 2 },
  ]);
});
