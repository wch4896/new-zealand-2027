import { fireEvent, render, screen } from '@testing-library/preact';
import { TripSwitcher } from '../../src/components/TripSwitcher';

const store = {
  sessions: [
    { tripId: 'nz-2027', memberId: 'paul', uid: 'u1' },
    { tripId: 'nz-2027-b', memberId: 'misky', uid: 'u1' },
  ],
  current: 'nz-2027',
};

test('shows the current trip and lists every joined trip known to this build', () => {
  render(<TripSwitcher store={store} onSwitch={vi.fn()} onAdd={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: /紐西蘭南島自駕 2027/ }));
  const items = screen.getAllByRole('button', { name: /紐西蘭南島自駕 2027/ });
  expect(items.some((b) => b.getAttribute('aria-current') === 'true')).toBe(true);
});

test('picking a trip switches to it and closes the list', () => {
  const onSwitch = vi.fn();
  render(<TripSwitcher store={{ ...store, current: 'nz-2027-b' }} onSwitch={onSwitch} onAdd={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: /旅程/ }));
  fireEvent.click(screen.getByRole('button', { name: /紐西蘭南島自駕 2027/ }));
  expect(onSwitch).toHaveBeenCalledWith('nz-2027');
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('joining another trip is offered from the list', () => {
  const onAdd = vi.fn();
  render(<TripSwitcher store={store} onSwitch={vi.fn()} onAdd={onAdd} />);
  fireEvent.click(screen.getByRole('button', { name: /紐西蘭南島自駕 2027/ }));
  fireEvent.click(screen.getByRole('button', { name: /輸入邀請碼加入新旅程/ }));
  expect(onAdd).toHaveBeenCalled();
});
