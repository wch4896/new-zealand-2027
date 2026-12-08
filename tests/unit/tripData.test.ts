import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { nz2027 } from '../../src/trips/nz-2027';
import { validateTrip } from '../../src/trips/validate';
import { tripIdForInvitePrefix } from '../../src/trips/registry';

test('nz-2027 passes validation', () => expect(validateTrip(nz2027)).toEqual([]));

test('11 days, d1..d11, consecutive dates from 2027-03-26', () => {
  expect(nz2027.days.map((d) => d.id)).toEqual(['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10', 'd11']);
  expect(nz2027.days[0].date).toBe('2027-03-26');
  expect(nz2027.days[10].date).toBe('2027-04-05');
});

test('stays follow Notion final itinerary', () => {
  const city = (d: string) => nz2027.stays[nz2027.days.find((x) => x.id === d)!.stayId!].city;
  expect(['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10'].map(city)).toEqual([
    'Hokitika', 'Franz Josef', 'Albert Town', 'Albert Town', 'Te Anau',
    'Queenstown', 'Queenstown', 'Queenstown', 'Twizel', 'Fairlie',
  ]);
  expect(nz2027.days[10].stayId).toBeUndefined();
});

test('skydiving is for Paul, Misky and Charlie', () => {
  expect(nz2027.activities['skydive'].participants).toEqual(['paul', 'misky', 'charlie']);
});

test('validateTrip catches broken references', () => {
  const broken = { ...nz2027, days: [{ ...nz2027.days[0], food: ['no-such-place'] }, ...nz2027.days.slice(1)] };
  expect(validateTrip(broken)).toContain('d1.food references unknown place no-such-place');
});

test('validateTrip catches a bad time string', () => {
  const d1 = nz2027.days[0];
  const broken = { ...nz2027, days: [{ ...d1, items: [{ ...d1.items[0], time: '9am' }] }, ...nz2027.days.slice(1)] };
  expect(validateTrip(broken)).toContain('d1.items[0].time is not HH:mm: 9am');
});

/** Every string value in the gitignored private details file; never written into the repo itself. */
function privateStrings(): string[] {
  const file = resolve(__dirname, '../../private/nz-2027.details.json');
  if (!existsSync(file)) return [];
  const out: string[] = [];
  const walk = (v: unknown): void => {
    if (typeof v === 'string') v.split(/[;；,，&＆]/).map((s) => s.trim()).filter((s) => s.length >= 4).forEach((s) => out.push(s));
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(JSON.parse(readFileSync(file, 'utf8')));
  return out;
}

test.skipIf(!existsSync(resolve(__dirname, '../../private/nz-2027.details.json')))('no private value leaks into bundled data', () => {
  const secrets = privateStrings();
  expect(secrets.length).toBeGreaterThan(0);
  const json = JSON.stringify(nz2027);
  const leaked = secrets.filter((s) => json.includes(s));
  // Report only a count so a failure never prints the secret itself.
  expect(leaked.length, `${leaked.length} private value(s) found in trip data`).toBe(0);
});

test('invite prefix maps to trip', () => {
  expect(tripIdForInvitePrefix('NZ27')).toBe('nz-2027');
});

test('every member is on exactly one flight group', () => {
  for (const m of nz2027.members) {
    expect(nz2027.flights.filter((g) => g.memberIds.includes(m.id)).map((g) => g.id), m.id).toHaveLength(1);
  }
  expect(nz2027.flights.find((g) => g.memberIds.includes('paul'))?.id).toBe('sin');
  expect(nz2027.flights.find((g) => g.memberIds.includes('misky'))?.id).toBe('tpe');
});

describe('nz-2027 content carried over from the original page', () => {
  it('gives every place an introduction and every restaurant must-try dishes', () => {
    const missing = Object.values(nz2027.places).filter((p) => !p.summary).map((p) => p.id);
    expect(missing).toEqual([]);
    const noDishes = Object.values(nz2027.places).filter((p) => p.kind === 'food' && !p.menu?.mustTry.length).map((p) => p.id);
    expect(noDishes).toEqual([]);
  });

  it('describes every stay', () => {
    expect(Object.values(nz2027.stays).filter((s) => !s.summary || !s.title).map((s) => s.id)).toEqual([]);
  });
});

test('every 30-second intro belongs to a real place', () => {
  const spotsWithout = Object.values(nz2027.places).filter((p) => p.kind === 'spot' && !p.highlights?.length).map((p) => p.id);
  expect(spotsWithout).toEqual([]);
  const withIntro = Object.values(nz2027.places).filter((p) => p.highlights?.length);
  for (const p of withIntro) expect(p.highlights!.length, p.id).toBeGreaterThanOrEqual(3);
});

test('every place photo ships with the app and credits an open licence', () => {
  const withPhoto = Object.values(nz2027.places).filter((p) => p.images?.length);
  expect(withPhoto.length).toBeGreaterThanOrEqual(50);
  for (const p of withPhoto) {
    for (const img of p.images!) {
      expect(existsSync(resolve('public', img.src.replace(/^\//, ''))), img.src).toBe(true);
      expect(img.author, p.id).toBeTruthy();
      expect(img.license, p.id).toMatch(/^(CC BY|CC0|Public domain|PD)/i);
    }
  }
});

test('placeVisits says which days a place is on, as plan or as rainy-day backup', async () => {
  const { placeVisits } = await import('../../src/trips/labels');
  expect(placeVisits(nz2027, 'lake-matheson')).toEqual([{ dayId: 'd2', dayN: 2, date: '2027-03-27', label: '馬瑟森湖鏡面倒影', when: '下午', backup: false }]);
  expect(placeVisits(nz2027, 'ice-bar')).toEqual([{ dayId: 'd8', dayN: 8, date: '2027-04-02', label: '', when: '', backup: true }]);
});
