import { clearSession, loadSession, parseInviteCode, saveSession } from '../../src/lib/session';

test('parses and normalizes an invite code', () => {
  expect(parseInviteCode(' nz27-kiwi ')).toEqual({ tripId: 'nz-2027', code: 'NZ27-KIWI' });
});
test('rejects unknown prefix and malformed codes', () => {
  expect(parseInviteCode('XX99-KIWI')).toBeNull();
  expect(parseInviteCode('NZ27')).toBeNull();
  expect(parseInviteCode('NZ27-AB')).toBeNull();
  expect(parseInviteCode('NZ27-KI WI')).toBeNull();
});
test('session round-trips through localStorage', () => {
  const s = { tripId: 'nz-2027', memberId: 'paul', uid: 'u1' };
  saveSession(s);
  expect(loadSession()).toEqual(s);
  clearSession();
  expect(loadSession()).toBeNull();
});
test('corrupt storage yields no session', () => {
  localStorage.setItem('tripmate.session.v1', '{not json');
  expect(loadSession()).toBeNull();
});
test('session for an unknown trip is ignored', () => {
  localStorage.setItem('tripmate.session.v1', JSON.stringify({ tripId: 'gone', memberId: 'paul', uid: 'u1' }));
  expect(loadSession()).toBeNull();
});
