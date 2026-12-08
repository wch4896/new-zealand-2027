import type { Activity } from '../../trips/types';

export type ActivityStatusDoc = {
  status: 'booked' | 'rescheduled' | 'done' | 'cancelled';
  slotId?: string;
  note?: string;
  /** uid of whoever changed it (a memberId on statuses written before names were typed). */
  updatedBy: string;
  byName?: string;
  updatedAt: Date;
};

export type SlotState = 'active' | 'superseded' | 'standby' | 'done' | 'cancelled' | 'unneeded';

export type ResolvedActivity = {
  activeSlotId: string;
  slotStates: Record<string, SlotState>;
  status: ActivityStatusDoc['status'];
};

/**
 * Works out which weather-backup slot is live. A status pointing at a slot the
 * activity no longer has falls back to the first slot rather than hiding the activity.
 */
export function resolveActivity(activity: Activity, status?: ActivityStatusDoc): ResolvedActivity {
  const ids = activity.slots.map((s) => s.id);
  const kind = status?.status ?? 'booked';
  const idx = Math.max(0, status?.slotId ? ids.indexOf(status.slotId) : 0);
  const slotStates: Record<string, SlotState> = {};
  ids.forEach((id, i) => {
    if (kind === 'cancelled') slotStates[id] = 'cancelled';
    else if (i < idx) slotStates[id] = 'superseded';
    else if (i === idx) slotStates[id] = kind === 'done' ? 'done' : 'active';
    else slotStates[id] = kind === 'done' ? 'unneeded' : 'standby';
  });
  return { activeSlotId: ids[idx], slotStates, status: kind };
}
