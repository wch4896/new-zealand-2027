import type { ComponentChildren } from 'preact';
import { Icon } from '../../components/Icon';
import { toHash } from '../../router';
import { mapsUrl } from '../../trips/labels';
import type { Place } from '../../trips/types';

export function Rating({ place }: { place: Place }) {
  if (!place.rating) return null;
  return (
    <span class="rating" aria-label={`Google 評分 ${place.rating.score}，${place.rating.count} 則評論`}>
      <span class="rating-star" aria-hidden="true">★</span> {place.rating.score.toFixed(1)}
      <span class="rating-count">({place.rating.count})</span>
    </span>
  );
}

export function NavButton({ place, tone = 'navy' }: { place: Place; tone?: 'navy' | 'orange' }) {
  return (
    <a class={`btn-nav btn-${tone}`} href={mapsUrl(place.mapsQuery)} target="_blank" rel="noopener noreferrer" aria-label={`導航到 ${place.name}`}>
      <Icon name="pin" size={16} /> 開啟導航
    </a>
  );
}

type Props = {
  place: Place;
  /** Shown in place of the place's own name, e.g. a day item's label. */
  title?: string;
  badge?: ComponentChildren;
  tags?: ComponentChildren;
  note?: string;
  variant?: 'spot' | 'food' | 'backup';
  footer?: ComponentChildren;
  muted?: boolean;
};

/** The card from the original trip page: rating and tags, name, English name, intro, must-try, navigation. */
export function PlaceCard({ place, title, badge, tags, note, variant = place.kind === 'food' ? 'food' : 'spot', footer, muted }: Props) {
  const placeTags = place.tags ?? [];
  return (
    <article class={`pcard pcard-${variant}${muted ? ' is-muted' : ''}`}>
      <div class="pcard-top">
        <Rating place={place} />
        {badge}
        <span class="pcard-tags">
          {tags}
          {placeTags.map((t) => (
            <span key={t} class="chip">{t}</span>
          ))}
        </span>
      </div>
      <a class="pcard-main" href={toHash({ tab: 'place', placeId: place.id })}>
        <h3 class="pcard-title">{title ?? place.name}</h3>
        <p class="pcard-en">{title ? place.name : place.nameEn}</p>
        {place.summary && <p class="pcard-desc">{place.summary}</p>}
      </a>
      {note && <p class="pcard-note">{note}</p>}
      {place.menu?.mustTry.length ? (
        <p class="must-try">
          <strong>必嚐招牌</strong>
          {place.menu.mustTry.join('、')}
        </p>
      ) : null}
      <div class="pcard-actions">
        <NavButton place={place} tone={variant === 'food' ? 'orange' : 'navy'} />
        {footer}
      </div>
    </article>
  );
}
