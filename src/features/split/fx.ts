import { useEffect, useState } from 'preact/hooks';
import type { Currency } from '../../trips/types';

export type Rates = { rates: Partial<Record<Currency, number>>; updatedAt: Date };
type Deps = {
  fetch: (url: string) => Promise<Response>;
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  now: () => number;
  currencies: Currency[];
};

const URL = 'https://open.er-api.com/v6/latest/NZD';
const KEY = 'tripmate.fx';
const MAX_AGE = 24 * 3600 * 1000;

/** Exchange rates from a free, key-less API, refreshed once a day; offline, the last ones fetched. */
export function createFx({ fetch, storage, now, currencies }: Deps) {
  return async function latest(): Promise<Rates | null> {
    const raw = storage.getItem(KEY);
    const cached = raw ? (JSON.parse(raw) as { fetchedAt: number; updatedAt: number; rates: Rates['rates'] }) : null;
    const asRates = (c: NonNullable<typeof cached>): Rates => ({ rates: c.rates, updatedAt: new Date(c.updatedAt) });
    if (cached && now() - cached.fetchedAt < MAX_AGE) return asRates(cached);
    try {
      const res = await fetch(URL);
      const body = await res.json();
      if (body.result !== 'success') throw new Error('rates unavailable');
      const rates = Object.fromEntries(currencies.filter((c) => body.rates[c]).map((c) => [c, body.rates[c]]));
      const next = { fetchedAt: now(), updatedAt: body.time_last_update_unix * 1000, rates };
      storage.setItem(KEY, JSON.stringify(next));
      return asRates(next);
    } catch (err) {
      console.warn('exchange rates unavailable', err);
      return cached ? asRates(cached) : null;
    }
  };
}

let shared: ReturnType<typeof createFx> | undefined;

/** Today's rates for the trip's currencies; null until any have ever been fetched. */
export function useRates(currencies: Currency[], online: boolean): Rates | null {
  const [rates, setRates] = useState<Rates | null>(null);
  useEffect(() => {
    shared ??= createFx({ fetch: (u) => fetch(u), storage: localStorage, now: Date.now, currencies });
    let live = true;
    void shared().then((r) => live && setRates(r));
    return () => {
      live = false;
    };
  }, [online]);
  return rates;
}
