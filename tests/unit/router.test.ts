import { parseHash, toHash } from '../../src/router';

test('parses an itinerary day', () => {
  expect(parseHash('#/itinerary/d3')).toEqual({ tab: 'itinerary', dayId: 'd3' });
});

test('unknown or empty hashes fall back to today', () => {
  expect(parseHash('#/garbage')).toEqual({ tab: 'today' });
  expect(parseHash('')).toEqual({ tab: 'today' });
  expect(parseHash('#/place/')).toEqual({ tab: 'today' });
});

test.each(['#/today', '#/itinerary', '#/itinerary/d3', '#/us', '#/split', '#/diary/d3', '#/diary/practice', '#/info', '#/place/franz-josef'])(
  'round-trips %s',
  (h) => {
    expect(toHash(parseHash(h))).toBe(h);
  },
);

test('explore tab with an optional kind', () => {
  expect(parseHash('#/explore')).toEqual({ tab: 'explore', kind: 'spot' });
  expect(parseHash('#/explore/food')).toEqual({ tab: 'explore', kind: 'food' });
  expect(parseHash('#/explore/stay')).toEqual({ tab: 'explore', kind: 'stay' });
  expect(parseHash('#/explore/bogus')).toEqual({ tab: 'today' });
  expect(toHash({ tab: 'explore', kind: 'food' })).toBe('#/explore/food');
});

test('a diary needs a day', () => {
  expect(parseHash('#/diary/d2')).toEqual({ tab: 'diary', dayId: 'd2' });
  expect(parseHash('#/diary')).toEqual({ tab: 'today' });
  expect(parseHash('#/diary/x')).toEqual({ tab: 'today' });
});
