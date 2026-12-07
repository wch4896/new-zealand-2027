import { useNow } from '../../lib/useNow';
import type { Session } from '../../lib/session';
import type { ActivityId, Trip } from '../../trips/types';
import { ActivityStatusControl } from '../activity/ActivityStatusControl';
import type { ActivityStatusDoc } from '../activity/resolveActivity';
import { setActivityStatus } from '../activity/useActivityStatus';
import { DayItemList } from '../itinerary/DayItemList';
import { RouteMap } from '../route/RouteMap';
import { selectToday } from './selectToday';

type Props = { trip: Trip; session: Session; statuses: Record<ActivityId, ActivityStatusDoc> };

export function TodayView({ trip, session, statuses }: Props) {
  const now = useNow();
  const model = selectToday(trip, now, statuses);

  if (model.phase === 'before') {
    return (
      <section class="today today-before">
        <p class="today-count">
          <span class="today-count-n">{model.daysToGo}</span> 天後出發
        </p>
        <h2>行前清單</h2>
        <ul class="today-checklist">
          <li>國際駕照（記得帶正本）</li>
          <li>NZTD 入境申報（起飛前 24 小時內）</li>
          <li>紐航 App 預辦登機</li>
        </ul>
        <p><a href="#/info">完整清單在「資訊」 →</a></p>
      </section>
    );
  }

  if (model.phase === 'after') {
    return (
      <section class="today today-after">
        <p class="today-count">🥝</p>
        <p>旅程已結束，回顧即將登場</p>
      </section>
    );
  }

  const { day, items, nextItem, stay } = model;
  const dayNumber = trip.days.indexOf(day) + 1;
  const weatherActivities = [
    ...new Set(items.filter((i) => i.activityId && trip.activities[i.activityId]?.weatherDependent).map((i) => i.activityId!)),
  ].map((id) => trip.activities[id]);

  return (
    <section class="today">
      <header class="today-head">
        <p class="today-day">Day {dayNumber} · {day.date.slice(5).replace('-', '/')}</p>
        <h2>{day.title}</h2>
        {day.driveHours && <p class="day-drive">🚗 今天開車約 {day.driveHours} 小時{day.driveKm ? ` · ${day.driveKm} km` : ''}</p>}
      </header>

      {nextItem && (
        <div class="today-next">
          <span class="today-next-k">接下來</span>
          <strong>{nextItem.label}</strong>
          <span>{nextItem.time ?? nextItem.period}</span>
        </div>
      )}

      {weatherActivities.map((a) => (
        <div class="card" key={a.id}>
          <h3>🌦️ {a.name}</h3>
          <ActivityStatusControl
            trip={trip}
            activity={a}
            status={statuses[a.id]}
            memberId={session.memberId}
            onSet={(next) => setActivityStatus(trip.id, a.id, next)}
          />
        </div>
      ))}

      <h3>今日時間軸</h3>
      <DayItemList trip={trip} items={items} highlight={nextItem} />

      <div class="card today-stay">
        {stay ? (
          <p>🛏️ 今晚住 {stay.city} · {stay.checkIn} 後入住{stay.status === 'pending' ? '（等房東確認）' : ''}</p>
        ) : (
          <p>✈️ 今晚搭機回家，一路順風</p>
        )}
        {day.weatherUrl && (
          <a href={day.weatherUrl} target="_blank" rel="noopener noreferrer">MetService 今日天氣 →</a>
        )}
      </div>

      <h3>今日路線</h3>
      <RouteMap stops={day.routeStops.map((id) => trip.places[id]).filter(Boolean)} caption={day.driveKm ? `全程約 ${day.driveKm} km` : undefined} />
    </section>
  );
}
