import type { Place } from '../../trips/types';
import { layoutRouteDiagram } from './routeDiagram';

const W = 320;
const H = 180;

type Props = { stops: Place[]; caption?: string };

/** Schematic of the day's drive, drawn from coordinates alone so it works with no network. */
export function RouteDiagram({ stops, caption }: Props) {
  const nodes = layoutRouteDiagram(stops, W, H, 28);
  if (nodes.length === 0) return null;
  const path = nodes.map((n, i) => `${i ? 'L' : 'M'}${n.x.toFixed(1)} ${n.y.toFixed(1)}`).join(' ');
  const last = nodes.length - 1;
  return (
    <figure class="route-diagram">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`路線：${nodes.map((n) => n.label).join(' → ')}`}>
        <path d={path} fill="none" stroke="var(--color-navy)" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round" />
        {nodes.map((n, i) => {
          const end = i === 0 || i === last;
          const right = n.x < W * 0.6;
          const short = n.label.split(/[ （(]/)[0];
          return (
            <g key={`${n.placeId}-${i}`}>
              <circle cx={n.x} cy={n.y} r={end ? 7 : 5} fill={i === last ? 'var(--color-orange)' : end ? 'var(--color-navy)' : 'var(--bg-card)'} stroke="var(--color-navy)" stroke-width="2" />
              <text x={n.x + (right ? 10 : -10)} y={n.y + 4} text-anchor={right ? 'start' : 'end'} font-size="12" fill="var(--text-main)" paint-order="stroke" stroke="var(--bg-page)" stroke-width="3">
                {i === 0 ? '🚩 ' : ''}{short}
              </text>
            </g>
          );
        })}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
