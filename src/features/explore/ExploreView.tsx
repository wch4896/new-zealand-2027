import { useState } from 'preact/hooks';
import type { ExploreKind } from '../../router';
import { REGION_LABEL } from '../../trips/labels';
import type { Place, RegionId, Trip } from '../../trips/types';
import { usePrivateDetails } from '../info/usePrivateDetails';
import { PlaceCard } from '../itinerary/PlaceCard';
import { StayCard } from '../stays/StayCard';

const KINDS: { kind: ExploreKind; label: string }[] = [
  { kind: 'spot', label: '精選景點' },
  { kind: 'food', label: '老饕美食' },
  { kind: 'stay', label: '夢幻住宿' },
];

/** Places in the order the trip reaches them. */
function inTripOrder(trip: Trip, kind: 'spot' | 'food'): Place[] {
  const seen = new Set<string>();
  const out: Place[] = [];
  const add = (id?: string) => {
    const p = id ? trip.places[id] : undefined;
    if (p && p.kind === kind && !seen.has(p.id)) {
      seen.add(p.id);
      out.push(p);
    }
  };
  for (const d of trip.days) {
    d.items.forEach((i) => add(i.placeId));
    d.backups.forEach(add);
    d.food.forEach(add);
  }
  Object.keys(trip.places).forEach(add);
  return out;
}

export function ExploreView({ trip, kind }: { trip: Trip; kind: ExploreKind }) {
  const [region, setRegion] = useState<RegionId | 'all'>('all');
  const [query, setQuery] = useState('');
  const priv = usePrivateDetails(trip.id);
  const list = kind === 'stay' ? [] : inTripOrder(trip, kind);
  const regions = [...new Set(list.map((p) => p.region))];
  const q = query.trim().toLowerCase();
  const shown = list.filter(
    (p) =>
      (region === 'all' || p.region === region) &&
      (!q || [p.name, p.nameEn, p.summary, ...(p.menu?.mustTry ?? [])].some((s) => s?.toLowerCase().includes(q))),
  );

  return (
    <div class="explore">
      <div class="segmented" role="tablist" aria-label="分類">
        {KINDS.map((k) => (
          <a key={k.kind} role="tab" href={`#/explore/${k.kind}`} aria-selected={k.kind === kind} onClick={() => setRegion('all')}>
            {k.label}
          </a>
        ))}
      </div>

      {kind === 'stay' ? (
        <div class="card-stack">
          {Object.values(trip.stays).map((s) => (
            <StayCard key={s.id} trip={trip} stay={s} address={priv.status === 'ready' ? priv.data.stays?.[s.id]?.address : undefined} />
          ))}
        </div>
      ) : (
        <>
          <label class="search">
            <span class="visually-hidden">搜尋</span>
            <input type="search" placeholder={kind === 'food' ? '搜尋餐廳、必點菜色' : '搜尋景點'} value={query} onInput={(e) => setQuery((e.target as HTMLInputElement).value)} />
          </label>
          <div class="filter-row" role="group" aria-label="地區">
            <button type="button" class="filter-pill" aria-pressed={region === 'all'} onClick={() => setRegion('all')}>
              全部 ({list.length})
            </button>
            {regions.map((r) => (
              <button key={r} type="button" class="filter-pill" aria-pressed={region === r} onClick={() => setRegion(r)}>
                {REGION_LABEL[r]}
              </button>
            ))}
          </div>
          <div class="card-stack">
            {shown.map((p) => (
              <PlaceCard key={p.id} place={p} />
            ))}
            {shown.length === 0 && <p class="empty">找不到符合的{kind === 'food' ? '餐廳' : '景點'}，換個關鍵字試試</p>}
          </div>
        </>
      )}
    </div>
  );
}
