import { resolveActivity, type ActivityStatusDoc } from '../../src/features/activity/resolveActivity';
import type { Activity } from '../../src/trips/types';

const activity = {
  id: 'skydive',
  name: '跳傘',
  slots: ['s1', 's2', 's3', 's4', 's5', 's6'].map((id, i) => ({ id, dayId: `d${i + 1}`, time: '上午', label: id })),
} as unknown as Activity;

const at = (status: ActivityStatusDoc['status'], slotId?: string): ActivityStatusDoc => ({
  status, slotId, updatedBy: 'paul', updatedAt: new Date(0),
});

test('no status: first slot active, rest standby', () => {
  const r = resolveActivity(activity);
  expect(r.activeSlotId).toBe('s1');
  expect(r.status).toBe('booked');
  expect(r.slotStates).toEqual({ s1: 'active', s2: 'standby', s3: 'standby', s4: 'standby', s5: 'standby', s6: 'standby' });
});

test('rescheduled to s3 supersedes earlier slots', () => {
  expect(resolveActivity(activity, at('rescheduled', 's3')).slotStates).toEqual({
    s1: 'superseded', s2: 'superseded', s3: 'active', s4: 'standby', s5: 'standby', s6: 'standby',
  });
});

test('done on s3 makes later slots unneeded', () => {
  const r = resolveActivity(activity, at('done', 's3'));
  expect(r.activeSlotId).toBe('s3');
  expect(r.slotStates).toEqual({ s1: 'superseded', s2: 'superseded', s3: 'done', s4: 'unneeded', s5: 'unneeded', s6: 'unneeded' });
});

test('cancelled cancels every slot', () => {
  expect(Object.values(resolveActivity(activity, at('cancelled')).slotStates)).toEqual(Array(6).fill('cancelled'));
});

test('unknown slot falls back to the first slot', () => {
  const r = resolveActivity(activity, at('rescheduled', 'nope'));
  expect(r.activeSlotId).toBe('s1');
  expect(r.slotStates.s1).toBe('active');
});
