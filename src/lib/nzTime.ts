import type { DayId } from '../trips/types';

function parts(now: Date, timeZone: string): Record<string, string> {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const out: Record<string, string> = {};
  for (const p of fmt.formatToParts(now)) out[p.type] = p.value;
  return out;
}

/** Calendar date in the given zone, as YYYY-MM-DD. */
export function zonedDate(now: Date, timeZone: string): string {
  const p = parts(now, timeZone);
  return `${p.year}-${p.month}-${p.day}`;
}

/** Wall-clock time in the given zone, as 24-hour HH:mm. */
export function zonedTime(now: Date, timeZone: string): string {
  const p = parts(now, timeZone);
  return `${p.hour}:${p.minute}`;
}

/** True when the zone's wall clock is at or past `date time`. */
export function isAtOrAfter(now: Date, timeZone: string, date: string, time: string): boolean {
  return `${zonedDate(now, timeZone)} ${zonedTime(now, timeZone)}` >= `${date} ${time}`;
}

/** Whole calendar days from `a` to `b` (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export type TripPhase =
  | { phase: 'before'; daysToGo: number }
  | { phase: 'during'; dayId: DayId; dayNumber: number }
  | { phase: 'after' };

export function tripPhase(
  trip: { timeZone: string; startDate: string; endDate: string },
  now: Date,
): TripPhase {
  const today = zonedDate(now, trip.timeZone);
  if (today < trip.startDate) return { phase: 'before', daysToGo: daysBetween(today, trip.startDate) };
  if (today > trip.endDate) return { phase: 'after' };
  const dayNumber = daysBetween(trip.startDate, today) + 1;
  return { phase: 'during', dayId: `d${dayNumber}`, dayNumber };
}
