import { useState } from 'preact/hooks';
import { tripEntry, tripIndex } from '../trips/registry';
import type { MemberId } from '../trips/types';

const KEY = 'tripmate.sessions.v2';
const LEGACY_KEY = 'tripmate.session.v1';

/** This device's membership in one trip. */
export type Session = { tripId: string; memberId: MemberId; uid: string };
/** Every trip this device has joined, and which one is on screen. */
export type SessionStore = { sessions: Session[]; current?: string };

/**
 * An invite code is a trip's prefix plus 2–12 letters/digits. Case, spaces and dashes are
 * ignored, so "nz27-pp" and "NZ27PP" are the same code; the canonical form has neither.
 */
export function parseInviteCode(input: string): { tripId: string; code: string } | null {
  const code = input.toUpperCase().replace(/[\s-]/g, '');
  if (!/^[A-Z0-9]+$/.test(code)) return null;
  const entry = tripIndex
    .filter((t) => code.startsWith(t.invitePrefix))
    .sort((a, b) => b.invitePrefix.length - a.invitePrefix.length)[0];
  const rest = entry ? code.length - entry.invitePrefix.length : 0;
  return entry && rest >= 2 && rest <= 12 ? { tripId: entry.id, code } : null;
}

const isSession = (s: unknown): s is Session =>
  !!s &&
  typeof s === 'object' &&
  typeof (s as Session).tripId === 'string' &&
  typeof (s as Session).memberId === 'string' &&
  typeof (s as Session).uid === 'string';

function normalize(raw: { sessions?: unknown; current?: unknown }): SessionStore {
  const sessions = (Array.isArray(raw.sessions) ? raw.sessions : [])
    .filter(isSession)
    .filter((s) => tripEntry(s.tripId))
    .map(({ tripId, memberId, uid }) => ({ tripId, memberId, uid }));
  const current = sessions.find((s) => s.tripId === raw.current)?.tripId ?? sessions.at(-1)?.tripId;
  return current ? { sessions, current } : { sessions };
}

export function loadStore(): SessionStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const old = JSON.parse(legacy);
      const store = normalize({ sessions: [old], current: old?.tripId });
      saveStore(store);
      localStorage.removeItem(LEGACY_KEY);
      return store;
    }
  } catch {
    // fall through: unreadable storage means no trips
  }
  return { sessions: [] };
}

export function saveStore(store: SessionStore): void {
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function currentSession(store: SessionStore): Session | undefined {
  return store.sessions.find((s) => s.tripId === store.current);
}

export function withSession(store: SessionStore, s: Session): SessionStore {
  return { sessions: [...store.sessions.filter((x) => x.tripId !== s.tripId), s], current: s.tripId };
}

export function withoutTrip(store: SessionStore, tripId: string): SessionStore {
  const sessions = store.sessions.filter((s) => s.tripId !== tripId);
  const current = store.current !== tripId ? store.current : sessions.at(-1)?.tripId;
  return current ? { sessions, current } : { sessions };
}

export function switchTrip(store: SessionStore, tripId: string): SessionStore {
  return store.sessions.some((s) => s.tripId === tripId) ? { ...store, current: tripId } : store;
}

export function useSessions() {
  const [store, setStore] = useState<SessionStore>(() => loadStore());
  const update = (f: (s: SessionStore) => SessionStore) =>
    setStore((prev) => {
      const next = f(prev);
      saveStore(next);
      return next;
    });
  return {
    store,
    current: currentSession(store),
    add: (s: Session) => update((st) => withSession(st, s)),
    remove: (tripId: string) => update((st) => withoutTrip(st, tripId)),
    switchTo: (tripId: string) => update((st) => switchTrip(st, tripId)),
    replace: (next: SessionStore) => update(() => next),
  };
}
