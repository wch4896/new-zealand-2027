import type { ActivityStatusDoc } from '../../src/features/activity/resolveActivity';
import { selectToday, type TodayModel } from '../../src/features/today/selectToday';
import { nz2027 } from '../../src/trips/nz-2027';
import type { Trip } from '../../src/trips/types';

const st = (status: ActivityStatusDoc['status'], slotId?: string): ActivityStatusDoc => ({ status, slotId, updatedBy: 'paul', updatedAt: new Date(0) });
const during = (m: TodayModel) => {
  if (m.phase !== 'during') throw new Error(`expected during, got ${m.phase}`);
  return m;
};
const glacierItems = (m: TodayModel) => during(m).items.filter((i) => i.activityId === 'glacier');

test('before the trip counts days in NZ time', () => {
  expect(selectToday(nz2027, new Date('2027-03-20T00:00:00Z'), {})).toEqual({ phase: 'before', daysToGo: 6 });
});

test('a rescheduled glacier slot is superseded on D2 and active on D3', () => {
  const statuses = { glacier: st('rescheduled', 'glacier-2') };
  expect(glacierItems(selectToday(nz2027, new Date('2027-03-27T01:00:00Z'), statuses))[0].slotState).toBe('superseded');
  const d3 = glacierItems(selectToday(nz2027, new Date('2027-03-28T01:00:00Z'), statuses));
  expect(d3.find((i) => i.slotId === 'glacier-2')).toMatchObject({ slotState: 'active', movedIn: true });
  expect(d3.find((i) => i.slotId === 'glacier-3')?.slotState).toBe('standby');
});

test('moving the glacier to the Tasman slot flags the D9 item as moved in', () => {
  const d9 = glacierItems(selectToday(nz2027, new Date('2027-04-03T01:00:00Z'), { glacier: st('rescheduled', 'glacier-4') }));
  expect(d9).toHaveLength(1);
  expect(d9[0]).toMatchObject({ slotId: 'glacier-4', slotState: 'active', movedIn: true });
});

test('an active slot with no item on its day is inserted', () => {
  const trip: Trip = {
    ...nz2027,
    days: nz2027.days.map((d) => (d.id === 'd9' ? { ...d, items: d.items.filter((i) => i.slotId !== 'glacier-4') } : d)),
  };
  const d9 = during(selectToday(trip, new Date('2027-04-03T01:00:00Z'), { glacier: st('rescheduled', 'glacier-4') }));
  const moved = d9.items.find((i) => i.movedIn);
  expect(moved).toMatchObject({ activityId: 'glacier', slotId: 'glacier-4', period: '下午' });
  // inserted among the afternoon items, before the evening ones
  const idx = d9.items.indexOf(moved!);
  expect(d9.items[idx + 1]?.period ?? '晚上').not.toBe('上午');
  expect(d9.items.slice(idx + 1).every((i) => i.period !== '上午')).toBe(true);
});

test('next item skips superseded items and those already past', () => {
  // D2 14:00 NZ, glacier moved away → next is the lake, not the glacier
  const m = during(selectToday(nz2027, new Date('2027-03-27T01:00:00Z'), { glacier: st('rescheduled', 'glacier-2') }));
  expect(m.nextItem?.label).toBe('馬瑟森湖鏡面倒影');
});

test('D11 has no stay', () => {
  const m = during(selectToday(nz2027, new Date('2027-04-05T01:00:00Z'), {}));
  expect(m.day.id).toBe('d11');
  expect(m.stay).toBeUndefined();
});

test('after the trip', () => {
  expect(selectToday(nz2027, new Date('2027-04-06T00:00:00Z'), {})).toEqual({ phase: 'after' });
});
