import { diaryState, lastSentence, penState, segmentProblem } from '../../src/features/diary/diary';
import { nz2027 } from '../../src/trips/nz-2027';

const nz = (iso: string) => new Date(`${iso}+13:00`); // NZDT in late March
const d3 = nz2027.days[2]; // 2027-03-28

describe('when a day’s diary can be written and read (NZ time)', () => {
  test('before that day: not open yet', () => expect(diaryState(nz2027, d3, nz('2027-03-27T23:59:00')).phase).toBe('upcoming'));
  test('during that day until 21:00: open for writing', () => {
    const s = diaryState(nz2027, d3, nz('2027-03-28T08:00:00'));
    expect(s.phase).toBe('open');
    expect(s.closeTime).toBe('21:00');
  });
  test('from 21:00: sealed and readable by everyone', () => expect(diaryState(nz2027, d3, nz('2027-03-28T21:00:00')).phase).toBe('sealed'));
  test('a day can close later than usual', () => {
    const late = { ...d3, diaryCloseTime: '23:30' };
    expect(diaryState(nz2027, late, nz('2027-03-28T22:00:00')).phase).toBe('open');
  });
});

describe('only the previous sentence is shown', () => {
  test('the last sentence of the last part, with its punctuation', () => {
    expect(lastSentence('早上冰川停飛。大家去吃了漢堡！結果 Mason 吃了兩個')).toBe('結果 Mason 吃了兩個');
    expect(lastSentence('天氣超好。我們出發了！')).toBe('我們出發了！');
    expect(lastSentence('第一行\n第二行')).toBe('第二行');
  });
  test('a long sentence shows only its last 60 characters', () => {
    const long = '很'.repeat(80);
    expect(lastSentence(long)).toBe(`…${'很'.repeat(60)}`);
  });
  test('nothing yet', () => expect(lastSentence('')).toBe(''));
});

describe('one pen, one writer at a time', () => {
  const now = new Date('2027-03-28T10:00:00Z');
  const later = new Date(now.getTime() + 60_000);
  test('free when nobody holds it or the holder went idle', () => {
    expect(penState(null, 'u1', now)).toBe('free');
    expect(penState({ uid: 'u2', expiresAt: now }, 'u1', later)).toBe('free');
  });
  test('mine, or someone else’s', () => {
    expect(penState({ uid: 'u1', expiresAt: later }, 'u1', now)).toBe('mine');
    expect(penState({ uid: 'u2', expiresAt: later }, 'u1', now)).toBe('taken');
  });
});

test('a part is 10 to 200 characters', () => {
  expect(segmentProblem('太短了')).toMatch(/至少 10 個字/);
  expect(segmentProblem('剛好十個字的一段話啊')).toBeNull();
  expect(segmentProblem('字'.repeat(201))).toMatch(/200/);
});
