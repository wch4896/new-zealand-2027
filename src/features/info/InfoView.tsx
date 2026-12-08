import { useState } from 'preact/hooks';
import { Tag } from '../../components/Tag';
import type { Session } from '../../lib/session';
import { mapsUrl, memberByName } from '../../trips/labels';
import type { FlightGroup, FlightLeg, Trip } from '../../trips/types';
import { Icon } from '../../components/Icon';
import { usePrivateDetails } from './usePrivateDetails';

type Props = { trip: Trip; session: Session; onLeave(): void };

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      class="copy-btn"
      aria-label={`複製${label}`}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
    >
      {done ? '已複製 ✓' : '複製'}
    </button>
  );
}

function Secret({ value, label }: { value?: string; label: string }) {
  if (!value) return null;
  return (
    <p class="secret">
      {label}：<code>{value}</code> <CopyButton text={value} label={label} />
    </p>
  );
}

function Leg({ leg }: { leg: FlightLeg }) {
  return (
    <li class="leg">
      <span class={`leg-no${leg.flightNo === '待補' ? ' is-pending' : ''}`}>{leg.flightNo}</span>
      <span class="leg-route">{leg.from} <Icon name="plane" size={14} /> {leg.to}</span>
      <span class="leg-time">{leg.depart} 起飛 · {leg.arrive} 抵達</span>
      {leg.note && <span class="leg-note">{leg.note}</span>}
    </li>
  );
}

export function InfoView({ trip, session, onLeave }: Props) {
  const priv = usePrivateDetails(trip.id);
  const data = priv.status === 'ready' ? priv.data : {};
  const myId = memberByName(trip, session.name)?.id;
  const mine = (g: FlightGroup) => !!myId && g.memberIds.includes(myId);
  const groups: FlightGroup[] = [...trip.flights].sort((a, b) => Number(mine(b)) - Number(mine(a)));
  const nights = (dayIds: string[]) => dayIds.length;

  return (
    <div class="info">
      {priv.status === 'error' && (
        <p class="info-banner" role="status">
          <strong>訂位資料讀取失敗</strong>
          <span>連上網路後再打開一次，其他資訊照常。</span>
        </p>
      )}

      <section class="pcard">
        <h2 class="card-h"><Icon name="plane" size={18} /> 航班</h2>
        {groups.map((g) => (
          <div key={g.id} class="flight-group">
            <p class="flight-label">
              {g.label} {mine(g) && <Tag variant="status">你的航班</Tag>}
            </p>
            <Secret value={data.flightPnr?.[g.id]} label="訂位代號" />
            <h4>去程</h4>
            <ul class="legs">{g.outbound.map((l, i) => <Leg key={i} leg={l} />)}</ul>
            <h4>回程</h4>
            <ul class="legs">{g.inbound.map((l, i) => <Leg key={i} leg={l} />)}</ul>
            <p class="muted">行李：{g.baggage}</p>
          </div>
        ))}
      </section>

      <section class="pcard">
        <h2 class="card-h"><Icon name="car" size={18} /> 租車 {trip.car.status === 'pending' && <Tag variant="tentative">待確認</Tag>}</h2>
        <p>{trip.car.company} · {trip.car.model}</p>
        <p class="muted">取車 {trip.car.pickup}<br />還車 {trip.car.dropoff}</p>
        <p class="muted">{trip.car.insurance}；{trip.car.documents}</p>
        <Secret value={data.car?.bookingRef} label="租車訂單" />
      </section>

      {data.activities && Object.keys(data.activities).length > 0 && (
        <section class="pcard">
          <h2 class="card-h">活動預訂</h2>
          <ul class="stays">
            {Object.entries(data.activities).map(([id, a]) => (
              <li key={id}>
                <p><strong>{trip.activities[id]?.name ?? id}</strong></p>
                {a.notes && <p class="muted">{a.notes}</p>}
                <Secret value={a.bookingRef} label="預訂代號" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section class="pcard">
        <h2 class="card-h">紐西蘭自駕規則</h2>
        <ul class="rules">{trip.drivingRules.map((r) => <li key={r}>{r}</li>)}</ul>
      </section>

      <section class="pcard">
        <h2 class="card-h"><Icon name="bed" size={18} /> 住宿總覽</h2>
        <ul class="stays">
          {Object.values(trip.stays).map((s) => {
            const p = data.stays?.[s.id];
            const first = trip.days.find((d) => d.id === s.dayIds[0]);
            return (
              <li key={s.id}>
                <p>
                  <strong>{s.city}</strong> · {first?.date.slice(5).replace('-', '/')} 起 {nights(s.dayIds)} 晚 · {s.platform}{' '}
                  {s.status === 'pending' && <Tag variant="tentative">等房東確認</Tag>}
                </p>
                <p class="muted">入住 {s.checkIn} · 退房 {s.checkOut}</p>
                {p?.address && (
                  <p>
                    <a href={mapsUrl(p.address)} target="_blank" rel="noopener noreferrer">{p.address}</a>
                  </p>
                )}
                {p?.host && <p class="muted">房東：{p.host}</p>}
                {p?.checkInNotes && <p class="muted">{p.checkInNotes}</p>}
                <Secret value={p?.bookingRef} label="訂房代號" />
              </li>
            );
          })}
        </ul>
      </section>

      <section class="pcard">
        <h2 class="card-h"><Icon name="phone" size={18} /> 緊急電話</h2>
        <ul class="emergency">
          {trip.emergency.map((e) => (
            <li key={e.phone}>
              <a href={`tel:${e.phone}`} class="tel">{e.phone}</a>
              <span>{e.label}</span>
              <span class="muted">{e.note}</span>
            </li>
          ))}
        </ul>
      </section>

      <section class="pcard">
        <h2 class="card-h">行前清單</h2>
        <ul class="rules">{trip.checklist.map((c) => <li key={c}>{c}</li>)}</ul>
      </section>

      <section class="pcard">
        <h2 class="card-h">你在這趟旅程的名字</h2>
        <p class="me-name">{session.name}</p>
        <button type="button" class="text-btn" onClick={onLeave}>離開這趟旅程</button>
      </section>
    </div>
  );
}
