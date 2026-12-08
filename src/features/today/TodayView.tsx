import { Icon } from '../../components/Icon';
import { Photo } from '../../components/Photo';
import { useNow } from '../../lib/useNow';
import type { Session } from '../../lib/session';
import { toHash } from '../../router';
import { mapsUrl } from '../../trips/labels';
import type { ActivityId, Day, Place, Trip } from '../../trips/types';
import { ActivityStatusControl } from '../activity/ActivityStatusControl';
import type { ActivityStatusDoc } from '../activity/resolveActivity';
import { setActivityStatus } from '../activity/useActivityStatus';
import { DayItemList } from '../itinerary/DayItemList';
import { RouteMap } from '../route/RouteMap';
import { StayCard } from '../stays/StayCard';
import { selectToday } from './selectToday';

type Props = { trip: Trip; session: Session; statuses: Record<ActivityId, ActivityStatusDoc> };

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六'];
const md = (iso: string) => `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}`;
const wd = (iso: string) => WEEKDAY[new Date(`${iso}T12:00:00Z`).getUTCDay()];

/** The photo that best stands for a day: its first sight with a photo, else the destination. */
export function dayCover(trip: Trip, day: Day): Place | undefined {
  const ids = [...day.items.map((i) => i.placeId), ...day.routeStops.slice().reverse()];
  const places = ids.map((id) => (id ? trip.places[id] : undefined)).filter((p): p is Place => !!p);
  return places.find((p) => p.kind === 'spot' && p.images?.length) ?? places.find((p) => p.images?.length) ?? places[0];
}

function Hero({ place, children, compact }: { place?: Place; children: preact.ComponentChildren; compact?: boolean }) {
  return (
    <section class={`hero${compact ? ' hero-compact' : ''}`}>
      {place && <Photo place={place} class="hero-photo" eager />}
      <div class="hero-shade" />
      <div class="hero-content">{children}</div>
    </section>
  );
}

export function TodayView({ trip, session, statuses }: Props) {
  const now = useNow();
  const model = selectToday(trip, now, statuses);

  if (model.phase === 'before') {
    const totalKm = trip.days.reduce((n, d) => n + (d.driveKm ?? 0), 0);
    const cover = trip.places['lake-pukaki'] ?? dayCover(trip, trip.days[0]);
    return (
      <div class="today">
        <Hero place={cover}>
          <p class="hero-kicker">Kia ora，{session.name}</p>
          <h1 class="hero-title">
            <span class="hero-num">{model.daysToGo}</span>
            <span class="hero-unit">天後出發</span>
          </h1>
          <p class="hero-sub">{md(trip.startDate)}–{md(trip.endDate)} · {trip.days.length} 天 · 自駕約 {totalKm.toLocaleString()} km</p>
        </Hero>

        <section class="section">
          <h2 class="section-title">十一天的路線</h2>
          <div class="carousel" role="list" aria-label="每日預覽">
            {trip.days.map((d, i) => {
              const c = dayCover(trip, d);
              return (
                <a key={d.id} class="tile day-tile" href={toHash({ tab: 'itinerary', dayId: d.id })}>
                  <span class="tile-media">
                    {c && <Photo place={c} />}
                    <span class="tile-badge">D{i + 1} · {md(d.date)} {wd(d.date)}</span>
                  </span>
                  <span class="tile-title">{d.title}</span>
                  <span class="tile-sub">{d.driveHours ? `開車 ${d.driveHours} 小時` : '市區與機場'}</span>
                </a>
              );
            })}
          </div>
        </section>

        <section class="section">
          <h2 class="section-title">出發前要辦好</h2>
          <ul class="checklist">
            {trip.checklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  if (model.phase === 'after') {
    return (
      <div class="today">
        <Hero place={trip.places['tekapo'] ?? dayCover(trip, trip.days[trip.days.length - 1])}>
          <h1 class="hero-title">歡迎回家</h1>
          <p class="hero-sub">旅程回顧即將登場</p>
        </Hero>
      </div>
    );
  }

  const { day, items, nextItem, stay } = model;
  const dayNumber = trip.days.indexOf(day) + 1;
  const nextPlace = nextItem?.placeId ? trip.places[nextItem.placeId] : undefined;
  const weatherActivities = [
    ...new Set(items.filter((i) => i.activityId && trip.activities[i.activityId]?.weatherDependent).map((i) => i.activityId!)),
  ].map((id) => trip.activities[id]);

  return (
    <div class="today">
      <Hero place={dayCover(trip, day)} compact>
        <p class="hero-kicker">Day {dayNumber} · {md(day.date)} 星期{wd(day.date)}</p>
        <h1 class="hero-title hero-title-text">{day.title}</h1>
        <p class="hero-sub">
          {day.driveHours ? `開車約 ${day.driveHours} 小時${day.driveKm ? ` · ${day.driveKm} km` : ''}` : ''}
        </p>
      </Hero>

      {nextItem && (
        <section class="next-card" aria-label="接下來">
          <p class="next-when">接下來 · {nextItem.time ?? nextItem.period}</p>
          <p class="next-what">{nextItem.label}</p>
          {nextPlace && (
            <div class="next-actions">
              <a class="btn btn-primary btn-grow" href={mapsUrl(nextPlace.mapsQuery)} target="_blank" rel="noopener noreferrer">
                <Icon name="pin" size={18} /> 導航到 {nextPlace.name}
              </a>
              <a class="btn btn-secondary" href={toHash({ tab: 'place', placeId: nextPlace.id })}>介紹</a>
            </div>
          )}
        </section>
      )}

      {weatherActivities.map((a) => (
        <section class="panel weather-panel" key={a.id}>
          <h2 class="panel-title"><Icon name="cloud" size={18} /> {a.name}</h2>
          <ActivityStatusControl
            trip={trip}
            activity={a}
            status={statuses[a.id]}
            me={{ uid: session.uid, name: session.name }}
            onSet={(next) => setActivityStatus(trip.id, a.id, next)}
          />
        </section>
      ))}

      <section class="section">
        <div class="section-head">
          <h2 class="section-title">今天的行程</h2>
          {day.weatherUrl && (
            <a class="text-link" href={day.weatherUrl} target="_blank" rel="noopener noreferrer"><Icon name="cloud" size={15} /> 天氣</a>
          )}
        </div>
        <DayItemList trip={trip} items={items} highlight={nextItem} />
        <a class="text-link" href={toHash({ tab: 'itinerary', dayId: day.id })}>備案與美食 <Icon name="chevron" size={15} /></a>
      </section>

      <section class="section">
        <h2 class="section-title">今晚住哪</h2>
        {stay ? <StayCard trip={trip} stay={stay} /> : <p class="callout">今晚搭機回家，一路順風</p>}
      </section>

      <section class="section">
        <h2 class="section-title">今天的路線</h2>
        <RouteMap stops={day.routeStops.map((id) => trip.places[id]).filter(Boolean)} caption={day.driveKm ? `全程約 ${day.driveKm} km` : undefined} />
      </section>
    </div>
  );
}
