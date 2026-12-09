import { useState } from 'preact/hooks';
import { Icon } from '../../components/Icon';
import type { Currency, Trip } from '../../trips/types';
import { CATEGORIES, categoryOf, twd } from './categories';
import type { Rates } from './fx';
import { type Category, type Expense, rateToTWD, toTWD } from './settle';

export type ExpenseDraft = Omit<Expense, 'id' | 'deleted'>;

type Props = {
  trip: Trip;
  /** The member id of whoever is using the app; they pay by default. */
  me: string;
  rates: Rates | null;
  initial?: ExpenseDraft;
  onSave(draft: ExpenseDraft): void;
  onCancel(): void;
  onDelete?(): void;
};

/** Record an expense in a few taps: amount, category, done. Payer and split default to me and everyone. */
export function ExpenseForm({ trip, me, rates, initial, onSave, onCancel, onDelete }: Props) {
  const everyone = trip.members.map((m) => m.id);
  const [amountText, setAmountText] = useState(initial ? String(initial.amount) : '');
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? trip.currencies[0]);
  const [category, setCategory] = useState<Category>(initial?.category ?? 'other');
  const [title, setTitle] = useState(initial && initial.title !== categoryOf(initial.category).label ? initial.title : '');
  const [payer, setPayer] = useState(initial?.payerMemberId ?? me);
  const [split, setSplit] = useState<string[]>(initial?.splitMemberIds ?? everyone);

  const amount = Number(amountText.replace(/,/g, ''));
  const validAmount = amountText.trim() !== '' && Number.isFinite(amount) && amount > 0;
  // An edit keeps the rate it was recorded with unless the currency changes.
  const keepRate = initial && initial.currency === currency ? initial.rateToTWD : undefined;
  const liveRate = rates?.rates[currency] ? rateToTWD(currency, rates.rates) : undefined;
  const rate = currency === 'TWD' ? 1 : keepRate ?? liveRate;
  const amountTWD = validAmount && rate ? toTWD(amount, rate) : 0;
  const canSave = validAmount && rate !== undefined && split.length > 0 && amountTWD > 0;

  function save(e: Event) {
    e.preventDefault();
    if (!canSave || rate === undefined) return;
    onSave({
      title: title.trim().slice(0, 40) || categoryOf(category).label,
      category,
      amount,
      currency,
      rateToTWD: rate,
      amountTWD,
      payerMemberId: payer,
      splitMemberIds: everyone.filter((id) => split.includes(id)),
    });
  }

  const toggle = (id: string) => setSplit((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const updated = rates?.updatedAt.toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric' });

  let rateLine: string;
  if (rate === undefined) rateLine = '還沒有匯率，連上網路後才能用外幣記帳；台幣可以直接記。';
  else if (currency === 'TWD') rateLine = amountTWD ? twd(amountTWD) : '';
  else {
    const when = keepRate ? '（記帳當時）' : updated ? `（${updated} 更新）` : '';
    rateLine = `${amountTWD ? `≈ ${twd(amountTWD)}　` : ''}匯率 ${rate.toFixed(2)}${when}`;
  }

  return (
    <form class="expense-form" onSubmit={save}>
      <div class="amount-row">
        <input
          class="amount-input"
          aria-label="金額"
          inputMode="decimal"
          placeholder="0"
          value={amountText}
          onInput={(e) => setAmountText((e.target as HTMLInputElement).value)}
          autoFocus={!initial}
        />
        <div class="segmented" role="group" aria-label="幣別">
          {trip.currencies.map((c) => (
            <button key={c} type="button" aria-pressed={currency === c} onClick={() => setCurrency(c)}>{c}</button>
          ))}
        </div>
      </div>
      <p class="amount-twd">{rateLine}</p>

      <div class="cat-grid">
        {CATEGORIES.map((c) => (
          <button key={c.id} type="button" class="cat" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
            <Icon name={c.icon} size={20} />
            <span>{c.label}</span>
          </button>
        ))}
      </div>

      <label class="field">
        <span class="field-label">項目</span>
        <input
          aria-label="項目"
          maxLength={40}
          placeholder={`不填就是「${categoryOf(category).label}」`}
          value={title}
          onInput={(e) => setTitle((e.target as HTMLInputElement).value)}
        />
      </label>

      <fieldset class="people">
        <legend>誰付的</legend>
        <div class="chips">
          {trip.members.map((m) => (
            <label key={m.id} class="chip-toggle">
              <input type="radio" name="payer" checked={payer === m.id} onChange={() => setPayer(m.id)} />
              <span>{m.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset class="people">
        <legend>
          分給誰 <span class="muted">{split.length === everyone.length ? '全部平分' : `${split.length} 人平分`}</span>
        </legend>
        <div class="chips">
          {trip.members.map((m) => (
            <label key={m.id} class="chip-toggle">
              <input type="checkbox" checked={split.includes(m.id)} onChange={() => toggle(m.id)} />
              <span>{m.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div class="form-actions">
        <button type="submit" class="btn btn-primary btn-grow" disabled={!canSave}>記下來</button>
        <button type="button" class="btn btn-secondary" onClick={onCancel}>取消</button>
      </div>
      {onDelete && <button type="button" class="text-btn delete-btn" onClick={onDelete}>刪除這筆</button>}
    </form>
  );
}
