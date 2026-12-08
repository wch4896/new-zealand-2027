import { render, screen } from '@testing-library/preact';
import { UsView } from '../../src/features/us/UsView';
import { passportPages } from '../../src/features/stamps/passport';
import { nz2027 } from '../../src/trips/nz-2027';

const at = new Date('2027-03-27T09:00:00+13:00');
const stamps = [
  { uid: 'u1', byName: 'Paul', placeId: 'lake-matheson', at },
  { uid: 'u2', byName: 'Misky', placeId: 'lake-matheson', at },
  { uid: 'u2', byName: 'Misky', placeId: 'hokitika', at },
];

test('my passport: progress, stamped pages show the stamp, others link to the place', () => {
  render(<UsView trip={nz2027} me={{ uid: 'u1', name: 'Paul' }} stamps={stamps} />);
  const total = passportPages(nz2027, [], 'u1').length;
  expect(screen.getByText(`1 / ${total}`)).toBeTruthy();
  expect(screen.getByRole('img', { name: /馬瑟森湖 郵戳/ })).toBeTruthy();
  expect(screen.getByRole('link', { name: /亞瑟通道/ }).getAttribute('href')).toBe('#/place/arthurs-pass');
});

test('everyone’s count, most stamps first', () => {
  render(<UsView trip={nz2027} me={{ uid: 'u1', name: 'Paul' }} stamps={stamps} />);
  const rows = screen.getAllByRole('listitem').filter((li) => li.classList.contains('board-row'));
  expect(rows.map((r) => r.textContent)).toEqual(['Misky2', 'Paul1']);
});
