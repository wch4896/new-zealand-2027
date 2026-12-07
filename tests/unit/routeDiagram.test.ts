import { layoutRouteDiagram } from '../../src/features/route/routeDiagram';
import type { Place } from '../../src/trips/types';

const place = (id: string, lat: number, lng: number) => ({ id, name: id, nameEn: id, lat, lng }) as Place;
const stops = [place('chc-airport', -43.4895, 172.5323), place('arthurs-pass', -42.9431, 171.5647), place('hokitika', -42.7167, 170.9667)];

test('nodes stay inside the padding and keep their geography', () => {
  const nodes = layoutRouteDiagram(stops, 300, 200, 20);
  for (const n of nodes) {
    expect(n.x).toBeGreaterThanOrEqual(20);
    expect(n.x).toBeLessThanOrEqual(280);
    expect(n.y).toBeGreaterThanOrEqual(20);
    expect(n.y).toBeLessThanOrEqual(180);
  }
  const by = Object.fromEntries(nodes.map((n) => [n.placeId, n]));
  expect(Math.min(...nodes.map((n) => n.x))).toBe(by.hokitika.x);
  expect(Math.max(...nodes.map((n) => n.y))).toBe(by['chc-airport'].y);
});

test('a single stop is centred', () => {
  expect(layoutRouteDiagram([stops[0]], 300, 200, 20)[0]).toMatchObject({ x: 150, y: 100 });
});

test('no stops, no nodes', () => {
  expect(layoutRouteDiagram([], 300, 200, 20)).toEqual([]);
});
