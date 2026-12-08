import { useState } from 'preact/hooks';
import type { SessionStore } from '../lib/session';
import { tripEntry } from '../trips/registry';
import { Sheet } from './Sheet';

type Props = { store: SessionStore; onSwitch(tripId: string): void; onAdd(): void };

const range = (a: string, b: string) => `${a.slice(5).replace('-', '/')}–${b.slice(5).replace('-', '/')}`;

/** Header control: shows the trip on screen; opens a list of joined trips plus "join another". */
export function TripSwitcher({ store, onSwitch, onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const current = store.current ? tripEntry(store.current) : undefined;
  const known = store.sessions.map((s) => tripEntry(s.tripId)).filter((e) => e !== undefined);
  const title = current ? current.title : '旅程';
  return (
    <>
      <button type="button" class="trip-switcher" aria-label={`切換旅程，目前：${title}`} onClick={() => setOpen(true)}>
        <span class="trip-switcher-flag" aria-hidden="true">{current?.emoji ?? '🧭'}</span>
        <span class="trip-switcher-title">{title}</span>
        <span class="trip-switcher-caret" aria-hidden="true">▾</span>
      </button>
      <Sheet open={open} title="我的旅程" onClose={() => setOpen(false)}>
        <ul class="trip-list">
          {known.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                class="trip-list-item"
                aria-current={e.id === store.current ? 'true' : undefined}
                onClick={() => {
                  setOpen(false);
                  onSwitch(e.id);
                }}
              >
                <span class="trip-list-emoji">{e.emoji}</span>
                <span class="trip-list-text">
                  <strong>{e.title}</strong>
                  <span class="muted">{e.startDate.slice(0, 4)} · {range(e.startDate, e.endDate)}</span>
                </span>
                {e.id === store.current && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              class="trip-list-item trip-list-add"
              onClick={() => {
                setOpen(false);
                onAdd();
              }}
            >
              <span class="trip-list-emoji">＋</span>
              <span class="trip-list-text"><strong>輸入邀請碼加入新旅程</strong></span>
            </button>
          </li>
        </ul>
      </Sheet>
    </>
  );
}
