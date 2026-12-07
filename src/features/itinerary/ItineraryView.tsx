import { useEffect, useRef } from 'preact/hooks';
import { tripPhase } from '../../lib/nzTime';
import { useNow } from '../../lib/useNow';
import { toHash } from '../../router';
import type { ActivityId, DayId, Trip } from '../../trips/types';
import type { ActivityStatusDoc } from '../activity/resolveActivity';
import { DayView } from './DayView';

type Props = { trip: Trip; dayId?: DayId; statuses: Record<ActivityId, ActivityStatusDoc> };

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六'];

export function ItineraryView({ trip, dayId, statuses }: Props) {
  const now = useNow();
  const phase = tripPhase(trip, now);
  const todayId = phase.phase === 'during' ? phase.dayId : undefined;
  const selected = trip.days.find((d) => d.id === dayId) ?? trip.days.find((d) => d.id === todayId) ?? trip.days[0];
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    strip.current?.querySelector('[aria-current="date"]')?.scrollIntoView?.({ inline: 'center', block: 'nearest' });
  }, [selected.id]);

  return (
    <div class="itinerary">
      <div class="day-strip" ref={strip} role="tablist" aria-label="日期">
        {trip.days.map((d, i) => {
          const [, m, dd] = d.date.split('-');
          const wd = WEEKDAY[new Date(`${d.date}T12:00:00Z`).getUTCDay()];
          return (
            <a
              key={d.id}
              role="tab"
              href={toHash({ tab: 'itinerary', dayId: d.id })}
              aria-current={d.id === selected.id ? 'date' : undefined}
              class={d.id === todayId ? 'is-today' : undefined}
            >
              <span class="day-strip-n">D{i + 1}</span>
              <span class="day-strip-d">{Number(m)}/{Number(dd)}</span>
              <span class="day-strip-w">{wd}</span>
            </a>
          );
        })}
      </div>
      <DayView trip={trip} day={selected} statuses={statuses} />
    </div>
  );
}
