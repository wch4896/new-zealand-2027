import { Icon } from '../../components/Icon';
import { Photo } from '../../components/Photo';
import { mapsUrl } from '../../trips/labels';
import type { Stay, Trip } from '../../trips/types';

const md = (iso: string) => `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}`;

/** A night's lodging: photo of the town, booking state, check-in times, and directions. */
export function StayCard({ trip, stay, address }: { trip: Trip; stay: Stay; address?: string }) {
  const place = trip.places[stay.placeId];
  const idx = stay.dayIds.map((id) => trip.days.findIndex((d) => d.id === id));
  const first = trip.days[idx[0]];
  const days = idx.length > 1 ? `Day ${idx[0] + 1}–${idx[idx.length - 1] + 1}` : `Day ${idx[0] + 1}`;
  const where = address ?? stay.address;
  return (
    <article class="stay">
      {place && <Photo place={place} class="stay-photo" />}
      <div class="stay-body">
        <p class={`stay-status${stay.status === 'pending' ? ' is-pending' : ''}`}>
          {stay.status === 'booked' ? <><Icon name="check" size={14} /> 已訂好 · {stay.platform}</> : `等房東確認 · ${stay.platform}`}
        </p>
        <h3 class="stay-title">{stay.title ?? stay.city}</h3>
        {stay.summary && <p class="stay-desc">{stay.summary}</p>}
        <dl class="facts">
          <div><dt>入住</dt><dd>{first ? md(first.date) : ''} {stay.checkIn} 後</dd></div>
          <div><dt>退房</dt><dd>{stay.checkOut} 前</dd></div>
          <div><dt>天數</dt><dd>{idx.length} 晚 · {days}</dd></div>
          {stay.bedrooms && <div><dt>房間</dt><dd>{stay.bedrooms} 房</dd></div>}
        </dl>
        {where && <p class="stay-where"><Icon name="pin" size={15} /> {where}</p>}
        {stay.note && <p class="stay-note">{stay.note}</p>}
        <a class="btn btn-secondary" href={mapsUrl(address ?? place?.mapsQuery ?? stay.city)} target="_blank" rel="noopener noreferrer" aria-label={`導航到 ${stay.city} 住宿`}>
          <Icon name="pin" size={16} /> 導航到住宿
        </a>
      </div>
    </article>
  );
}
