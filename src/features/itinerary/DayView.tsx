import { Icon } from '../../components/Icon';
import { Tag } from '../../components/Tag';
import type { ActivityId, Day, Trip } from '../../trips/types';
import type { ActivityStatusDoc } from '../activity/resolveActivity';
import { RouteDiagram } from '../route/RouteDiagram';
import { StayCard } from '../stays/StayCard';
import { resolveDay, type ResolvedItem } from '../today/selectToday';
import { SLOT_TAG } from './DayItemList';
import { PlaceCard } from './PlaceCard';

type Props = { trip: Trip; day: Day; statuses: Record<ActivityId, ActivityStatusDoc> };

function ItemTags({ trip, item }: { trip: Trip; item: ResolvedItem }) {
  const activity = item.activityId ? trip.activities[item.activityId] : undefined;
  const who = item.participants ?? activity?.participants;
  const names = who?.map((id) => trip.members.find((m) => m.id === id)?.name ?? id).join('、');
  return (
    <>
      {item.tentative && <Tag variant="tentative">待定</Tag>}
      {item.movedIn && <Tag variant="status">改到今天</Tag>}
      {item.slotState && SLOT_TAG[item.slotState] && <Tag variant="status">{SLOT_TAG[item.slotState]}</Tag>}
      {activity?.weatherDependent && !item.slotState && <Tag variant="weather">看天氣</Tag>}
      {names && <Tag variant="participants">{names}</Tag>}
    </>
  );
}

function TimeBadge({ item }: { item: ResolvedItem }) {
  const t = item.time ?? item.period;
  if (!t) return null;
  return (
    <span class="time-badge">
      <Icon name="clock" size={13} /> {t}
    </span>
  );
}

export function DayView({ trip, day, statuses }: Props) {
  const items = resolveDay(trip, day, statuses);
  const stay = day.stayId ? trip.stays[day.stayId] : undefined;
  const alternatives = [...new Set(day.items.map((i) => i.activityId && trip.activities[i.activityId]?.alternative).filter(Boolean))];
  return (
    <article class="day-view">
      <header class="day-head">
        <h2 class="day-title">{day.title}</h2>
        <p class="day-meta">
          {(day.driveHours || day.driveKm) && (
            <span><Icon name="car" size={16} /> {day.driveHours ? `${day.driveHours}h` : ''}{day.driveKm ? ` · ${day.driveKm} km` : ''}</span>
          )}
          {day.weatherUrl && (
            <a href={day.weatherUrl} target="_blank" rel="noopener noreferrer"><Icon name="cloud" size={16} /> 即時天氣</a>
          )}
        </p>
        {day.note && <p class="day-note">{day.note}</p>}
      </header>
      <RouteDiagram stops={day.routeStops.map((id) => trip.places[id]).filter(Boolean)} />

      <section class="day-section">
        <h3 class="sec-title">今日行程</h3>
        <div class="card-stack">
          {items.map((item, i) => {
            const place = item.placeId ? trip.places[item.placeId] : undefined;
            const crossed = item.slotState === 'superseded' || item.slotState === 'unneeded' || item.slotState === 'cancelled';
            return place ? (
              <PlaceCard key={i} place={place} title={item.label} badge={<TimeBadge item={item} />} tags={<ItemTags trip={trip} item={item} />} note={item.note} muted={crossed} variant="spot" />
            ) : (
              <article key={i} class={`pcard${crossed ? ' is-muted' : ''}`}>
                <div class="pcard-top"><TimeBadge item={item} /><span class="pcard-tags"><ItemTags trip={trip} item={item} /></span></div>
                <h3 class="pcard-title">{item.label}</h3>
                {item.note && <p class="pcard-note">{item.note}</p>}
              </article>
            );
          })}
        </div>
        {alternatives.map((a) => (
          <p key={a} class="day-alt">{a}</p>
        ))}
      </section>

      {day.backups.length > 0 && (
        <section class="day-section">
          <h3 class="sec-title">天候延誤備案</h3>
          <p class="sec-sub">下雨、停飛或想換個節奏時的替代選擇</p>
          <div class="card-stack">
            {day.backups.map((id) => trip.places[id] && <PlaceCard key={id} place={trip.places[id]} variant="backup" />)}
          </div>
        </section>
      )}

      {day.food.length > 0 && (
        <section class="day-section">
          <h3 class="sec-title">今日美食</h3>
          <div class="card-stack">
            {day.food.map((id) => trip.places[id] && <PlaceCard key={id} place={trip.places[id]} />)}
          </div>
        </section>
      )}

      <section class="day-section">
        <h3 class="sec-title">今晚住宿</h3>
        {stay ? <StayCard trip={trip} stay={stay} /> : <p class="pcard">今晚在飛機上，回家囉</p>}
      </section>
    </article>
  );
}
