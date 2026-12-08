import { Icon } from '../../components/Icon';
import { useNow } from '../../lib/useNow';
import type { Session } from '../../lib/session';
import { toHash } from '../../router';
import type { ActivityId, Trip } from '../../trips/types';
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

/** The road-trip scene from the original splash: mountains, a moving road, the van. */
function RoadScene() {
  return (
    <div class="road-scene" aria-hidden="true">
      <svg class="road-mountains" viewBox="0 0 280 70" preserveAspectRatio="none">
        <path d="M0 70 L40 28 L70 50 L120 8 L165 46 L200 22 L240 52 L280 30 L280 70 Z" fill="currentColor" />
        <path d="M108 19 L120 8 L132 20 L125 17 L120 23 L114 16 Z" fill="#fff" opacity=".7" />
      </svg>
      <div class="road-track"><div class="road-line" /></div>
      <svg class="road-van" viewBox="0 0 48 26">
        <rect x="2" y="6" width="40" height="13" rx="4" fill="#FF9000" />
        <path d="M8 6 L13 1 H33 L39 6 Z" fill="#FF9000" />
        <rect x="15" y="2.5" width="7" height="4" rx="1" fill="#002B49" />
        <rect x="24" y="2.5" width="8" height="4" rx="1" fill="#002B49" />
        <circle cx="12" cy="20" r="4" fill="#001C30" /><circle cx="33" cy="20" r="4" fill="#001C30" />
        <rect x="40" y="10" width="4" height="3" rx="1" fill="#FFE5BF" />
      </svg>
    </div>
  );
}

function routeTowns(trip: Trip) {
  return [...new Set(trip.days.map((d) => d.title.split(/\s*➔\s*/).pop()!.trim()))];
}

export function TodayView({ trip, session, statuses }: Props) {
  const now = useNow();
  const model = selectToday(trip, now, statuses);

  if (model.phase === 'before') {
    const totalKm = trip.days.reduce((n, d) => n + (d.driveKm ?? 0), 0);
    const first = trip.days[0];
    return (
      <div class="today">
        <section class="hero">
          <RoadScene />
          <p class="hero-kicker">Kia ora，{session.name}</p>
          <h1 class="hero-title">還有 <span class="hero-num">{model.daysToGo}</span> 天出發</h1>
          <p class="hero-sub">{md(trip.startDate)} 啟程 · {trip.days.length} 天 · 環島約 {totalKm.toLocaleString()} km</p>
          <p class="hero-route">{routeTowns(trip).join(' › ')}</p>
          <p class="hero-members">{trip.members.map((m) => m.name).join('  ·  ')}</p>
        </section>

        <section class="pcard">
          <h2 class="card-h">出發前要辦好</h2>
          <ul class="checklist">
            {trip.checklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>

        <a class="pcard preview-card" href={toHash({ tab: 'itinerary', dayId: first.id })}>
          <span class="time-badge"><Icon name="itinerary" size={13} /> Day 1 · {md(first.date)} {WEEKDAY[new Date(`${first.date}T12:00:00Z`).getUTCDay()]}</span>
          <h2 class="pcard-title">{first.title}</h2>
          {first.note && <p class="pcard-desc">{first.note}</p>}
          <span class="link-more">看第一天行程 <Icon name="chevron" size={16} /></span>
        </a>
      </div>
    );
  }

  if (model.phase === 'after') {
    return (
      <div class="today">
        <section class="hero">
          <RoadScene />
          <h1 class="hero-title">旅程結束，歡迎回家</h1>
          <p class="hero-sub">旅程回顧即將登場</p>
        </section>
      </div>
    );
  }

  const { day, items, nextItem, stay } = model;
  const dayNumber = trip.days.indexOf(day) + 1;
  const weatherActivities = [
    ...new Set(items.filter((i) => i.activityId && trip.activities[i.activityId]?.weatherDependent).map((i) => i.activityId!)),
  ].map((id) => trip.activities[id]);

  return (
    <div class="today">
      <section class="hero hero-compact">
        <p class="hero-kicker">Day {dayNumber} · {md(day.date)} {WEEKDAY[new Date(`${day.date}T12:00:00Z`).getUTCDay()]}</p>
        <h1 class="hero-title">{day.title}</h1>
        <p class="hero-sub">
          {day.driveHours && <>開車約 {day.driveHours} 小時{day.driveKm ? ` · ${day.driveKm} km` : ''}</>}
          {day.weatherUrl && (
            <>
              {'  '}
              <a href={day.weatherUrl} target="_blank" rel="noopener noreferrer">今日天氣</a>
            </>
          )}
        </p>
        {nextItem && (
          <div class="next-up">
            <span class="next-up-k">接下來 · {nextItem.time ?? nextItem.period}</span>
            <strong>{nextItem.label}</strong>
          </div>
        )}
      </section>

      {weatherActivities.map((a) => (
        <section class="pcard weather-card" key={a.id}>
          <h2 class="card-h"><Icon name="cloud" size={18} /> {a.name}</h2>
          <ActivityStatusControl
            trip={trip}
            activity={a}
            status={statuses[a.id]}
            me={{ uid: session.uid, name: session.name }}
            onSet={(next) => setActivityStatus(trip.id, a.id, next)}
          />
        </section>
      ))}

      <section class="pcard">
        <h2 class="card-h">今日時間軸</h2>
        <DayItemList trip={trip} items={items} highlight={nextItem} />
        <a class="link-more" href={toHash({ tab: 'itinerary', dayId: day.id })}>看完整介紹、備案與美食 <Icon name="chevron" size={16} /></a>
      </section>

      {stay ? <StayCard trip={trip} stay={stay} /> : <p class="pcard">今晚搭機回家，一路順風</p>}

      <section class="pcard">
        <h2 class="card-h">今日路線</h2>
        <RouteMap stops={day.routeStops.map((id) => trip.places[id]).filter(Boolean)} caption={day.driveKm ? `全程約 ${day.driveKm} km` : undefined} />
      </section>
    </div>
  );
}
