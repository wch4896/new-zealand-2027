import { useState } from 'preact/hooks';
import { Icon } from '../../components/Icon';
import type { Day, Trip } from '../../trips/types';
import { type DiaryPhase, diaryState, lastSentence, MAX_CHARS, type Pen, penState, segmentProblem } from './diary';

export type Segment = { id: string; text: string; authorUid: string; createdAt: Date };

type Props = {
  trip: Trip;
  /** The trip day this diary belongs to; leave out for the practice diary, which is always open and readable. */
  day?: Day;
  me: { uid: string; name: string };
  now: Date;
  pen: Pen;
  segments: Segment[];
  /** True while this device writes without a connection; the pen cannot be checked then. */
  offlineWriting?: boolean;
  onTake(): void;
  onRelease(): void;
  onAdd(text: string): void;
};

function md(date: string) {
  const [, m, d] = date.split('-').map(Number);
  return `${m}/${d}`;
}

/** One day's relay diary: take the pen, see only the last sentence, add yours; read it all after it is sealed. */
export function DiaryView({ trip, day, me, now, pen, segments, offlineWriting, onTake, onRelease, onAdd }: Props) {
  const [text, setText] = useState('');
  const [peek, setPeek] = useState(false);
  const practice = !day;
  const { phase, closeTime } = day ? diaryState(trip, day, now) : { phase: (peek ? 'sealed' : 'open') as DiaryPhase, closeTime: '' };
  const ordered = [...segments].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const dayN = day ? trip.days.indexOf(day) + 1 : 0;
  const pens = penState(pen, me.uid, now);

  const header = (
    <header class="diary-head">
      <p class="diary-kicker">{day ? `D${dayN}・${md(day.date)}` : '練習用，出發前隨便寫'}</p>
      <h1 class="diary-title">{day ? day.title : '試寫日記'}</h1>
    </header>
  );

  if (phase === 'upcoming') {
    return (
      <div class="diary">
        {header}
        <p class="diary-note">這一天的日記在 {md(day!.date)} 當天開放，{closeTime} 封筆。</p>
      </div>
    );
  }

  if (phase === 'sealed') {
    return (
      <div class="diary">
        {header}
        {ordered.length ? (
          <article class="diary-story">
            {ordered.map((s) => <p key={s.id}>{s.text}</p>)}
          </article>
        ) : (
          <p class="diary-note">這一天沒有人寫日記。</p>
        )}
        <p class="muted diary-foot">{ordered.length} 段，大家輪流接成的。</p>
        {practice && (
          <button type="button" class="btn btn-secondary diary-back" onClick={() => setPeek(false)}>回去接著寫</button>
        )}
      </div>
    );
  }

  const writing = pens === 'mine' || offlineWriting;
  if (!writing) {
    return (
      <div class="diary">
        {header}
        <section class="diary-waiting">
          <p class="diary-count">{ordered.length ? `今天已經接了 ${ordered.length} 段` : '今天還沒有人寫'}</p>
          <p class="muted">
            {practice ? '一次一個人寫，只看得到上一句。正式的日記要封筆後才能讀，這篇隨時可以讀。' : `一次一個人寫，只看得到上一句。${closeTime} 封筆後大家一起讀。`}
          </p>
          {pens === 'taken' ? (
            <p class="pen-busy" role="status">有人正在寫…</p>
          ) : (
            <button type="button" class="btn btn-primary diary-take" onClick={onTake}>
              <Icon name="pen" size={18} />拿筆接下一句
            </button>
          )}
          {practice && (
            <button type="button" class="btn btn-secondary diary-take" onClick={() => setPeek(true)}>讀整篇</button>
          )}
        </section>
      </div>
    );
  }

  const previous = ordered.length ? lastSentence(ordered[ordered.length - 1].text) : '';
  const problem = segmentProblem(text);
  const count = [...text.trim()].length;
  return (
    <div class="diary">
      {header}
      <section class="diary-write">
        {previous ? (
          <blockquote class="diary-prev">
            <span class="muted">上一句</span>
            <p>{previous}</p>
          </blockquote>
        ) : (
          <p class="diary-first">今天的第一句由你開始</p>
        )}
        <label class="diary-box">
          <span class="visually-hidden">你的這一段</span>
          <textarea
            aria-label="你的這一段"
            rows={5}
            maxLength={MAX_CHARS + 20}
            placeholder="接著寫下去…"
            value={text}
            onInput={(e) => setText((e.target as HTMLTextAreaElement).value)}
            autoFocus
          />
        </label>
        <p class={`diary-counter${problem && count > 0 ? ' is-off' : ''}`}>{problem && count > 0 ? problem : `${count} / ${MAX_CHARS}`}</p>
        {offlineWriting && <p class="diary-offline">離線中，你的這段會在連線後接到日記裡。</p>}
        <div class="form-actions">
          <button
            type="button"
            class="btn btn-primary btn-grow"
            disabled={problem !== null}
            onClick={() => {
              onAdd(text.trim());
              setText('');
            }}
          >
            接上去
          </button>
          <button type="button" class="btn btn-secondary" onClick={onRelease}>放下筆</button>
        </div>
      </section>
    </div>
  );
}
