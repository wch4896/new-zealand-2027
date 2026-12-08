import { createJoin, createLeave, JoinError, type JoinDeps } from '../../src/features/join/joinTrip';

const denied = Object.assign(new Error('denied'), { code: 'permission-denied' });

function fakeServer(over: Partial<JoinDeps> = {}) {
  const members = new Map<string, string>();
  const deps: JoinDeps = {
    signIn: async () => 'u1',
    readMember: async (_t, uid) => members.get(uid) ?? null,
    writeMember: async (_t, uid, memberId) => {
      if (members.has(uid)) throw denied; // rules forbid updates
      members.set(uid, memberId);
    },
    timeoutMs: 50,
    ...over,
  };
  return { deps, members };
}

test('first join writes the member doc', async () => {
  const { deps, members } = fakeServer();
  await expect(createJoin(deps)('NZ27-KIWI', 'paul')).resolves.toEqual({ tripId: 'nz-2027', memberId: 'paul', uid: 'u1' });
  expect(members.get('u1')).toBe('paul');
});

test('retry after a join whose ack was lost succeeds instead of reporting a bad code', async () => {
  const { deps, members } = fakeServer();
  members.set('u1', 'paul'); // the earlier, timed-out attempt actually landed
  await expect(createJoin(deps)('NZ27-KIWI', 'paul')).resolves.toMatchObject({ memberId: 'paul' });
});

test('an existing registration wins over a different pick', async () => {
  const { deps, members } = fakeServer();
  members.set('u1', 'misky');
  await expect(createJoin(deps)('NZ27-KIWI', 'paul')).resolves.toMatchObject({ memberId: 'misky' });
});

test('a write denied with no doc on the server is a bad code', async () => {
  const { deps } = fakeServer({ writeMember: async () => { throw denied; } });
  await expect(createJoin(deps)('NZ27-WRONG', 'paul')).rejects.toEqual(new JoinError('bad-code'));
});

test('a hanging sign-in times out as offline', async () => {
  const { deps } = fakeServer({ signIn: () => new Promise(() => {}) });
  await expect(createJoin(deps)('NZ27-KIWI', 'paul')).rejects.toEqual(new JoinError('offline'));
});

test('a hanging member read times out as offline', async () => {
  const { deps } = fakeServer({ readMember: () => new Promise(() => {}) });
  await expect(createJoin(deps)('NZ27-KIWI', 'paul')).rejects.toEqual(new JoinError('offline'));
});

describe('leaving a trip', () => {
  const s = { tripId: 'nz-2027', memberId: 'paul', uid: 'u1' };
  test('deletes this device’s registration for that trip only', async () => {
    const deleteMember = vi.fn().mockResolvedValue(undefined);
    await createLeave({ deleteMember, timeoutMs: 50 })(s);
    expect(deleteMember).toHaveBeenCalledWith('nz-2027', 'u1');
  });
  test('an unconfirmed delete is reported, so the trip is not dropped locally', async () => {
    const leave = createLeave({ deleteMember: () => new Promise(() => {}), timeoutMs: 50 });
    await expect(leave(s)).rejects.toEqual(new JoinError('offline'));
  });
});
