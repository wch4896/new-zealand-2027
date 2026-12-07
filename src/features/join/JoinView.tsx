import { useState } from 'preact/hooks';
import { useOnline } from '../../lib/useOnline';
import { parseInviteCode, type Session } from '../../lib/session';
import { getTrip } from '../../trips/registry';
import type { MemberId } from '../../trips/types';
import { JoinError } from './joinTrip';
import './join.css';

type Props = {
  onJoined(session: Session): void;
  join(code: string, memberId: MemberId): Promise<Session>;
};

const MESSAGES: Record<JoinError['kind'], string> = {
  'bad-code': '邀請碼不正確',
  offline: '連不上網路，等有訊號再試一次',
  unknown: '出了點問題，再試一次',
};

export function JoinView({ onJoined, join }: Props) {
  const online = useOnline();
  const [input, setInput] = useState('');
  const [parsed, setParsed] = useState<{ tripId: string; code: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<MemberId | null>(null);

  const trip = parsed ? getTrip(parsed.tripId) : undefined;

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

  async function pick(memberId: MemberId) {
    if (!parsed || busy) return;
    setBusy(memberId);
    setError(null);
    try {
      onJoined(await join(parsed.code, memberId));
    } catch (e) {
      const kind = e instanceof JoinError ? e.kind : 'unknown';
      setError(MESSAGES[kind]);
      if (kind === 'bad-code') setParsed(null);
    } finally {
      setBusy(null);
    }
  }

  return (
    <main class="join">
      <div class="join-scene" aria-hidden="true">
        <svg viewBox="0 0 320 120" class="join-mountains">
          <path d="M0 120 L70 40 L110 80 L170 20 L230 90 L270 55 L320 120 Z" fill="var(--color-navy)" opacity="0.9" />
          <path d="M150 40 L170 20 L190 44 L178 38 L170 46 L160 36 Z" fill="#fff" />
          <rect x="0" y="112" width="320" height="8" fill="var(--color-navy)" />
        </svg>
        <div class="join-car">🚙</div>
      </div>
      <h1 class="join-title">{trip ? trip.title : '旅伴'}</h1>

      {!parsed || !trip ? (
        <form class="join-form" onSubmit={next}>
          <label for="invite">邀請碼</label>
          <input
            id="invite"
            autoComplete="off"
            autoCapitalize="characters"
            placeholder="NZ27-XXXX"
            value={input}
            onInput={(e) => setInput((e.target as HTMLInputElement).value)}
          />
          {!online && <p class="join-note">第一次加入需要網路</p>}
          {error && <p class="join-error" role="alert">{error}</p>}
          <button type="submit" disabled={!online}>下一步</button>
        </form>
      ) : (
        <section class="join-members">
          <p>你是誰？</p>
          {error && <p class="join-error" role="alert">{error}</p>}
          <div class="join-grid">
            {trip.members.map((m) => (
              <button
                key={m.id}
                type="button"
                class="join-member"
                style={{ '--member': m.color }}
                disabled={busy !== null}
                onClick={() => pick(m.id)}
              >
                <span class="join-emoji">{m.emoji}</span>
                {m.name}
                {busy === m.id && '…'}
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
