import { useState } from 'preact/hooks';
import { Icon } from '../../components/Icon';
import { Sheet } from '../../components/Sheet';
import type { Trip } from '../../trips/types';
import { categoryOf, twd } from './categories';
import { type ExpenseDraft, ExpenseForm } from './ExpenseForm';
import type { Rates } from './fx';
import { balances, settleUp } from './settle';
import type { ExpenseRecord } from './useExpenses';

type Props = {
  trip: Trip;
  /** My member id. */
  me: string;
  expenses: ExpenseRecord[];
  rates: Rates | null;
  onSave(draft: ExpenseDraft, id?: string): void;
  onDelete(id: string): void;
  onRestore(id: string): void;
};

function dayLabel(d: Date, timeZone: string) {
  return new Intl.DateTimeFormat('zh-TW', { timeZone, month: 'numeric', day: 'numeric', weekday: 'short' }).format(d);
}

/** Shared expenses: where I stand, who pays whom to settle, and every entry. All totals in TWD. */
export function SplitView({ trip, me, expenses, rates, onSave, onDelete, onRestore }: Props) {
  const [editing, setEditing] = useState<ExpenseRecord | 'new' | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const name = (id: string) => trip.members.find((m) => m.id === id)?.name ?? id;
  const live = expenses.filter((e) => !e.deleted);
  const deleted = expenses.filter((e) => e.deleted);
  const net = balances(live, trip.members.map((m) => m.id));
  const plan = settleUp(net);
  const mine = net[me] ?? 0;
  const total = live.reduce((s, e) => s + e.amountTWD, 0);

  const groups: { label: string; items: ExpenseRecord[] }[] = [];
  for (const e of live) {
    const label = dayLabel(e.createdAt, trip.timeZone);
    const g = groups[groups.length - 1];
    if (g && g.label === label) g.items.push(e);
    else groups.push({ label, items: [e] });
  }

  return (
    <div class="split">
      <h1 class="page-title">分帳</h1>

      <section class="balance-card">
        <p class="balance-label">{mine > 0 ? '你可以收回' : mine < 0 ? '你要付' : '你目前'}</p>
        <p class="balance-amount">{mine === 0 ? '打平' : twd(mine)}</p>
        <p class="balance-meta">
          全部花費 {twd(total)}，共 {live.length} 筆
        </p>
      </section>

      {plan.length > 0 && (
        <section class="section">
          <h2 class="section-title">怎麼結清</h2>
          <ul class="transfer-list" aria-label="怎麼結清">
            {plan.map((t) => (
              <li key={`${t.from}-${t.to}`} class={t.from === me || t.to === me ? 'is-me' : undefined}>
                <span class="transfer-who">
                  {name(t.from)} <span class="transfer-arrow" aria-label="付給">→</span> {name(t.to)}
                </span>
                <span class="transfer-amount">{twd(t.amount)}</span>
              </li>
            ))}
          </ul>
          <p class="muted fine">金額都以台幣計算，用最少的轉帳次數結清。</p>
        </section>
      )}

      <section class="section">
        <h2 class="section-title">明細</h2>
        {live.length === 0 && <p class="empty-note">還沒有任何花費。預付的住宿、活動或租車，現在就可以先記。</p>}
        {groups.map((g) => (
          <div key={g.label} class="expense-day">
            <h3 class="expense-day-label">{g.label}</h3>
            <ul class="expense-list">
              {g.items.map((e) => {
                const cat = categoryOf(e.category);
                return (
                  <li key={e.id}>
                    <button type="button" class="expense-row" onClick={() => setEditing(e)}>
                      <span class="expense-icon"><Icon name={cat.icon} size={20} /></span>
                      <span class="expense-text">
                        <strong>{e.title}</strong>
                        <span>
                          {name(e.payerMemberId)} 付・{e.splitMemberIds.length === trip.members.length ? '全部平分' : `${e.splitMemberIds.length} 人分`}
                        </span>
                      </span>
                      <span class="expense-amount">
                        <strong>{twd(e.amountTWD)}</strong>
                        {e.currency !== 'TWD' && <span>{e.currency} {e.amount.toLocaleString('en-US')}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {deleted.length > 0 && (
          <details class="deleted" open={showDeleted} onToggle={(e) => setShowDeleted((e.currentTarget as HTMLDetailsElement).open)}>
            <summary>已刪除 {deleted.length} 筆</summary>
            <ul class="expense-list">
              {deleted.map((e) => (
                <li key={e.id} class="deleted-row">
                  <span>{e.title}・{twd(e.amountTWD)}</span>
                  <button type="button" class="text-btn" onClick={() => onRestore(e.id)}>還原</button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <button type="button" class="fab" onClick={() => setEditing('new')}>
        <Icon name="plus" size={20} /> 記一筆
      </button>

      <Sheet open={editing !== null} title={editing === 'new' ? '記一筆' : '修改這筆'} onClose={() => setEditing(null)}>
        {editing !== null && (
          <ExpenseForm
            trip={trip}
            me={me}
            rates={rates}
            initial={editing === 'new' ? undefined : editing}
            onCancel={() => setEditing(null)}
            onSave={(draft) => {
              onSave(draft, editing === 'new' ? undefined : editing.id);
              setEditing(null);
            }}
            onDelete={
              editing === 'new'
                ? undefined
                : () => {
                    onDelete(editing.id);
                    setEditing(null);
                  }
            }
          />
        )}
      </Sheet>
    </div>
  );
}
