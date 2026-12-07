import { parseHash, toHash } from '../../src/router';

test('parses an itinerary day', () => {
  expect(parseHash('#/itinerary/d3')).toEqual({ tab: 'itinerary', dayId: 'd3' });
});

test('unknown or empty hashes fall back to today', () => {
  expect(parseHash('#/garbage')).toEqual({ tab: 'today' });
  expect(parseHash('')).toEqual({ tab: 'today' });
  expect(parseHash('#/place/')).toEqual({ tab: 'today' });
});

test.each(['#/today', '#/itinerary', '#/itinerary/d3', '#/us', '#/info', '#/place/franz-josef'])(
  'round-trips %s',
  (h) => {
    expect(toHash(parseHash(h))).toBe(h);
  },
);
