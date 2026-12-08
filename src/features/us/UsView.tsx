import type { Trip } from '../../trips/types';
import { leaderboard, passportPages, type Stamp } from '../stamps/passport';
import { StampMark } from '../stamps/StampMark';

type Props = { trip: Trip; me: { uid: string; name: string }; stamps: Stamp[] };

/** Everything the group shares: each person's passport of stamps, and what is coming next. */
export function UsView({ trip, me, stamps }: Props) {
  const pages = passportPages(trip, stamps, me.uid);
  const done = pages.filter((p) => p.stamp).length;
  const planned = pages.filter((p) => p.dayN).length;
  const board = leaderboard(stamps);
  return (
    <div class="us">
      <h1 class="page-title">我們</h1>

      <section class="passport">
        <header class="passport-cover">
          <div>
            <p class="passport-kicker">{trip.title}</p>
            <h2 class="passport-name">{me.name} 的護照</h2>
          </div>
          <p class="passport-count">
            <strong>{`${done} / ${planned}`}</strong>
            <span>個郵戳</span>
          </p>
        </header>
        <div class="passport-bar" aria-hidden="true">
          <span style={{ width: `${planned ? Math.min(100, (done / planned) * 100) : 0}%` }} />
        </div>
        <ul class="passport-grid">
          {pages.map(({ place, dayN, stamp }) => (
            <li key={place.id}>
              <a href={`#/place/${place.id}`} class={`passport-page${stamp ? ' is-stamped' : ''}`} aria-label={place.name}>
                <span class="passport-mark">
                  {stamp ? <StampMark trip={trip} place={place} at={stamp.at} size={84} /> : <span class="passport-empty">{dayN ? `D${dayN}` : ''}</span>}
                </span>
                <span class="passport-place">{place.name}</span>
              </a>
            </li>
          ))}
        </ul>
        {done === 0 && <p class="muted passport-hint">到了景點打開它的介紹頁，按「蓋章」就會出現在這裡。</p>}
      </section>

      {board.length > 0 && (
        <section class="section">
          <h2 class="section-title">大家蓋了幾個</h2>
          <ol class="board">
            {board.map((r) => (
              <li key={r.uid} class={`board-row${r.uid === me.uid ? ' is-me' : ''}`}>
                <span class="board-name">{r.name}</span>
                <span class="board-count">{r.count}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section class="section">
        <h2 class="section-title">接下來會有</h2>
        <ul class="soon-list">
          <li><strong>分帳</strong><span>記一筆只要幾秒，紐幣自動換成台幣，最後算出誰該給誰多少。</span></li>
          <li><strong>接龍日記</strong><span>每天一篇，一次一個人寫，只看得到上一句，晚上一起讀。</span></li>
        </ul>
      </section>
    </div>
  );
}
