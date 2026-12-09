import { fireEvent, render, screen, within } from '@testing-library/preact';
import { SplitView } from '../../src/features/split/SplitView';
import type { ExpenseRecord } from '../../src/features/split/useExpenses';
import { nz2027 } from '../../src/trips/nz-2027';

const everyone = ['paul', 'misky', 'mason', 'mickey', 'charlie'];
const rec = (id: string, amountTWD: number, payer: string, extra: Partial<ExpenseRecord> = {}): ExpenseRecord => ({
  id, title: id, category: 'food', amount: amountTWD, currency: 'TWD', rateToTWD: 1, amountTWD,
  payerMemberId: payer, splitMemberIds: everyone, deleted: false,
  createdByName: 'Paul', updatedByName: 'Paul', createdAt: new Date('2027-03-27T08:00:00+13:00'), ...extra,
});
const noop = () => {};
const props = { trip: nz2027, me: 'mason', rates: null, onSave: noop, onDelete: noop, onRestore: noop };

test('my position up top, then who pays whom', () => {
  render(<SplitView {...props} expenses={[rec('晚餐', 1000, 'paul')]} />);
  expect(screen.getByText('你要付')).toBeTruthy();
  expect(screen.getAllByText('NT$200').length).toBeGreaterThan(0);
  const plan = screen.getByRole('list', { name: '怎麼結清' });
  expect(within(plan).getAllByRole('listitem')).toHaveLength(4);
  expect(within(plan).getByText(/Mason/).closest('li')?.classList.contains('is-me')).toBe(true);
});

test('each expense is listed; a deleted one only counts again after restoring it', () => {
  const onRestore = vi.fn();
  render(<SplitView {...props} onRestore={onRestore} expenses={[rec('晚餐', 1000, 'paul'), rec('油錢', 500, 'mason', { deleted: true })]} />);
  expect(screen.getByRole('button', { name: /晚餐/ })).toBeTruthy();
  fireEvent.click(screen.getByText(/已刪除 1 筆/));
  fireEvent.click(screen.getByRole('button', { name: '還原' }));
  expect(onRestore).toHaveBeenCalledWith('油錢');
});

test('nothing recorded yet: an invitation to add the first one', () => {
  render(<SplitView {...props} expenses={[]} />);
  expect(screen.getByText(/還沒有任何花費/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /記一筆/ }));
  expect(screen.getByLabelText('金額')).toBeTruthy();
});
