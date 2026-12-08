import { createGooglePhotos } from '../../src/lib/googlePlaces';

const place = { id: 'food-fergburger', mapsQuery: 'Fergburger Queenstown', lat: -45.0312, lng: 168.6588 };
const photos = [
  { name: 'places/ChIJ1/photos/AAA', authorAttributions: [{ displayName: 'Kim', uri: 'https://maps.google.com/kim' }] },
  { name: 'places/ChIJ1/photos/BBB', authorAttributions: [] },
];
const memStorage = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const ok = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));

test('without an API key it asks nothing and returns no photos', async () => {
  const fetch = vi.fn();
  expect(await createGooglePhotos({ key: undefined, fetch, storage: memStorage() })(place)).toEqual([]);
  expect(fetch).not.toHaveBeenCalled();
});

test('first look-up searches by name near the place, remembers the place id, and credits the photographer', async () => {
  const storage = memStorage();
  const fetch = vi.fn(() => ok({ places: [{ id: 'ChIJ1', photos }] }));
  const out = await createGooglePhotos({ key: 'K', fetch, storage })(place);
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe('https://places.googleapis.com/v1/places:searchText');
  expect(JSON.parse(init.body as string)).toMatchObject({ textQuery: 'Fergburger Queenstown', locationBias: { circle: { center: { latitude: -45.0312, longitude: 168.6588 } } } });
  expect(storage.getItem('gplace.food-fergburger')).toBe('ChIJ1');
  expect(out[0]).toEqual({ url: 'https://places.googleapis.com/v1/places/ChIJ1/photos/AAA/media?maxWidthPx=900&key=K', author: 'Kim', authorUrl: 'https://maps.google.com/kim' });
  expect(out).toHaveLength(2);
});

test('later look-ups go straight to the remembered place', async () => {
  const storage = memStorage();
  storage.setItem('gplace.food-fergburger', 'ChIJ1');
  const fetch = vi.fn(() => ok({ photos }));
  await createGooglePhotos({ key: 'K', fetch, storage })(place);
  expect((fetch.mock.calls[0] as unknown as [string])[0]).toBe('https://places.googleapis.com/v1/places/ChIJ1');
});

test('a failed request gives no photos instead of an error', async () => {
  const fetch = vi.fn(() => Promise.resolve(new Response('denied', { status: 403 })));
  expect(await createGooglePhotos({ key: 'K', fetch, storage: memStorage() })(place)).toEqual([]);
});
