import { createFx } from '../../src/features/split/fx';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const reply = { result: 'success', time_last_update_unix: 1790000000, rates: { NZD: 1, TWD: 19.5, SGD: 0.8, USD: 0.6 } };
const ok = () => Promise.resolve(new Response(JSON.stringify(reply)));
const DAY = 24 * 3600 * 1000;

test('fetches today’s rates once and keeps only the currencies the trip uses', async () => {
  const fetch = vi.fn(ok);
  const fx = createFx({ fetch, storage: mem(), now: () => 1_000_000, currencies: ['NZD', 'TWD', 'SGD'] });
  const r = await fx();
  expect(r?.rates).toEqual({ NZD: 1, TWD: 19.5, SGD: 0.8 });
  expect(r?.updatedAt).toEqual(new Date(1790000000 * 1000));
  await fx();
  expect(fetch).toHaveBeenCalledTimes(1);
});

test('a day later it asks again; if that fails (offline) it falls back to the last rates', async () => {
  const storage = mem();
  let t = 0;
  await createFx({ fetch: ok, storage, now: () => t, currencies: ['NZD', 'TWD'] })();
  t = DAY + 1;
  const failing = vi.fn(() => Promise.reject(new TypeError('offline')));
  const r = await createFx({ fetch: failing, storage, now: () => t, currencies: ['NZD', 'TWD'] })();
  expect(failing).toHaveBeenCalled();
  expect(r?.rates.TWD).toBe(19.5);
});

test('no rates ever fetched and offline: none', async () => {
  const r = await createFx({ fetch: () => Promise.reject(new TypeError('offline')), storage: mem(), now: () => 0, currencies: ['NZD'] })();
  expect(r).toBeNull();
});
