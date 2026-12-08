import type { Route } from '../router';
import './shell.css';

const TABS = [
  { tab: 'today', label: '今天', icon: '☀️' },
  { tab: 'itinerary', label: '行程', icon: '🗺️' },
  { tab: 'us', label: '我們', icon: '🥝' },
  { tab: 'info', label: '資訊', icon: 'ℹ️' },
] as const;

export function BottomNav({ route }: { route: Route }) {
  const current = route.tab === 'place' ? 'itinerary' : route.tab;
  return (
    <nav class="bottom-nav" aria-label="主要分頁">
      {TABS.map((t) => (
        <a key={t.tab} href={`#/${t.tab}`} aria-current={current === t.tab ? 'page' : undefined}>
          <span aria-hidden="true">{t.icon}</span>
          {t.label}
        </a>
      ))}
    </nav>
  );
}
