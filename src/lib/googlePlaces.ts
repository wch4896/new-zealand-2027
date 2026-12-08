import { useEffect, useState } from 'preact/hooks';
import { useOnline } from './useOnline';

/**
 * Photos of a place from Google Maps (Places API, New). Needs VITE_GOOGLE_MAPS_KEY at build time,
 * a browser key restricted to this site. Only the Google place id is remembered between visits,
 * as Google's terms allow; the photos themselves are fetched fresh, so they need a connection.
 */
export type GooglePhoto = { url: string; author?: string; authorUrl?: string };
type PlaceRef = { id: string; mapsQuery: string; lat: number; lng: number };
type RawPhoto = { name: string; authorAttributions?: { displayName?: string; uri?: string }[] };
type Deps = {
  key: string | undefined;
  fetch: (url: string, init?: RequestInit) => Promise<Response>;
  storage: Pick<Storage, 'getItem' | 'setItem'>;
};

const API = 'https://places.googleapis.com/v1';

export function createGooglePhotos({ key, fetch, storage }: Deps) {
  const memo = new Map<string, Promise<GooglePhoto[]>>();

  async function lookUp(place: PlaceRef, width: number): Promise<GooglePhoto[]> {
    const headers = { 'X-Goog-Api-Key': key!, 'Content-Type': 'application/json' };
    const idKey = `gplace.${place.id}`;
    const known = storage.getItem(idKey);
    let raw: RawPhoto[] | undefined;
    if (known) {
      const res = await fetch(`${API}/places/${known}`, { headers: { ...headers, 'X-Goog-FieldMask': 'photos' } });
      if (!res.ok) throw new Error(`place details ${res.status}`);
      raw = (await res.json()).photos;
    } else {
      const res = await fetch(`${API}/places:searchText`, {
        method: 'POST',
        headers: { ...headers, 'X-Goog-FieldMask': 'places.id,places.photos' },
        body: JSON.stringify({
          textQuery: place.mapsQuery,
          maxResultCount: 1,
          locationBias: { circle: { center: { latitude: place.lat, longitude: place.lng }, radius: 5000 } },
        }),
      });
      if (!res.ok) throw new Error(`text search ${res.status}`);
      const found = (await res.json()).places?.[0];
      if (!found) return [];
      storage.setItem(idKey, found.id);
      raw = found.photos;
    }
    return (raw ?? []).map((p) => ({
      url: `${API}/${p.name}/media?maxWidthPx=${width}&key=${key}`,
      author: p.authorAttributions?.[0]?.displayName,
      authorUrl: p.authorAttributions?.[0]?.uri,
    }));
  }

  return function photosFor(place: PlaceRef, width = 900): Promise<GooglePhoto[]> {
    if (!key) return Promise.resolve([]);
    const memoKey = `${place.id}@${width}`;
    let p = memo.get(memoKey);
    if (!p) {
      p = lookUp(place, width).catch((err) => {
        console.warn('Google photos unavailable for', place.id, err);
        memo.delete(memoKey);
        return [];
      });
      memo.set(memoKey, p);
    }
    return p;
  };
}

export const hasGooglePhotos = Boolean(import.meta.env.VITE_GOOGLE_MAPS_KEY);

let shared: ReturnType<typeof createGooglePhotos> | undefined;
const photosFor = (place: PlaceRef, width?: number) =>
  (shared ??= createGooglePhotos({ key: import.meta.env.VITE_GOOGLE_MAPS_KEY, fetch: (u, i) => fetch(u, i), storage: localStorage }))(place, width);

/** Google Maps photos for a place once they arrive; empty without a key, offline, or on failure. */
export function useGooglePhotos(place: PlaceRef | undefined, width?: number): GooglePhoto[] {
  const online = useOnline();
  const [photos, setPhotos] = useState<GooglePhoto[]>([]);
  useEffect(() => {
    setPhotos([]);
    if (!place || !online || !hasGooglePhotos) return;
    let live = true;
    void photosFor(place, width).then((p) => live && setPhotos(p));
    return () => {
      live = false;
    };
  }, [place?.id, online, width]);
  return photos;
}
