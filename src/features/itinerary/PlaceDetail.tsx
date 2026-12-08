import { useEffect, useState } from 'preact/hooks';
import { Icon } from '../../components/Icon';
import { Photo } from '../../components/Photo';
import { useGooglePhotos } from '../../lib/googlePlaces';
import { mapsUrl, placeVisits, REGION_LABEL } from '../../trips/labels';
import type { Place, Trip } from '../../trips/types';
import type { Stamp } from '../stamps/passport';
import { StampCard } from '../stamps/StampCard';
import { addStamp, removeStamp } from '../stamps/useStamps';
import { Rating } from './PlaceCard';

type Props = { trip: Trip; place?: Place; me: { uid: string; name: string }; stamps: Stamp[]; onClose(): void };

type Slide = { src: string; credit: { name: string; href?: string; license?: string } };

/** Swipeable photos: Google Maps' when online and set up, else the photo shipped with the app. */
function Gallery({ place }: { place: Place }) {
  const google = useGooglePhotos(place);
  const own: Slide[] = (place.images ?? []).map((i) => ({ src: i.src, credit: { name: i.author, href: i.sourceUrl, license: i.license } }));
  const slides: Slide[] = google.length
    ? google.slice(0, 8).map((g) => ({ src: g.url, credit: { name: g.author ? `${g.author} · Google Maps` : 'Google Maps', href: g.authorUrl } }))
    : own;
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [place.id, slides.length]);
  if (!slides.length) return <Photo place={place} eager />;
  const credit = slides[Math.min(index, slides.length - 1)].credit;
  return (
    <>
      <div
        class="gallery"
        onScroll={(e) => {
          const el = e.currentTarget as HTMLElement;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {slides.map((s, i) => (
          <img key={s.src} class="photo" src={s.src} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
        ))}
      </div>
      {slides.length > 1 && <span class="gallery-count">{index + 1} / {slides.length}</span>}
      <p class="gallery-credit">
        照片：{credit.href ? <a href={credit.href} target="_blank" rel="noopener noreferrer">{credit.name}</a> : credit.name}
        {credit.license && `（${credit.license}）`}
      </p>
    </>
  );
}

/** Full-screen place page: photos, the 30-second read, when you are there, the stamp, and directions. */
export function PlaceDetail({ trip, place, me, stamps, onClose }: Props) {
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
  const visits = placeVisits(trip, place.id);
  return (
    <div class="detail" role="dialog" aria-modal="true" aria-label={place.name}>
      <div class="detail-scroll">
        <div class="detail-hero">
          <Gallery place={place} />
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

          {visits.length > 0 && (
            <ul class="visit-list">
              {visits.map((v) => {
                const [, m, d] = v.date.split('-').map(Number);
                return (
                  <li key={v.dayId}>
                    <a href={`#/itinerary/${v.dayId}`} class="visit">
                      <span class="visit-day">D{v.dayN}</span>
                      <span class="visit-text">
                        <strong>{m}/{d}{v.when && ` ${v.when}`}</strong>
                        <span>{v.backup ? '下雨或停飛時的備案' : v.label}</span>
                      </span>
                      <Icon name="chevron" size={16} />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          {place.summary && <p class="detail-summary">{place.summary}</p>}

          {place.kind === 'spot' && (
            <StampCard
              trip={trip}
              place={place}
              me={me}
              stamps={stamps}
              onStamp={() => void addStamp(trip.id, me, place.id).catch(() => alert('蓋章沒有成功，請再試一次'))}
              onUndo={() => void removeStamp(trip.id, me.uid, place.id)}
            />
          )}

          {place.highlights?.length ? (
            <section class="detail-section">
              <h3 class="section-title">去之前知道</h3>
              <ul class="detail-highlights">
                {place.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </section>
          ) : null}
          {place.funFact && (
            <p class="callout"><strong>冷知識</strong> {place.funFact}</p>
          )}
          {place.menu && (
            <section class="detail-section">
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
          <a class="outline-link" href={mapsUrl(place.mapsQuery)} target="_blank" rel="noopener noreferrer">
            <Icon name="external" size={16} />
            {place.kind === 'food' ? '在 Google Maps 看菜單照片與評論' : '在 Google Maps 看更多照片與評論'}
          </a>
        </div>
      </div>
      <div class="detail-bar">
        {place.weatherUrl && (
          <a class="btn btn-secondary" href={place.weatherUrl} target="_blank" rel="noopener noreferrer">
            <Icon name="cloud" size={16} /> 天氣
          </a>
        )}
        <a class="btn btn-primary btn-grow" href={mapsUrl(place.mapsQuery)} target="_blank" rel="noopener noreferrer">
          <Icon name="pin" size={18} /> 導航
        </a>
      </div>
    </div>
  );
}
