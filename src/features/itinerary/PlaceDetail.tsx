import { Sheet } from '../../components/Sheet';
import { Tag } from '../../components/Tag';
import { mapsUrl, REGION_LABEL } from '../../trips/labels';
import type { Place } from '../../trips/types';

export function PlaceDetail({ place, onClose }: { place?: Place; onClose(): void }) {
  if (!place) return null;
  const img = place.images?.[0];
  return (
    <Sheet open title={place.name} onClose={onClose}>
      <div class="place-detail">
        <p class="place-detail-en">
          {place.nameEn} <Tag variant="region">{REGION_LABEL[place.region]}</Tag>
        </p>
        {img && (
          <figure class="place-detail-img">
            <img src={img.src} alt={place.name} loading="lazy" />
            <figcaption>
              <a href={img.sourceUrl} target="_blank" rel="noopener noreferrer">{img.author}</a> · {img.license}
            </figcaption>
          </figure>
        )}
        {place.summary && <p class="place-detail-summary">{place.summary}</p>}
        {place.highlights?.length ? (
          <ul class="place-detail-highlights">
            {place.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
        ) : null}
        {place.funFact && <p class="place-detail-fun">💡 {place.funFact}</p>}
        {place.menu && (
          <section class="place-detail-menu">
            <h3>菜單</h3>
            <p>必點：{place.menu.mustTry.join('、')}</p>
            {place.menu.priceRange && <p>價位：{place.menu.priceRange}</p>}
            {place.menu.hoursNote && <p>{place.menu.hoursNote}</p>}
            {place.menu.menuUrl && <a href={place.menu.menuUrl} target="_blank" rel="noopener noreferrer">看完整菜單</a>}
          </section>
        )}
        {place.longIntro && (
          <details>
            <summary>更多介紹</summary>
            <p>{place.longIntro}</p>
          </details>
        )}
        <div class="status-actions">
          <a class="button" href={mapsUrl(place.mapsQuery)} target="_blank" rel="noopener noreferrer">Google Maps 導航</a>
          {place.weatherUrl && <a class="button ghost" href={place.weatherUrl} target="_blank" rel="noopener noreferrer">MetService 天氣</a>}
        </div>
      </div>
    </Sheet>
  );
}
