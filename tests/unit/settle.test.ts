import { balances, rateToTWD, settleUp, shares, toTWD, type Expense } from '../../src/features/split/settle';

const ids = ['paul', 'misky', 'mason', 'mickey', 'charlie'];
const exp = (amountTWD: number, payer: string, split = ids, deleted = false): Expense => ({
  id: `e${amountTWD}${payer}`, title: 'x', category: 'food', amount: amountTWD, currency: 'TWD', rateToTWD: 1, amountTWD,
  payerMemberId: payer, splitMemberIds: split, deleted,
});

describe('exchange rates', () => {
  const rates = { NZD: 1, TWD: 19.5, SGD: 0.8 };
  test('a rate to TWD from a table based on any currency', () => {
    expect(rateToTWD('NZD', rates)).toBe(19.5);
    expect(rateToTWD('SGD', rates)).toBeCloseTo(24.375);
    expect(rateToTWD('TWD', rates)).toBe(1);
  });
  test('amounts in TWD are whole dollars', () => expect(toTWD(12.5, 19.5)).toBe(244));
});

test('shares split a whole-dollar amount evenly, the remainder going to the first people', () => {
  expect(shares(100, ['a', 'b', 'c'])).toEqual({ a: 34, b: 33, c: 33 });
  expect(Object.values(shares(1001, ids)).reduce((s, v) => s + v, 0)).toBe(1001);
});

test('net balance: what you paid minus your share; deleted expenses do not count', () => {
  const b = balances([exp(1000, 'paul'), exp(500, 'misky', ['misky', 'paul']), exp(9999, 'mason', ids, true)], ids);
  expect(b).toEqual({ paul: 1000 - 200 - 250, misky: 500 - 200 - 250, mason: -200, mickey: -200, charlie: -200 });
  expect(Object.values(b).reduce((s, v) => s + v, 0)).toBe(0);
});

test('settle up with as few transfers as possible, largest first', () => {
  expect(settleUp({ paul: 550, misky: 50, mason: -200, mickey: -200, charlie: -200 })).toEqual([
    { from: 'mason', to: 'paul', amount: 200 },
    { from: 'mickey', to: 'paul', amount: 200 },
    { from: 'charlie', to: 'paul', amount: 150 },
    { from: 'charlie', to: 'misky', amount: 50 },
  ]);
  expect(settleUp({ a: 0, b: 0 })).toEqual([]);
});
