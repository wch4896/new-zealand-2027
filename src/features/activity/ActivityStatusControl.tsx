import { useState } from 'preact/hooks';
import type { Activity, Trip } from '../../trips/types';
import { type ActivityStatusDoc, resolveActivity } from './resolveActivity';

type Next = Omit<ActivityStatusDoc, 'updatedAt'>;
type Props = {
  trip: Trip;
  activity: Activity;
  status?: ActivityStatusDoc;
  me: { uid: string; name: string };
  onSet(next: Next): Promise<void>;
};

const LABEL: Record<ActivityStatusDoc['status'], string> = {
  booked: '已預訂',
  rescheduled: '已改期',
  done: '完成 🎉',
  cancelled: '已取消',
};

const fmt = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Pacific/Auckland', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** Any member can update a weather-dependent activity; the latest write wins and is attributed. */
export function ActivityStatusControl({ trip, activity, status, me, onSet }: Props) {
  const r = resolveActivity(activity, status);
  const [mode, setMode] = useState<'idle' | 'reschedule'>('idle');
  const [target, setTarget] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [failed, setFailed] = useState(false);
  const activeIdx = activity.slots.findIndex((s) => s.id === r.activeSlotId);
  const later = activity.slots.slice(activeIdx + 1);
  const slot = activity.slots[activeIdx];
  const who = status && (status.byName ?? trip.members.find((m) => m.id === status.updatedBy)?.name);
  const dayOf = (dayId: string) => trip.days.find((d) => d.id === dayId);

  const set = (next: Next) => {
    setFailed(false);
    void onSet(next).catch((e) => {
      console.warn('status update failed', e);
      setFailed(true);
    });
    setMode('idle');
  };

  return (
    <div class="status-control">
      <p class="status-now">
        <strong>{LABEL[r.status]}</strong>
        {r.status !== 'cancelled' && slot && ` · ${dayOf(slot.dayId)?.date.slice(5) ?? ''} ${slot.label}`}
      </p>
      {status?.note && <p class="status-note">「{status.note}」</p>}
      {who && status && (
        <p class="status-meta">
          {who} 更新於 {fmt.format(status.updatedAt)}
        </p>
      )}

      {failed && <p class="status-error" role="alert">更新沒有成功，大家看不到這次的變更，請再按一次</p>}
      {mode === 'idle' ? (
        <div class="status-actions">
          {r.status !== 'done' && r.status !== 'cancelled' && (
            <button type="button" onClick={() => set({ status: 'done', slotId: r.activeSlotId, updatedBy: me.uid, byName: me.name })}>完成</button>
          )}
          {later.length > 0 && r.status !== 'done' && r.status !== 'cancelled' && (
            <button type="button" onClick={() => setMode('reschedule')}>停飛改期</button>
          )}
          {r.status !== 'cancelled' && (
            <button type="button" class="danger" onClick={() => set({ status: 'cancelled', updatedBy: me.uid, byName: me.name })}>取消</button>
          )}
          {status && status.status !== 'booked' && (
            <button type="button" class="ghost" onClick={() => set({ status: 'booked', updatedBy: me.uid, byName: me.name })}>還原為已預訂</button>
          )}
        </div>
      ) : (
        <form
          class="status-reschedule"
          onSubmit={(e) => {
            e.preventDefault();
            if (target) set({ status: 'rescheduled', slotId: target, ...(note.trim() ? { note: note.trim() } : {}), updatedBy: me.uid, byName: me.name });
          }}
        >
          <fieldset>
            <legend>改到哪個時段？</legend>
            {later.map((s) => (
              <label key={s.id} class="status-slot">
                <input type="radio" name="slot" value={s.id} checked={target === s.id} onChange={() => setTarget(s.id)} />
                {dayOf(s.dayId)?.date.slice(5)} {s.label}
              </label>
            ))}
          </fieldset>
          <label>
            備註
            <input maxLength={200} value={note} onInput={(e) => setNote((e.target as HTMLInputElement).value)} placeholder="例如：風太大" />
          </label>
          <div class="status-actions">
            <button type="submit" disabled={!target}>確認改期</button>
            <button type="button" class="ghost" onClick={() => setMode('idle')}>返回</button>
          </div>
        </form>
      )}
    </div>
  );
}
