import { useEffect, useRef, useState } from 'preact/hooks';
import { useOnline } from '../../lib/useOnline';
import type { Place } from '../../trips/types';
import { RouteDiagram } from './RouteDiagram';

type Props = { stops: Place[]; caption?: string };

/** Interactive map while online (Leaflet, loaded on demand); the offline diagram otherwise. */
export function RouteMap({ stops, caption }: Props) {
  const online = useOnline();
  const el = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const key = stops.map((p) => p.id).join('|');

  useEffect(() => {
    if (!online || failed || !el.current || stops.length === 0) return;
    let map: import('leaflet').Map | undefined;
    let cancelled = false;
    Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')])
      .then(([L]) => {
        if (cancelled || !el.current) return;
        map = L.map(el.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false });
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
          maxZoom: 18,
          attribution: '© OpenStreetMap contributors © CARTO',
        }).addTo(map);
        const pts = stops.map((p) => L.latLng(p.lat, p.lng));
        L.polyline(pts, { color: '#002b49', weight: 4, opacity: 0.8, dashArray: '8 6' }).addTo(map);
        stops.forEach((p, i) =>
          L.circleMarker(pts[i], { radius: 7, color: '#002b49', weight: 2, fillColor: i === stops.length - 1 ? '#ff9000' : '#fff', fillOpacity: 1 })
            .bindTooltip(p.name)
            .addTo(map!),
        );
        if (pts.length === 1) map.setView(pts[0], 12);
        else map.fitBounds(L.latLngBounds(pts), { padding: [24, 24] });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [online, failed, key]);

  if (!online || failed) {
    return (
      <div class="route-map-offline">
        <RouteDiagram stops={stops} caption={caption} />
        {!online && <p class="muted">離線中，顯示路線示意圖</p>}
      </div>
    );
  }
  return (
    <figure class="route-map">
      <div ref={el} class="route-map-canvas" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
