import { tripPhase, zonedTime } from '../../lib/nzTime';
import type { ActivityId, Day, DayItem, Period, Stay, Trip } from '../../trips/types';
import { type ActivityStatusDoc, resolveActivity, type SlotState } from '../activity/resolveActivity';

export type ResolvedItem = DayItem & { slotState?: SlotState; movedIn?: boolean };

export type TodayModel =
  | { phase: 'before'; daysToGo: number }
  | { phase: 'during'; day: Day; items: ResolvedItem[]; nextItem?: ResolvedItem; stay?: Stay }
  | { phase: 'after' };

const PERIOD_START: Record<Period, number> = { 上午: 9 * 60, 下午: 13 * 60, 晚上: 18 * 60 };
const PERIOD_END: Record<Period, number> = { 上午: 12 * 60, 下午: 18 * 60, 晚上: 24 * 60 - 1 };
const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;
const isPeriod = (s: string): s is Period => s in PERIOD_START;
const minutes = (hhmm: string) => {
  const m = HHMM.exec(hhmm);
  return m ? Number(m[1]) * 60 + Number(m[2]) : undefined;
};

/** Minutes after midnight when the item starts, or undefined when the day plan gives no hint. */
function startOf(i: DayItem): number | undefined {
  if (i.time) return minutes(i.time);
  return i.period ? PERIOD_START[i.period] : undefined;
}

const SKIP: ReadonlySet<SlotState> = new Set(['done', 'superseded', 'unneeded', 'cancelled']);

/**
 * Resolves one day's plan against the live weather-backup statuses: items whose slot
 * was moved away are kept but marked, and an activity moved onto this day is flagged
 * (or inserted when the day has no item for that slot).
 */
export function resolveDay(trip: Trip, day: Day, statuses: Record<ActivityId, ActivityStatusDoc>): ResolvedItem[] {
  const items: ResolvedItem[] = day.items.map((item) => {
    const activity = item.activityId ? trip.activities[item.activityId] : undefined;
    if (!activity || !item.slotId) return { ...item };
    const status = statuses[activity.id];
    const r = resolveActivity(activity, status);
    const slotState = r.slotStates[item.slotId];
    const movedIn = slotState === 'active' && status?.status === 'rescheduled';
    return movedIn ? { ...item, slotState, movedIn } : { ...item, slotState };
  });

  for (const activity of Object.values(trip.activities)) {
    const status = statuses[activity.id];
    if (status?.status !== 'rescheduled') continue;
    const r = resolveActivity(activity, status);
    const slot = activity.slots.find((s) => s.id === r.activeSlotId);
    if (!slot || slot.dayId !== day.id || items.some((i) => i.slotId === slot.id)) continue;
    const inserted: ResolvedItem = {
      label: activity.name,
      activityId: activity.id,
      slotId: slot.id,
      placeId: activity.placeId,
      participants: activity.participants,
      ...(isPeriod(slot.time) ? { period: slot.time } : minutes(slot.time) !== undefined ? { time: slot.time } : {}),
      slotState: 'active',
      movedIn: true,
    };
    const key = startOf(inserted) ?? Infinity;
    let at = items.length;
    while (at > 0 && (startOf(items[at - 1]) ?? -1) > key) at--;
    items.splice(at, 0, inserted);
  }
  return items;
}

export function selectToday(trip: Trip, now: Date, statuses: Record<ActivityId, ActivityStatusDoc>): TodayModel {
  const phase = tripPhase(trip, now);
  if (phase.phase !== 'during') return phase;
  const day = trip.days.find((d) => d.id === phase.dayId);
  if (!day) return { phase: 'after' };
  const items = resolveDay(trip, day, statuses);
  const nowMin = minutes(zonedTime(now, trip.timeZone)) ?? 0;
  // An exact-time item is "next" until it starts; a part-of-day item until that part ends.
  const nextItem = items.find((i) => {
    if (i.slotState && SKIP.has(i.slotState)) return false;
    if (i.time) return (minutes(i.time) ?? Infinity) > nowMin;
    return i.period ? PERIOD_END[i.period] > nowMin : true;
  });
  const stay = day.stayId ? trip.stays[day.stayId] : undefined;
  return { phase: 'during', day, items, nextItem, stay };
}
