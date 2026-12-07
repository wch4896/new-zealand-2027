import { nz2027 } from '../../src/trips/nz-2027';
import { validateTrip } from '../../src/trips/validate';
import { getTrip, tripIdForInvitePrefix } from '../../src/trips/registry';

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

test('no private fields leak into bundled data', () => {
  const json = JSON.stringify(nz2027);
  for (const secret of ['JSJBLH', 'DEEN727', 'Melissa', 'Virginia', 'Kathryn', 'Dale']) expect(json).not.toContain(secret);
});

test('invite prefix maps to trip', () => {
  expect(tripIdForInvitePrefix('NZ27')).toBe('nz-2027');
  expect(getTrip('nz-2027')).toBe(nz2027);
  expect(getTrip('nope')).toBeUndefined();
});
