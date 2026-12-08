import { currentSession, loadStore, parseInviteCode, saveStore, switchTrip, withoutTrip, withSession } from '../../src/lib/session';

const nz = { tripId: 'nz-2027', memberId: 'paul', uid: 'u1' };
// a second, fictional trip id: the store must not care whether a trip has shipped yet when switching
const other = { tripId: 'nz-2027-b', memberId: 'misky', uid: 'u1' };

beforeEach(() => localStorage.clear());

test('invite codes ignore case, spaces and dashes', () => {
  for (const input of [' nz27pp ', 'NZ27PP', 'NZ27-PP', 'nz27 pp']) {
    expect(parseInviteCode(input)).toEqual({ tripId: 'nz-2027', code: 'NZ27PP' });
  }
  expect(parseInviteCode('NZ27-R7HLSL')).toEqual({ tripId: 'nz-2027', code: 'NZ27R7HLSL' });
});
test('rejects unknown prefixes, a bare prefix and odd characters', () => {
  expect(parseInviteCode('XX99PP')).toBeNull();
  expect(parseInviteCode('NZ27')).toBeNull();
  expect(parseInviteCode('NZ27P')).toBeNull();
  expect(parseInviteCode('NZ27-P!')).toBeNull();
});

test('an empty device has no trips', () => {
  expect(loadStore()).toEqual({ sessions: [] });
  expect(currentSession(loadStore())).toBeUndefined();
});

test('joining makes that trip current, and switching moves between joined trips', () => {
  let s = withSession(withSession({ sessions: [] }, nz), other);
  expect(currentSession(s)).toEqual(other);
  s = switchTrip(s, 'nz-2027');
  expect(currentSession(s)).toEqual(nz);
  expect(switchTrip(s, 'never-joined')).toBe(s);
});

test('rejoining a trip replaces its entry instead of duplicating it', () => {
  const s = withSession(withSession({ sessions: [] }, nz), { ...nz, memberId: 'mason' });
  expect(s.sessions).toEqual([{ ...nz, memberId: 'mason' }]);
});

test('leaving the current trip falls back to another joined trip', () => {
  let s = withSession(withSession({ sessions: [] }, nz), other);
  s = withoutTrip(s, 'nz-2027-b');
  expect(currentSession(s)).toEqual(nz);
  s = withoutTrip(s, 'nz-2027');
  expect(s).toEqual({ sessions: [] });
});

test('the store round-trips through localStorage, dropping trips this build does not know', () => {
  saveStore(withSession(withSession({ sessions: [] }, other), nz));
  expect(loadStore()).toEqual({ sessions: [nz], current: 'nz-2027' });
});

test('a single-trip session saved by the previous version is migrated', () => {
  localStorage.setItem('tripmate.session.v1', JSON.stringify(nz));
  expect(loadStore()).toEqual({ sessions: [nz], current: 'nz-2027' });
  expect(localStorage.getItem('tripmate.session.v1')).toBeNull();
  expect(JSON.parse(localStorage.getItem('tripmate.sessions.v2')!)).toEqual({ sessions: [nz], current: 'nz-2027' });
});

test('corrupt storage yields an empty store', () => {
  localStorage.setItem('tripmate.sessions.v2', '{not json');
  expect(loadStore()).toEqual({ sessions: [] });
});
