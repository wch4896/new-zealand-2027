import type { Currency } from '../../trips/types';

export type Category = 'fuel' | 'grocery' | 'stay' | 'food' | 'activity' | 'other';

export type Expense = {
  id: string;
  title: string;
  category: Category;
  amount: number;
  currency: Currency;
  /** Fixed when the expense was recorded, so later rate changes do not move old entries. */
  rateToTWD: number;
  /** Whole New Taiwan dollars; every settlement is done in TWD. */
  amountTWD: number;
  payerMemberId: string;
  splitMemberIds: string[];
  deleted?: boolean;
};

/** How many TWD one unit of `currency` buys, from a table of rates against any base. */
export function rateToTWD(currency: Currency, rates: Partial<Record<Currency, number>>): number {
  const twd = rates.TWD;
  const c = rates[currency];
  if (!twd || !c) throw new Error(`no rate for ${currency}`);
  return twd / c;
}

export const toTWD = (amount: number, rate: number) => Math.round(amount * rate);

/** An even split in whole dollars; the leftover dollars go to the first people listed. */
export function shares(amountTWD: number, memberIds: string[]): Record<string, number> {
  const n = memberIds.length;
  const base = Math.floor(amountTWD / n);
  let left = amountTWD - base * n;
  const out: Record<string, number> = {};
  for (const id of memberIds) {
    out[id] = base + (left > 0 ? 1 : 0);
    left--;
  }
  return out;
}

/** Each person's net position in TWD: paid minus their shares. Positive means they get money back. */
export function balances(expenses: Expense[], memberIds: string[]): Record<string, number> {
  const net: Record<string, number> = Object.fromEntries(memberIds.map((id) => [id, 0]));
  for (const e of expenses) {
    if (e.deleted || !e.splitMemberIds.length) continue;
    net[e.payerMemberId] = (net[e.payerMemberId] ?? 0) + e.amountTWD;
    for (const [id, share] of Object.entries(shares(e.amountTWD, e.splitMemberIds))) net[id] = (net[id] ?? 0) - share;
  }
  return net;
}

export type Transfer = { from: string; to: string; amount: number };

/** Who pays whom: the largest debt goes to the largest creditor first, which keeps transfers few. */
export function settleUp(net: Record<string, number>): Transfer[] {
  const owe = Object.entries(net).filter(([, v]) => v < 0).map(([id, v]) => ({ id, v: -v }));
  const get = Object.entries(net).filter(([, v]) => v > 0).map(([id, v]) => ({ id, v }));
  const out: Transfer[] = [];
  const byLargest = (a: { v: number }, b: { v: number }) => b.v - a.v;
  owe.sort(byLargest);
  get.sort(byLargest);
  let i = 0;
  let j = 0;
  while (i < owe.length && j < get.length) {
    const amount = Math.min(owe[i].v, get[j].v);
    out.push({ from: owe[i].id, to: get[j].id, amount });
    owe[i].v -= amount;
    get[j].v -= amount;
    if (owe[i].v === 0) i++;
    if (get[j].v === 0) j++;
  }
  return out;
}
