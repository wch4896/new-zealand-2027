import { fireEvent, render, screen } from '@testing-library/preact';
import { StampCard } from '../../src/features/stamps/StampCard';
import { nz2027 } from '../../src/trips/nz-2027';

const place = nz2027.places['lake-matheson'];
const me = { uid: 'u1', name: 'Paul' };
const at = new Date('2027-03-27T09:00:00+13:00');

test('before stamping: one clear button, and who else already stamped here', () => {
  const onStamp = vi.fn();
  render(<StampCard trip={nz2027} place={place} me={me} stamps={[{ uid: 'u2', byName: 'Misky', placeId: place.id, at }]} onStamp={onStamp} onUndo={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: '蓋章' }));
  expect(onStamp).toHaveBeenCalled();
  expect(screen.getByText(/Misky 已經蓋了/)).toBeTruthy();
});

test('after stamping: the stamp itself, the date, and a way to take it back', () => {
  const onUndo = vi.fn();
  render(<StampCard trip={nz2027} place={place} me={me} stamps={[{ uid: 'u1', byName: 'Paul', placeId: place.id, at }]} onStamp={() => {}} onUndo={onUndo} />);
  expect(screen.getByRole('img', { name: /馬瑟森湖 郵戳，MAR 27/ })).toBeTruthy();
  expect(screen.getByText(/3\/27 蓋的/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '收回' }));
  expect(onUndo).toHaveBeenCalled();
});
