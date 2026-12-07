import { isAtOrAfter, tripPhase, zonedDate, zonedTime } from '../../src/lib/nzTime';

const trip = { timeZone: 'Pacific/Auckland', startDate: '2027-03-26', endDate: '2027-04-05' };

test('NZ midnight on day 1 (NZDT +13)', () => {
  expect(zonedDate(new Date('2027-03-25T11:00:00Z'), 'Pacific/Auckland')).toBe('2027-03-26');
  expect(tripPhase(trip, new Date('2027-03-25T11:00:00Z'))).toEqual({ phase: 'during', dayId: 'd1', dayNumber: 1 });
});

test('one minute before NZ midnight is still before the trip', () => {
  expect(tripPhase(trip, new Date('2027-03-25T10:59:00Z'))).toEqual({ phase: 'before', daysToGo: 1 });
});

test('countdown', () => {
  expect(tripPhase(trip, new Date('2027-03-19T12:00:00Z'))).toEqual({ phase: 'before', daysToGo: 6 });
});

test('DST end: 02:59 NZDT then 02:00 NZST, both day 10', () => {
  expect(zonedTime(new Date('2027-04-03T13:59:00Z'), 'Pacific/Auckland')).toBe('02:59');
  expect(zonedTime(new Date('2027-04-03T14:00:00Z'), 'Pacific/Auckland')).toBe('02:00');
  expect(tripPhase(trip, new Date('2027-04-03T14:00:00Z'))).toMatchObject({ dayId: 'd10' });
});

test('last day and after', () => {
  expect(tripPhase(trip, new Date('2027-04-05T11:59:00Z'))).toMatchObject({ dayId: 'd11' });
  expect(tripPhase(trip, new Date('2027-04-05T12:00:00Z'))).toEqual({ phase: 'after' });
});

test('isAtOrAfter compares in trip time zone', () => {
  expect(isAtOrAfter(new Date('2027-04-04T08:00:00Z'), 'Pacific/Auckland', '2027-04-04', '20:00')).toBe(true);
  expect(isAtOrAfter(new Date('2027-04-04T07:59:00Z'), 'Pacific/Auckland', '2027-04-04', '20:00')).toBe(false);
});

test('midnight renders as 00:00, not 24:00', () => {
  expect(zonedTime(new Date('2027-03-25T11:00:00Z'), 'Pacific/Auckland')).toBe('00:00');
});
