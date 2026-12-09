import { fireEvent, render, screen } from '@testing-library/preact';
import { DiaryView } from '../../src/features/diary/DiaryView';
import { nz2027 } from '../../src/trips/nz-2027';

const day = nz2027.days[2]; // 3/28
const at = (t: string) => new Date(`2027-03-28T${t}+13:00`);
const segs = [
  { id: 's1', text: '早上冰川停飛。大家改去泡溫泉！', authorUid: 'u2', createdAt: at('09:00:00') },
  { id: 's2', text: '結果 Mason 在溫泉裡睡著了', authorUid: 'u3', createdAt: at('10:00:00') },
];
const base = { trip: nz2027, day, me: { uid: 'u1', name: 'Paul' }, segments: segs, onTake: vi.fn(), onRelease: vi.fn(), onAdd: vi.fn() };

test('open, pen free: how many parts so far, but not what they say', () => {
  render(<DiaryView {...base} now={at('12:00:00')} pen={null} />);
  expect(screen.getByText(/已經接了 2 段/)).toBeTruthy();
  expect(screen.queryByText(/溫泉/)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: '拿筆接下一句' }));
  expect(base.onTake).toHaveBeenCalled();
});

test('someone else holds the pen: wait, without saying who', () => {
  render(<DiaryView {...base} now={at('12:00:00')} pen={{ uid: 'u2', expiresAt: at('12:04:00') }} />);
  expect(screen.getByText('有人正在寫…')).toBeTruthy();
  expect(screen.queryByRole('button', { name: '拿筆接下一句' })).toBeNull();
});

test('holding the pen: only the previous sentence, then write and send', () => {
  const onAdd = vi.fn();
  render(<DiaryView {...base} onAdd={onAdd} now={at('12:00:00')} pen={{ uid: 'u1', expiresAt: at('12:05:00') }} />);
  expect(screen.getByText('結果 Mason 在溫泉裡睡著了')).toBeTruthy();
  expect(screen.queryByText(/冰川停飛/)).toBeNull();
  const box = screen.getByLabelText('你的這一段');
  fireEvent.input(box, { target: { value: '短' } });
  expect((screen.getByRole('button', { name: '接上去' }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.input(box, { target: { value: '醒來的時候整個人泡到發皺了' } });
  fireEvent.click(screen.getByRole('button', { name: '接上去' }));
  expect(onAdd).toHaveBeenCalledWith('醒來的時候整個人泡到發皺了');
});

test('the first writer of the day starts the story', () => {
  render(<DiaryView {...base} segments={[]} now={at('08:00:00')} pen={{ uid: 'u1', expiresAt: at('08:05:00') }} />);
  expect(screen.getByText('今天的第一句由你開始')).toBeTruthy();
});

test('sealed: the whole story, in order, with no names', () => {
  render(<DiaryView {...base} now={at('21:30:00')} pen={null} />);
  const story = screen.getByRole('article');
  expect(story.textContent).toMatch(/冰川停飛.*睡著了/);
  expect(story.textContent).not.toMatch(/u2|u3/);
});

test('a future day is not open yet', () => {
  render(<DiaryView {...base} now={new Date('2027-03-27T12:00:00+13:00')} pen={null} />);
  expect(screen.getByText(/3\/28 當天開放/)).toBeTruthy();
});

test('nobody has written yet today', () => {
  render(<DiaryView {...base} segments={[]} now={at('08:00:00')} pen={null} />);
  expect(screen.getByText('今天還沒有人寫')).toBeTruthy();
});

describe('practice diary (no day)', () => {
  const practice = { ...base, day: undefined };

  test('open any time, even before the trip, and can be read whenever you like', () => {
    render(<DiaryView {...practice} now={new Date('2026-12-09T12:00:00+13:00')} pen={null} />);
    expect(screen.getByRole('heading', { name: '試寫日記' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '拿筆接下一句' })).toBeTruthy();
    expect(screen.queryByText(/冰川停飛/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '讀整篇' }));
    expect(screen.getByRole('article').textContent).toMatch(/冰川停飛.*睡著了/);
    fireEvent.click(screen.getByRole('button', { name: '回去接著寫' }));
    expect(screen.queryByRole('article')).toBeNull();
  });
});
