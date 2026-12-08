import { render, screen } from '@testing-library/preact';
import { App } from '../../src/app';

test('renders app shell', () => {
  render(<App />);
  expect(screen.getByRole('main')).toBeTruthy();
});

test('vitest runs in a non-NZ timezone', () => {
  expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('Asia/Taipei');
});
