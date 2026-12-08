import { Tag } from '../../components/Tag';
import type { ActivityId, Day, Trip } from '../../trips/types';
import type { ActivityStatusDoc } from '../activity/resolveActivity';
import { RouteDiagram } from '../route/RouteDiagram';
import { resolveDay } from '../today/selectToday';
import { DayItemList } from './DayItemList';
import { PlaceCard } from './PlaceCard';

type Props = { trip: Trip; day: Day; statuses: Record<ActivityId, ActivityStatusDoc> };

export function DayView({ trip, day, statuses }: Props) {
  const items = resolveDay(trip, day, statuses);
  const stay = day.stayId ? trip.stays[day.stayId] : undefined;
  const alternatives = [...new Set(day.items.map((i) => i.activityId && trip.activities[i.activityId]?.alternative).filter(Boolean))];
  return (
    <article class="day-view">
      <header class="day-head">
        <h2>{day.title}</h2>
        {(day.driveHours || day.driveKm) && (
          <p class="day-drive">🚗 約 {day.driveHours} 小時{day.driveKm ? ` · ${day.driveKm} km` : ''}</p>
        )}
        {day.note && <p class="day-note">{day.note}</p>}
      </header>
      <RouteDiagram stops={day.routeStops.map((id) => trip.places[id]).filter(Boolean)} />

      <section>
        <h3>行程</h3>
        <DayItemList trip={trip} items={items} />
        {alternatives.map((a) => (
          <p key={a} class="day-alt">{a}</p>
        ))}
      </section>

      {day.backups.length > 0 && (
        <section>
          <h3>Plan B</h3>
          {day.backups.map((id) => trip.places[id] && <PlaceCard key={id} place={trip.places[id]} />)}
        </section>
      )}

      {day.food.length > 0 && (
        <section>
          <h3>推薦美食</h3>
          {day.food.map((id) => trip.places[id] && <PlaceCard key={id} place={trip.places[id]} />)}
        </section>
      )}

      <section>
        <h3>住宿</h3>
        {stay ? (
          <p class="day-stay">
            🛏️ {stay.city} · 入住 {stay.checkIn} {stay.status === 'pending' && <Tag variant="tentative">等房東確認</Tag>}
            {stay.note && <span class="day-stay-note">{stay.note}</span>}
          </p>
        ) : (
          <p class="day-stay">今晚在飛機上 ✈️</p>
        )}
      </section>
    </article>
  );
}
