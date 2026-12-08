import { render, screen } from '@testing-library/preact';
import type { PrivateState } from '../../src/features/info/usePrivateDetails';
import { nz2027 } from '../../src/trips/nz-2027';

let state: PrivateState = { status: 'loading' };
vi.mock('../../src/features/info/usePrivateDetails', () => ({ usePrivateDetails: () => state }));
const { InfoView } = await import('../../src/features/info/InfoView');

const session = { tripId: 'nz-2027', memberId: 'paul', uid: 'u1' };

test('missing private details still shows public flight times', () => {
  state = { status: 'missing' };
  render(<InfoView trip={nz2027} session={session} onSwitchMember={() => {}} />);
  expect(screen.getByText('私密資料尚未載入')).toBeTruthy();
  expect(screen.getAllByText(/NZ063/).length).toBeGreaterThan(0);
});

test('a loaded booking reference can be copied', () => {
  state = { status: 'ready', data: { flightPnr: { sin: 'ABC123' } } };
  render(<InfoView trip={nz2027} session={session} onSwitchMember={() => {}} />);
  expect(screen.getByText('ABC123')).toBeTruthy();
  expect(screen.getAllByRole('button', { name: /複製/ }).length).toBeGreaterThan(0);
});

test('emergency numbers are tappable', () => {
  state = { status: 'missing' };
  render(<InfoView trip={nz2027} session={session} onSwitchMember={() => {}} />);
  expect(screen.getByRole('link', { name: /111/ }).getAttribute('href')).toBe('tel:111');
});
