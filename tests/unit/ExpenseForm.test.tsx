import { fireEvent, render, screen } from '@testing-library/preact';
import { ExpenseForm } from '../../src/features/split/ExpenseForm';
import { nz2027 } from '../../src/trips/nz-2027';

const rates = { rates: { NZD: 1, TWD: 19.5, SGD: 0.8 }, updatedAt: new Date('2027-03-27T00:00:00Z') };

test('the common case: an amount, a category, save — paid by me, split by everyone, in NZD', () => {
  const onSave = vi.fn();
  render(<ExpenseForm trip={nz2027} me="misky" rates={rates} onSave={onSave} onCancel={() => {}} />);
  fireEvent.input(screen.getByLabelText('金額'), { target: { value: '52.3' } });
  fireEvent.click(screen.getByRole('button', { name: /超市/ }));
  fireEvent.click(screen.getByRole('button', { name: '記下來' }));
  expect(onSave).toHaveBeenCalledWith({
    title: '超市', category: 'grocery', amount: 52.3, currency: 'NZD', rateToTWD: 19.5, amountTWD: 1020,
    payerMemberId: 'misky', splitMemberIds: ['paul', 'misky', 'mason', 'mickey', 'charlie'],
  });
});

test('another payer, fewer people, a title and TWD', () => {
  const onSave = vi.fn();
  render(<ExpenseForm trip={nz2027} me="paul" rates={rates} onSave={onSave} onCancel={() => {}} />);
  fireEvent.input(screen.getByLabelText('金額'), { target: { value: '3000' } });
  fireEvent.click(screen.getByRole('button', { name: 'TWD' }));
  fireEvent.input(screen.getByLabelText('項目'), { target: { value: '機場接送' } });
  fireEvent.click(screen.getByRole('radio', { name: 'Mason' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Charlie' }));
  fireEvent.click(screen.getByRole('button', { name: '記下來' }));
  expect(onSave.mock.calls[0][0]).toMatchObject({
    title: '機場接送', category: 'other', amount: 3000, currency: 'TWD', rateToTWD: 1, amountTWD: 3000,
    payerMemberId: 'mason', splitMemberIds: ['paul', 'misky', 'mason', 'mickey'],
  });
});

test('cannot save without an amount; without rates only TWD works', () => {
  const onSave = vi.fn();
  render(<ExpenseForm trip={nz2027} me="paul" rates={null} onSave={onSave} onCancel={() => {}} />);
  fireEvent.input(screen.getByLabelText('金額'), { target: { value: '20' } });
  expect(screen.getByText(/還沒有匯率/)).toBeTruthy();
  expect((screen.getByRole('button', { name: '記下來' }) as HTMLButtonElement).disabled).toBe(true);
});
