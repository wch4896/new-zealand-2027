import { collection, doc, onSnapshot, serverTimestamp, setDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'preact/hooks';
import { getDb } from '../../lib/firebase';
import type { ExpenseDraft } from './ExpenseForm';
import type { Expense } from './settle';

export type ExpenseRecord = Expense & { createdByName: string; updatedByName: string; createdAt: Date };
type Me = { uid: string; name: string };

/** All expenses of a trip, live and newest first; entries made offline show at once and sync later. */
export function useExpenses(tripId: string): ExpenseRecord[] {
  const [list, setList] = useState<ExpenseRecord[]>([]);
  useEffect(
    () =>
      onSnapshot(
        collection(getDb(), `trips/${tripId}/expenses`),
        (snap) => {
          const out: ExpenseRecord[] = [];
          snap.forEach((d) => {
            const x = d.data({ serverTimestamps: 'estimate' });
            out.push({
              id: d.id,
              title: x.title,
              category: x.category,
              amount: x.amount,
              currency: x.currency,
              rateToTWD: x.rateToTWD,
              amountTWD: x.amountTWD,
              payerMemberId: x.payerMemberId,
              splitMemberIds: x.splitMemberIds,
              deleted: x.deleted,
              createdByName: x.createdByName,
              updatedByName: x.updatedByName,
              createdAt: x.createdAt instanceof Timestamp ? x.createdAt.toDate() : new Date(),
            });
          });
          setList(out.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
        },
        (err) => console.warn('expenses listener failed', err),
      ),
    [tripId],
  );
  return list;
}

const col = (tripId: string) => collection(getDb(), `trips/${tripId}/expenses`);
const stamp = (me: Me) => ({ updatedBy: me.uid, updatedByName: me.name.slice(0, 20), updatedAt: serverTimestamp() });

export function saveExpense(tripId: string, me: Me, draft: ExpenseDraft, id?: string): Promise<void> {
  if (id) return updateDoc(doc(col(tripId), id), { ...draft, ...stamp(me) });
  const ref = doc(col(tripId));
  return setDoc(ref, {
    ...draft,
    deleted: false,
    createdBy: me.uid,
    createdByName: me.name.slice(0, 20),
    createdAt: serverTimestamp(),
    ...stamp(me),
  });
}

export function setExpenseDeleted(tripId: string, me: Me, id: string, deleted: boolean): Promise<void> {
  return updateDoc(doc(col(tripId), id), { deleted, ...stamp(me) });
}
