import type { Place } from '../trips/types';
import { Icon } from './Icon';

const TINT: Record<string, string> = {
  chc: '#5b7c99', westcoast: '#2f6d5f', glacier: '#4f7ea8', wanaka: '#3d7fa3',
  teanau: '#36667a', queenstown: '#6a5f8f', mtcook: '#4c6f8c', tekapo: '#2f8a9a',
};

/** A place's photo, or a calm tinted tile with an icon when no open-licensed photo exists. */
export function Photo({ place, class: cls = '', eager = false }: { place: Place; class?: string; eager?: boolean }) {
  const img = place.images?.[0];
  if (img) {
    return <img class={`photo ${cls}`} src={img.src} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />;
  }
  return (
    <div class={`photo photo-empty ${cls}`} style={{ '--tint': TINT[place.region] ?? '#5b7c99' }} aria-hidden="true">
      <Icon name={place.kind === 'food' ? 'food' : place.kind === 'stay' ? 'bed' : 'explore'} size={28} />
    </div>
  );
}

export function PhotoCredit({ place }: { place: Place }) {
  const img = place.images?.[0];
  if (!img) return null;
  return (
    <p class="photo-credit">
      照片：<a href={img.sourceUrl} target="_blank" rel="noopener noreferrer">{img.author}</a>（{img.license}）
    </p>
  );
}
