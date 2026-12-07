import { sessionStillValid } from '../../src/lib/sessionGuard';

const s = { tripId: 'nz-2027', memberId: 'paul', uid: 'u1' };

test('a session whose auth account survived is kept', async () => {
  expect(await sessionStillValid(s, async () => 'u1')).toBe(true);
});

test('a session whose auth account was wiped is dropped', async () => {
  expect(await sessionStillValid(s, async () => null)).toBe(false);
});

test('a session for a different account is dropped', async () => {
  expect(await sessionStillValid(s, async () => 'u2')).toBe(false);
});

test('an auth check that errors keeps the session (do not log people out on a glitch)', async () => {
  expect(await sessionStillValid(s, async () => { throw new Error('boom'); })).toBe(true);
});
