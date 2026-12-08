import { createJoin, JoinError, type JoinDeps } from '../../src/features/join/joinTrip';

const denied = Object.assign(new Error('denied'), { code: 'permission-denied' });

function fakeServer(over: Partial<JoinDeps> = {}) {
  const members = new Map<string, string>();
  const deps: JoinDeps = {
    signIn: async () => 'u1',
    readMember: async (_t, uid) => members.get(uid) ?? null,
    writeMember: async (_t, uid, name) => {
      if (members.has(uid)) throw denied; // rules forbid updates
      members.set(uid, name);
    },
    timeoutMs: 50,
    ...over,
  };
  return { deps, members };
}

test('the typed name is trimmed', async () => {
  const { deps, members } = fakeServer();
  await createJoin(deps)('NZ27-KIWI', '  Paul ');
  expect(members.get('u1')).toBe('Paul');
});

test('an empty name is refused before network', async () => {
  const { deps, members } = fakeServer();
  await expect(createJoin(deps)('NZ27-KIWI', '   ')).rejects.toEqual(new JoinError('bad-name'));
  expect(members.size).toBe(0);
});

test('first join writes the member doc', async () => {
  const { deps, members } = fakeServer();
  await expect(createJoin(deps)('NZ27-KIWI', 'Paul')).resolves.toEqual({ tripId: 'nz-2027', name: 'Paul', uid: 'u1' });
  expect(members.get('u1')).toBe('Paul');
});

test('retry after a join whose ack was lost succeeds instead of reporting a bad code', async () => {
  const { deps, members } = fakeServer();
  members.set('u1', 'Paul'); // the earlier, timed-out attempt actually landed
  await expect(createJoin(deps)('NZ27-KIWI', 'Paul')).resolves.toMatchObject({ name: 'Paul' });
});

test('an existing registration keeps its name', async () => {
  const { deps, members } = fakeServer();
  members.set('u1', 'Misky');
  await expect(createJoin(deps)('NZ27-KIWI', 'Paul')).resolves.toMatchObject({ name: 'Misky' });
});

test('a write denied with no doc on the server is a bad code', async () => {
  const { deps } = fakeServer({ writeMember: async () => { throw denied; } });
  await expect(createJoin(deps)('NZ27-WRONG', 'Paul')).rejects.toEqual(new JoinError('bad-code'));
});

test('a hanging sign-in times out as offline', async () => {
  const { deps } = fakeServer({ signIn: () => new Promise(() => {}) });
  await expect(createJoin(deps)('NZ27-KIWI', 'Paul')).rejects.toEqual(new JoinError('offline'));
});

test('a hanging member read times out as offline', async () => {
  const { deps } = fakeServer({ readMember: () => new Promise(() => {}) });
  await expect(createJoin(deps)('NZ27-KIWI', 'Paul')).rejects.toEqual(new JoinError('offline'));
});
