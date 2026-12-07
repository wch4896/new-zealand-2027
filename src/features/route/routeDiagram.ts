import type { Place, PlaceId } from '../../trips/types';

export type DiagramNode = { placeId: PlaceId; label: string; x: number; y: number };

/**
 * Projects stops onto a canvas with one uniform scale (longitude shrunk by cos(lat))
 * so the route keeps its real shape; the result is centred inside the padding.
 */
export function layoutRouteDiagram(stops: Place[], width: number, height: number, padding: number): DiagramNode[] {
  if (stops.length === 0) return [];
  const midLat = stops.reduce((s, p) => s + p.lat, 0) / stops.length;
  const k = Math.cos((midLat * Math.PI) / 180);
  const xs = stops.map((p) => p.lng * k);
  const ys = stops.map((p) => -p.lat); // further south → larger y
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const innerW = width - 2 * padding;
  const innerH = height - 2 * padding;
  const scale = Math.min(spanX > 0 ? innerW / spanX : Infinity, spanY > 0 ? innerH / spanY : Infinity);
  const s = Number.isFinite(scale) ? scale : 0;
  const offX = padding + (innerW - spanX * s) / 2;
  const offY = padding + (innerH - spanY * s) / 2;
  return stops.map((p, i) => ({ placeId: p.id, label: p.name, x: offX + (xs[i] - minX) * s, y: offY + (ys[i] - minY) * s }));
}
