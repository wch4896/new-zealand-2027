import { daysBetween } from '../lib/nzTime';
import type { Trip } from './types';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Cross-checks a trip's references and formats. Returns human-readable errors; empty means valid. */
export function validateTrip(trip: Trip): string[] {
  const errors: string[] = [];
  const memberIds = new Set(trip.members.map((m) => m.id));
  const dayIds = new Set(trip.days.map((d) => d.id));

  const place = (where: string, id: string | undefined) => {
    if (id !== undefined && !trip.places[id]) errors.push(`${where} references unknown place ${id}`);
  };
  const members = (where: string, ids: string[] | undefined) => {
    for (const id of ids ?? []) if (!memberIds.has(id)) errors.push(`${where} references unknown member ${id}`);
  };
  const time = (where: string, t: string | undefined) => {
    if (t !== undefined && !HHMM.test(t)) errors.push(`${where} is not HH:mm: ${t}`);
  };

  if (dayIds.size !== trip.days.length) errors.push('day ids are not unique');
  for (const [id, p] of Object.entries(trip.places)) if (p.id !== id) errors.push(`place key ${id} does not match id ${p.id}`);
  for (const [id, a] of Object.entries(trip.activities)) {
    if (a.id !== id) errors.push(`activity key ${id} does not match id ${a.id}`);
    place(`activity ${id}.placeId`, a.placeId);
    members(`activity ${id}.participants`, a.participants);
    const slotIds = new Set<string>();
    for (const s of a.slots) {
      if (!dayIds.has(s.dayId)) errors.push(`activity ${id} slot ${s.id} references unknown day ${s.dayId}`);
      if (slotIds.has(s.id)) errors.push(`activity ${id} has duplicate slot ${s.id}`);
      slotIds.add(s.id);
    }
  }

  trip.days.forEach((day, i) => {
    if (i > 0 && daysBetween(trip.days[i - 1].date, day.date) !== 1) errors.push(`${day.id}.date is not consecutive`);
    day.items.forEach((item, j) => {
      const where = `${day.id}.items[${j}]`;
      time(`${where}.time`, item.time);
      place(`${where}.placeId`, item.placeId);
      members(`${where}.participants`, item.participants);
      if (item.activityId !== undefined) {
        const a = trip.activities[item.activityId];
        if (!a) errors.push(`${where}.activityId references unknown activity ${item.activityId}`);
        else if (item.slotId !== undefined && !a.slots.some((s) => s.id === item.slotId && s.dayId === day.id))
          errors.push(`${where}.slotId ${item.slotId} is not a slot of ${a.id} on ${day.id}`);
      }
    });
    day.backups.forEach((id) => place(`${day.id}.backups`, id));
    day.food.forEach((id) => place(`${day.id}.food`, id));
    day.routeStops.forEach((id) => place(`${day.id}.routeStops`, id));
    time(`${day.id}.diaryCloseTime`, day.diaryCloseTime);
    if (day.stayId !== undefined) {
      const stay = trip.stays[day.stayId];
      if (!stay) errors.push(`${day.id}.stayId references unknown stay ${day.stayId}`);
      else if (!stay.dayIds.includes(day.id)) errors.push(`${day.id}.stayId ${day.stayId} does not list ${day.id}`);
    }
  });

  for (const [id, s] of Object.entries(trip.stays)) {
    place(`stay ${id}.placeId`, s.placeId);
    time(`stay ${id}.checkIn`, s.checkIn);
    time(`stay ${id}.checkOut`, s.checkOut);
    for (const d of s.dayIds) {
      const day = trip.days.find((x) => x.id === d);
      if (!day || day.stayId !== id) errors.push(`stay ${id} lists ${d} but that day does not stay there`);
    }
  }
  for (const f of trip.flights) members(`flight ${f.id}.memberIds`, f.memberIds);
  place('car.placeId', trip.car.placeId);
  if (trip.days[0]?.date !== trip.startDate) errors.push('first day does not match startDate');
  if (trip.days[trip.days.length - 1]?.date !== trip.endDate) errors.push('last day does not match endDate');
  return errors;
}
