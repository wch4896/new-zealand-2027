import { useState } from 'preact/hooks';
import { getTrip, tripIdForInvitePrefix } from '../trips/registry';
import type { MemberId } from '../trips/types';

const KEY = 'tripmate.session.v1';
const CODE = /^([A-Z0-9]+)-([A-Z0-9]{4,12})$/;

export type Session = { tripId: string; memberId: MemberId; uid: string };

export function parseInviteCode(input: string): { tripId: string; code: string } | null {
  const code = input.trim().toUpperCase();
  const m = CODE.exec(code);
  if (!m) return null;
  const tripId = tripIdForInvitePrefix(m[1]);
  return tripId ? { tripId, code } : null;
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<Session>;
    if (typeof s.tripId !== 'string' || typeof s.memberId !== 'string' || typeof s.uid !== 'string') return null;
    const trip = getTrip(s.tripId);
    if (!trip || !trip.members.some((m) => m.id === s.memberId)) return null;
    return { tripId: s.tripId, memberId: s.memberId, uid: s.uid };
  } catch {
    return null;
  }
}

export function saveSession(s: Session): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
}

export function useSession(): [Session | null, (s: Session | null) => void] {
  const [session, setState] = useState<Session | null>(() => loadSession());
  const set = (s: Session | null) => {
    if (s) saveSession(s);
    else clearSession();
    setState(s);
  };
  return [session, set];
}
