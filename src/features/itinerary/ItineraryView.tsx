import { useEffect, useRef, useState } from 'preact/hooks';
import { tripPhase } from '../../lib/nzTime';
import { useNow } from '../../lib/useNow';
import { toHash } from '../../router';
import type { ActivityId, DayId, Trip } from '../../trips/types';
import type { ActivityStatusDoc } from '../activity/resolveActivity';
import { RouteMap } from '../route/RouteMap';
import { DayView } from './DayView';

type Props = { trip: Trip; dayId?: DayId; statuses: Record<ActivityId, ActivityStatusDoc> };

/** Every day's stops in order, without consecutive repeats. */
function tripStops(trip: Trip) {
  const ids = trip.days.flatMap((d) => d.routeStops).filter((id, i, a) => id !== a[i - 1]);
  return ids.map((id) => trip.places[id]).filter(Boolean);
}

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六'];

export function ItineraryView({ trip, dayId, statuses }: Props) {
  const now = useNow();
  const phase = tripPhase(trip, now);
  const todayId = phase.phase === 'during' ? phase.dayId : undefined;
  const selected = trip.days.find((d) => d.id === dayId) ?? trip.days.find((d) => d.id === todayId) ?? trip.days[0];
  const strip = useRef<HTMLDivElement>(null);
  const [mapOpen, setMapOpen] = useState(false);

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
      <details class="trip-map" onToggle={(e) => setMapOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>🗺️ 全程地圖</summary>
        {mapOpen && <RouteMap stops={tripStops(trip)} caption="11 天環南島路線" />}
      </details>
    </div>
  );
}
