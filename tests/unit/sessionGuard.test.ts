import { pruneStore } from '../../src/lib/sessionGuard';

const store = {
  sessions: [
    { tripId: 'nz-2027', memberId: 'paul', uid: 'u1' },
    { tripId: 'jp-2028', memberId: 'paul', uid: 'old' },
  ],
  current: 'jp-2028',
};

test('keeps only trips joined with the account that still exists', async () => {
  expect(await pruneStore(store, async () => 'u1')).toEqual({ sessions: [store.sessions[0]], current: 'nz-2027' });
});

test('a wiped account drops every trip', async () => {
  expect(await pruneStore(store, async () => null)).toEqual({ sessions: [] });
});

test('nothing to drop returns the same store', async () => {
  const one = { sessions: [store.sessions[0]], current: 'nz-2027' };
  expect(await pruneStore(one, async () => 'u1')).toBe(one);
});

test('an auth check that errors keeps everything (do not log people out on a glitch)', async () => {
  expect(await pruneStore(store, async () => { throw new Error('boom'); })).toBe(store);
});
