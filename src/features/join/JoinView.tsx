import { useState } from 'preact/hooks';
import { useOnline } from '../../lib/useOnline';
import { parseInviteCode, type Session } from '../../lib/session';
import { tripEntry } from '../../trips/registry';
import { JoinError } from './joinTrip';
import './join.css';

type Props = {
  onJoined(session: Session): void;
  join(code: string, name: string): Promise<Session>;
  /** Present when the device already has another trip to go back to. */
  onCancel?(): void;
};

const MESSAGES: Record<JoinError['kind'], string> = {
  'bad-code': '邀請碼不正確',
  'bad-name': '請輸入你的名字',
  offline: '連不上網路，等有訊號再試一次',
  unknown: '出了點問題，再試一次',
};

const LAST_NAME = 'tripmate.lastName';

export function JoinView({ onJoined, join, onCancel }: Props) {
  const online = useOnline();
  const [input, setInput] = useState('');
  const [parsed, setParsed] = useState<{ tripId: string; code: string } | null>(null);
  const [name, setName] = useState(() => localStorage.getItem(LAST_NAME) ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const entry = parsed ? tripEntry(parsed.tripId) : undefined;

  function next(e: Event) {
    e.preventDefault();
    const p = parseInviteCode(input);
    if (!p) {
      setError(MESSAGES['bad-code']);
      return;
    }
    setError(null);
    setParsed(p);
  }

  async function submit(e: Event) {
    e.preventDefault();
    if (!parsed || busy) return;
    if (!name.trim()) {
      setError(MESSAGES['bad-name']);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await join(parsed.code, name);
      localStorage.setItem(LAST_NAME, session.name);
      onJoined(session);
    } catch (err) {
      const kind = err instanceof JoinError ? err.kind : 'unknown';
      setError(MESSAGES[kind]);
      if (kind === 'bad-code') setParsed(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="join">
      <section class="join-hero">
        <div class="join-scene" aria-hidden="true">
          <svg viewBox="0 0 320 90" class="join-mountains" preserveAspectRatio="none">
            <path d="M0 90 L50 38 L86 66 L150 10 L205 60 L245 30 L290 62 L320 44 L320 90 Z" fill="currentColor" />
            <path d="M136 22 L150 10 L165 24 L157 21 L150 28 L143 20 Z" fill="#fff" opacity=".75" />
          </svg>
          <div class="join-road"><div class="join-road-line" /></div>
        </div>
        <p class="join-kicker">{entry ? `${entry.emoji} ${entry.startDate.slice(0, 4)}` : 'Kia ora'}</p>
        <h1 class="join-title">{entry ? entry.title : '加入你們的旅程'}</h1>
        <p class="join-lede">{entry ? '最後一步，告訴大家你是誰。' : '輸入朋友給你的邀請碼，行程、地圖和大家的進度就會出現在這裡。'}</p>
      </section>

      <section class="join-sheet">
        {!parsed ? (
          <form class="join-form" onSubmit={next}>
            <label class="field">
              <span class="field-label">邀請碼</span>
              <input
                id="invite"
                autoComplete="off"
                autoCapitalize="characters"
                spellcheck={false}
                placeholder="例如 NZ27PP"
                value={input}
                onInput={(e) => setInput((e.target as HTMLInputElement).value)}
              />
            </label>
            {!online && <p class="join-note">第一次加入需要網路</p>}
            {error && <p class="join-error" role="alert">{error}</p>}
            <button type="submit" class="btn-primary" disabled={!online}>下一步</button>
            {onCancel && (
              <button type="button" class="btn-text" onClick={onCancel}>返回</button>
            )}
          </form>
        ) : (
          <form class="join-form" onSubmit={submit}>
            <label class="field">
              <span class="field-label">你的名字</span>
              <input
                autoComplete="nickname"
                maxLength={20}
                placeholder="朋友怎麼叫你"
                value={name}
                onInput={(e) => setName((e.target as HTMLInputElement).value)}
                autoFocus
              />
            </label>
            {error && <p class="join-error" role="alert">{error}</p>}
            <button type="submit" class="btn-primary" disabled={busy}>{busy ? '加入中…' : '加入旅程'}</button>
            <button type="button" class="btn-text" onClick={() => setParsed(null)}>換一個邀請碼</button>
          </form>
        )}
      </section>
    </main>
  );
}
