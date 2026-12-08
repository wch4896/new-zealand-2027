import { render, screen } from '@testing-library/preact';
import { PlaceDetail } from '../../src/features/itinerary/PlaceDetail';
import { nz2027 } from '../../src/trips/nz-2027';

const me = { uid: 'u1', name: 'Paul' };
const show = (id: string) => render(<PlaceDetail trip={nz2027} place={nz2027.places[id]} me={me} stamps={[]} onClose={() => {}} />);

test('a sight: the 30-second read, the day it is on, and a stamp to press', () => {
  show('otira-viaduct');
  expect(screen.getByRole('heading', { name: '奧蒂拉高架橋觀景台' })).toBeTruthy();
  expect(screen.getByText(/Kea 是全世界唯一/)).toBeTruthy();
  expect(screen.getByRole('link', { name: /D1/ }).getAttribute('href')).toBe('#/itinerary/d1');
  expect(screen.getByRole('button', { name: '蓋章' })).toBeTruthy();
});

test('a restaurant: must-try dishes and a link to its menu photos and reviews on Google Maps, no stamp', () => {
  show('food-fergburger');
  expect(screen.getByText(/The Fergburger/)).toBeTruthy();
  expect(screen.getByRole('link', { name: /菜單照片與評論/ }).getAttribute('href')).toContain('google.com/maps');
  expect(screen.queryByRole('button', { name: '蓋章' })).toBeNull();
});

test('the shipped photo is credited', () => {
  show('otira-viaduct');
  expect(screen.getByText(/David Palmer/)).toBeTruthy();
});
