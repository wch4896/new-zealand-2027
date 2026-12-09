import { Icon } from '../../components/Icon';
import type { Trip } from '../../trips/types';
import { diaryState } from '../diary/diary';
import { leaderboard, passportPages, type Stamp } from '../stamps/passport';
import { StampMark } from '../stamps/StampMark';

type Props = { trip: Trip; me: { uid: string; name: string }; stamps: Stamp[]; now?: Date };

/** Everything the group shares: each person's passport of stamps, and what is coming next. */
export function UsView({ trip, me, stamps, now = new Date() }: Props) {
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

      <DiarySection trip={trip} now={now} />
    </div>
  );
}

function md(date: string) {
  const [, m, d] = date.split('-').map(Number);
  return `${m}/${d}`;
}

/** Today's relay diary to write in, and the days already sealed to read. */
function DiarySection({ trip, now }: { trip: Trip; now: Date }) {
  const states = trip.days.map((day, i) => ({ day, n: i + 1, ...diaryState(trip, day, now) }));
  const open = states.find((s) => s.phase === 'open');
  const sealed = states.filter((s) => s.phase === 'sealed');
  const started = open || sealed.length > 0;
  return (
    <section class="section">
      <h2 class="section-title">接龍日記</h2>
      {open ? (
        <a class="diary-card" href={`#/diary/${open.day.id}`} aria-label={`今天的接龍日記，${open.closeTime} 封筆`}>
          <span class="diary-card-icon"><Icon name="pen" size={22} /></span>
          <span class="diary-card-body">
            <strong>今天的接龍日記</strong>
            <span>一次一個人寫，只看得到上一句。{open.closeTime} 封筆後一起讀。</span>
          </span>
        </a>
      ) : (
        !started && (
          <>
            <p class="muted diary-intro">出發當天開始，每天一篇，大家輪流接著寫。</p>
            <a class="diary-card" href="#/diary/practice" aria-label="試寫日記，出發前先練習">
              <span class="diary-card-icon"><Icon name="pen" size={22} /></span>
              <span class="diary-card-body">
                <strong>試寫日記</strong>
                <span>出發前先試試看怎麼接龍，這篇隨時可以讀。</span>
              </span>
            </a>
          </>
        )
      )}
      {sealed.length > 0 && (
        <ul class="diary-days">
          {sealed.map((s) => (
            <li key={s.day.id}>
              <a href={`#/diary/${s.day.id}`} class="diary-day">
                <span class="diary-day-n">D{s.n}</span>
                <span class="diary-day-title">{s.day.title}</span>
                <span class="muted">{md(s.day.date)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
