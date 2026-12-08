import { Icon } from '../../components/Icon';
import { mapsUrl } from '../../trips/labels';
import type { Stay, Trip } from '../../trips/types';

const md = (iso: string) => `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}`;

/** The stay card from the original trip page, with the spec sheet. */
export function StayCard({ trip, stay, address }: { trip: Trip; stay: Stay; address?: string }) {
  const place = trip.places[stay.placeId];
  const nights = stay.dayIds.map((id) => trip.days.findIndex((d) => d.id === id));
  const first = trip.days[nights[0]];
  const dayLabel = nights.length > 1 ? `Day ${nights[0] + 1}–${nights[nights.length - 1] + 1}` : `Day ${nights[0] + 1}`;
  const where = address ?? stay.address;
  return (
    <article class="pcard pcard-stay">
      <div class="pcard-top">
        <span class={`stay-badge${stay.status === 'pending' ? ' is-pending' : ''}`}>
          {stay.status === 'booked' ? <><Icon name="check" size={14} /> 已預訂 {stay.platform}</> : `等房東確認 · ${stay.platform}`}
        </span>
        <span class="pcard-tags"><span class="chip chip-outline">{stay.city}</span></span>
      </div>
      <h3 class="pcard-title">{stay.title ?? stay.city}</h3>
      {stay.subtitle && <p class="pcard-en">{stay.subtitle}{stay.bedrooms ? ` · ${stay.bedrooms} 房` : ''}</p>}
      {stay.summary && <p class="pcard-desc">{stay.summary}</p>}
      <dl class="spec-sheet">
        <div><dt>天數</dt><dd>{nights.length} 晚 · {dayLabel}（{first ? md(first.date) : ''}）</dd></div>
        <div><dt>時間</dt><dd>{stay.checkIn} 後入住 · {stay.checkOut} 前退房</dd></div>
        {where && <div><dt>地址</dt><dd>{where}</dd></div>}
        {stay.note && <div><dt>備註</dt><dd>{stay.note}</dd></div>}
      </dl>
      <div class="pcard-actions">
        <a class="btn-nav btn-navy" href={mapsUrl(address ?? place?.mapsQuery ?? stay.city)} target="_blank" rel="noopener noreferrer" aria-label={`導航到 ${stay.city} 住宿`}>
          <Icon name="pin" size={16} /> 開啟導航
        </a>
      </div>
    </article>
  );
}
