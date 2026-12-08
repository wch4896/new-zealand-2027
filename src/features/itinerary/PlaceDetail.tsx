import { useEffect } from 'preact/hooks';
import { Icon } from '../../components/Icon';
import { Photo, PhotoCredit } from '../../components/Photo';
import { mapsUrl, REGION_LABEL } from '../../trips/labels';
import type { Place } from '../../trips/types';
import { Rating } from './PlaceCard';

/** Full-screen place page: photo, the 30-second read, menu, and a sticky directions bar. */
export function PlaceDetail({ place, onClose }: { place?: Place; onClose(): void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  if (!place) return null;
  return (
    <div class="detail" role="dialog" aria-modal="true" aria-label={place.name}>
      <div class="detail-scroll">
        <div class="detail-hero">
          <Photo place={place} eager />
          <button type="button" class="detail-close" onClick={onClose} aria-label="關閉">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div class="detail-body">
          <p class="detail-kicker">{REGION_LABEL[place.region]}</p>
          <h2 class="detail-title">{place.name}</h2>
          <p class="detail-en">{place.nameEn}</p>
          {(place.rating || place.tags?.length) && (
            <p class="detail-meta">
              <Rating place={place} />
              {place.tags?.map((t) => <span key={t} class="chip">{t}</span>)}
            </p>
          )}
          {place.summary && <p class="detail-summary">{place.summary}</p>}
          {place.highlights?.length ? (
            <ul class="detail-highlights">
              {place.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          ) : null}
          {place.funFact && (
            <p class="callout"><strong>冷知識</strong> {place.funFact}</p>
          )}
          {place.menu && (
            <section class="detail-menu">
              <h3 class="section-title">必點</h3>
              <ul class="dish-list">
                {place.menu.mustTry.map((d) => <li key={d}>{d}</li>)}
              </ul>
              {place.menu.priceRange && <p class="muted">價位 {place.menu.priceRange}</p>}
              {place.menu.hoursNote && <p class="muted">{place.menu.hoursNote}</p>}
              {place.menu.menuUrl && <a class="text-link" href={place.menu.menuUrl} target="_blank" rel="noopener noreferrer">完整菜單 <Icon name="external" size={14} /></a>}
            </section>
          )}
          {place.longIntro && (
            <details class="detail-more">
              <summary>更多介紹</summary>
              <p>{place.longIntro}</p>
            </details>
          )}
          <PhotoCredit place={place} />
        </div>
      </div>
      <div class="detail-bar">
        {place.weatherUrl && (
          <a class="btn btn-secondary" href={place.weatherUrl} target="_blank" rel="noopener noreferrer">
            <Icon name="cloud" size={16} /> 天氣
          </a>
        )}
        <a class="btn btn-primary btn-grow" href={mapsUrl(place.mapsQuery)} target="_blank" rel="noopener noreferrer">
          <Icon name="pin" size={18} /> Google Maps 導航
        </a>
      </div>
    </div>
  );
}
