import { TINT } from '../../components/Photo';
import type { Place, Trip } from '../../trips/types';

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function localDate(at: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-NZ', { timeZone, day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { day: get('day'), month: MON[get('month') - 1], year: get('year') };
}

/** A small tilt per place so a page of stamps looks hand-pressed rather than printed. */
function tilt(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return (Math.abs(h) % 19) - 9;
}

/** A round rubber-stamp impression: the place name around the rim, the day it was stamped in the middle. */
export function StampMark({ trip, place, at, size = 120 }: { trip: Trip; place: Place; at: Date; size?: number }) {
  const { day, month, year } = localDate(at, trip.timeZone);
  const name = place.nameEn.length > 26 ? `${place.nameEn.slice(0, 25)}…` : place.nameEn;
  // The top arc holds about 120 units of text; shrink long names to fit instead of overrunning the rim.
  const rimSize = Math.min(9.5, 120 / (name.length * 0.78));
  const arc = `arc-${place.id}`;
  return (
    <svg
      class="stamp-mark"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      style={{ color: `color-mix(in srgb, ${TINT[place.region] ?? '#5b7c99'} 85%, #000)`, transform: `rotate(${tilt(place.id)}deg)` }}
      role="img"
      aria-label={`${place.name} 郵戳，${month} ${day}`}
    >
      <defs>
        <path id={`${arc}-top`} d="M 18 60 A 42 42 0 0 1 102 60" />
        <path id={`${arc}-bottom`} d="M 22 64 A 38 38 0 0 0 98 64" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="3" />
      <circle cx="60" cy="60" r="35" fill="none" stroke="currentColor" stroke-width="1.2" />
      <text class="stamp-rim" fill="currentColor" font-size={rimSize}>
        <textPath href={`#${arc}-top`} startOffset="50%" text-anchor="middle">{name.toUpperCase()}</textPath>
      </text>
      <text class="stamp-rim" fill="currentColor">
        <textPath href={`#${arc}-bottom`} startOffset="50%" text-anchor="middle">{trip.countryEn.toUpperCase()} · {year}</textPath>
      </text>
      <text x="60" y="62" text-anchor="middle" class="stamp-day" fill="currentColor">{day}</text>
      <text x="60" y="78" text-anchor="middle" class="stamp-month" fill="currentColor">{month}</text>
    </svg>
  );
}
