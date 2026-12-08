import { fireEvent, render, screen } from '@testing-library/preact';
import { ActivityStatusControl } from '../../src/features/activity/ActivityStatusControl';
import { nz2027 } from '../../src/trips/nz-2027';

const skydive = nz2027.activities.skydive;

test('shows who last changed the status', () => {
  render(
    <ActivityStatusControl trip={nz2027} activity={skydive} me={{ uid: "u1", name: "Paul" }} onSet={vi.fn()}
      status={{ status: 'rescheduled', slotId: skydive.slots[1].id, updatedBy: 'u2', byName: 'Misky', updatedAt: new Date('2027-03-28T01:00:00Z') }} />,
  );
  expect(screen.getByText(/Misky/)).toBeTruthy();
  expect(screen.getByText('已改期')).toBeTruthy();
});

test('marking done records the active slot and who tapped', () => {
  const onSet = vi.fn().mockResolvedValue(undefined);
  render(<ActivityStatusControl trip={nz2027} activity={skydive} me={{ uid: "u5", name: "Charlie" }} onSet={onSet} />);
  fireEvent.click(screen.getByRole('button', { name: '完成' }));
  expect(onSet).toHaveBeenCalledWith({ status: 'done', slotId: skydive.slots[0].id, updatedBy: 'u5', byName: 'Charlie' });
});

test('rescheduling offers only later slots', () => {
  const onSet = vi.fn().mockResolvedValue(undefined);
  render(<ActivityStatusControl trip={nz2027} activity={skydive} me={{ uid: "u1", name: "Paul" }} onSet={onSet} />);
  fireEvent.click(screen.getByRole('button', { name: '停飛改期' }));
  const options = screen.getAllByRole('radio');
  expect(options).toHaveLength(skydive.slots.length - 1);
  fireEvent.click(options[0]);
  fireEvent.input(screen.getByLabelText('備註'), { target: { value: '風太大' } });
  fireEvent.click(screen.getByRole('button', { name: '確認改期' }));
  expect(onSet).toHaveBeenCalledWith({ status: 'rescheduled', slotId: skydive.slots[1].id, note: '風太大', updatedBy: 'u1', byName: 'Paul' });
});

test('a rejected update is reported to the person who tapped', async () => {
  const onSet = vi.fn().mockRejectedValue(Object.assign(new Error('x'), { code: 'permission-denied' }));
  render(<ActivityStatusControl trip={nz2027} activity={skydive} me={{ uid: "u1", name: "Paul" }} onSet={onSet} />);
  fireEvent.click(screen.getByRole('button', { name: '完成' }));
  expect(await screen.findByRole('alert')).toBeTruthy();
});

test('a status written before names were typed still shows the member name', () => {
  render(
    <ActivityStatusControl trip={nz2027} activity={skydive} me={{ uid: 'u1', name: 'Paul' }} onSet={vi.fn()}
      status={{ status: 'done', slotId: skydive.slots[0].id, updatedBy: 'mason', updatedAt: new Date('2027-03-28T01:00:00Z') }} />,
  );
  expect(screen.getByText(/Mason/)).toBeTruthy();
});
