import { fireEvent, render, screen } from '@testing-library/preact';
import { Sheet } from '../../src/components/Sheet';

test('the sheet renders at the top of the page, not inside the header that opened it', () => {
  render(
    <header>
      <Sheet open title="我的旅程" onClose={() => {}}>內容</Sheet>
    </header>,
  );
  expect(screen.getByRole('dialog', { name: '我的旅程' }).closest('header')).toBeNull();
});

test('Escape closes the sheet', () => {
  const onClose = vi.fn();
  render(<Sheet open title="我的旅程" onClose={onClose}>內容</Sheet>);
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(onClose).toHaveBeenCalled();
});
