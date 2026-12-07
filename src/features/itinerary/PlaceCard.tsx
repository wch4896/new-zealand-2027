import { Tag } from '../../components/Tag';
import { toHash } from '../../router';
import { mapsUrl, REGION_LABEL } from '../../trips/labels';
import type { Place } from '../../trips/types';

export function PlaceCard({ place, extra }: { place: Place; extra?: string }) {
  return (
    <div class="place-card">
      <a class="place-card-main" href={toHash({ tab: 'place', placeId: place.id })}>
        <span class="place-card-name">{place.name}</span>
        <span class="place-card-en">{place.nameEn}</span>
        {place.menu?.mustTry.length ? <span class="place-card-must">必點：{place.menu.mustTry.join('、')}</span> : null}
        {extra && <span class="place-card-extra">{extra}</span>}
      </a>
      <div class="place-card-side">
        <Tag variant="region">{REGION_LABEL[place.region]}</Tag>
        <a class="nav-link" href={mapsUrl(place.mapsQuery)} target="_blank" rel="noopener noreferrer" aria-label={`導航到 ${place.name}`}>
          導航
        </a>
      </div>
    </div>
  );
}
