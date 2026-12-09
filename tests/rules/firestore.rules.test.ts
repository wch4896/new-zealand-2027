import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

const TRIP = 'nz-2027';
let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-nz-2027',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, `trips/${TRIP}`), { memberIds: ['paul', 'misky', 'mason', 'mickey', 'charlie'], adminMemberIds: ['paul'] });
    await setDoc(doc(db, `trips/${TRIP}/private/joinCode`), { code: 'NZ27-KIWI' });
    await setDoc(doc(db, `trips/${TRIP}/private/details`), { flightPnr: { sin: 'X' } });
  });
});

const db = (uid?: string) => (uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore());
const join = (uid: string, name = 'Paul', code = 'NZ27-KIWI', asUid = uid) =>
  setDoc(doc(db(uid), `trips/${TRIP}/members/${asUid}`), { name, code, joinedAt: serverTimestamp() });
const joined = async (uid: string, name = 'Paul') => {
  await env.withSecurityRulesDisabled((ctx) =>
    setDoc(doc(ctx.firestore(), `trips/${TRIP}/members/${uid}`), { name, code: 'NZ27-KIWI', joinedAt: new Date() }),
  );
};
const status = (uid: string, data: Record<string, unknown>) =>
  setDoc(doc(db(uid), `trips/${TRIP}/activityStatus/glacier`), { updatedAt: serverTimestamp(), ...data });

describe('joining with your own name', () => {
  test('join succeeds with correct code and a name', () => assertSucceeds(join('u1')));
  test('any name works, not only the planned members', () => assertSucceeds(join('u1', '阿明')));
  test('join fails with wrong code', () => assertFails(join('u1', 'Paul', 'NZ27-NOPE')));
  test('join fails with an empty name', () => assertFails(join('u1', '')));
  test('join fails with a name over 20 characters', () => assertFails(join('u1', 'x'.repeat(21))));
  test('cannot create member doc for another uid', () => assertFails(join('u1', 'Paul', 'NZ27-KIWI', 'u2')));
  test('join fails with extra fields', () =>
    assertFails(setDoc(doc(db('u1'), `trips/${TRIP}/members/u1`), { name: 'Paul', code: 'NZ27-KIWI', joinedAt: serverTimestamp(), isAdmin: true })));
});

test('a member doc cannot be changed after joining', async () => {
  await joined('u1');
  await assertFails(updateDoc(doc(db('u1'), `trips/${TRIP}/members/u1`), { name: 'Someone else' }));
});

describe('leaving a trip', () => {
  test('a member can delete their own member doc', async () => {
    await joined('u1');
    await assertSucceeds(deleteDoc(doc(db('u1'), `trips/${TRIP}/members/u1`)));
  });
  test("a member cannot delete someone else's member doc", async () => {
    await joined('u1');
    await joined('u2', 'Misky');
    await assertFails(deleteDoc(doc(db('u1'), `trips/${TRIP}/members/u2`)));
  });
});

describe('private data', () => {
  test('non-member cannot read details', () => assertFails(getDoc(doc(db('u1'), `trips/${TRIP}/private/details`))));
  test('unauthenticated cannot read details', () => assertFails(getDoc(doc(db(), `trips/${TRIP}/private/details`))));
  test('member can read details', async () => {
    await joined('u1');
    await assertSucceeds(getDoc(doc(db('u1'), `trips/${TRIP}/private/details`)));
  });
  test('member cannot write details', async () => {
    await joined('u1');
    await assertFails(setDoc(doc(db('u1'), `trips/${TRIP}/private/details`), { flightPnr: {} }));
  });
  test('nobody can read joinCode', async () => {
    await joined('u1');
    await assertFails(getDoc(doc(db('u1'), `trips/${TRIP}/private/joinCode`)));
  });
  test('member can read trip doc but not write it', async () => {
    await joined('u1');
    await assertSucceeds(getDoc(doc(db('u1'), `trips/${TRIP}`)));
    await assertFails(setDoc(doc(db('u1'), `trips/${TRIP}`), { memberIds: [] }));
  });
});

describe('activity status', () => {
  test('member can set activity status, attributed to their own uid and name', async () => {
    await joined('u1', 'Mason');
    await assertSucceeds(status('u1', { status: 'rescheduled', slotId: 'glacier-2', note: '停飛', updatedBy: 'u1', byName: 'Mason' }));
  });
  test('cannot attribute an update to another uid', async () => {
    await joined('u1', 'Mason');
    await assertFails(status('u1', { status: 'done', updatedBy: 'u2', byName: 'Mason' }));
  });
  test('status must be one of the four values', async () => {
    await joined('u1', 'Mason');
    await assertFails(status('u1', { status: 'maybe', updatedBy: 'u1', byName: 'Mason' }));
  });
  test('non-member cannot write activity status', () => assertFails(status('u9', { status: 'done', updatedBy: 'u9', byName: 'X' })));
  test('member can read activity statuses', async () => {
    await joined('u1');
    await assertSucceeds(getDoc(doc(db('u1'), `trips/${TRIP}/activityStatus/glacier`)));
  });
});

describe('stamps', () => {
  const stamp = (uid: string, placeId = 'lake-matheson', data: Record<string, unknown> = {}, id = `${uid}_${placeId}`) =>
    setDoc(doc(db(uid), `trips/${TRIP}/stamps/${id}`), { uid, byName: 'Paul', placeId, at: serverTimestamp(), ...data });

  test('a member stamps a place for themselves', async () => {
    await joined('u1');
    await assertSucceeds(stamp('u1'));
  });
  test('someone who has not joined cannot stamp', () => assertFails(stamp('u1')));
  test('cannot stamp in someone else’s name', async () => {
    await joined('u1');
    await assertFails(stamp('u1', 'lake-matheson', { uid: 'u2' }, 'u2_lake-matheson'));
  });
  test('the document id must be uid_placeId', async () => {
    await joined('u1');
    await assertFails(stamp('u1', 'lake-matheson', {}, 'u1_hokitika-gorge'));
  });
  test('no extra fields, and the time comes from the server', async () => {
    await joined('u1');
    await assertFails(stamp('u1', 'lake-matheson', { extra: 1 }));
    await assertFails(stamp('u1', 'lake-matheson', { at: new Date('2027-03-27') }));
  });
  test('members see everyone’s stamps; only the owner can take one back', async () => {
    await joined('u1');
    await joined('u2', 'Misky');
    await stamp('u1');
    await assertSucceeds(getDoc(doc(db('u2'), `trips/${TRIP}/stamps/u1_lake-matheson`)));
    await assertFails(deleteDoc(doc(db('u2'), `trips/${TRIP}/stamps/u1_lake-matheson`)));
    await assertSucceeds(deleteDoc(doc(db('u1'), `trips/${TRIP}/stamps/u1_lake-matheson`)));
  });
});

describe('expenses', () => {
  const base = (uid: string, extra: Record<string, unknown> = {}) => ({
    title: '超市', category: 'grocery', amount: 52.3, currency: 'NZD', rateToTWD: 19.5, amountTWD: 1020,
    payerMemberId: 'paul', splitMemberIds: ['paul', 'misky'], deleted: false,
    createdBy: uid, createdByName: 'Paul', updatedBy: uid, updatedByName: 'Paul',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...extra,
  });
  const ref = (uid: string, id = 'e1') => doc(db(uid), `trips/${TRIP}/expenses/${id}`);

  test('a member records an expense', async () => {
    await joined('u1');
    await assertSucceeds(setDoc(ref('u1'), base('u1')));
  });
  test('not without joining', () => assertFails(setDoc(ref('u1'), base('u1'))));
  test('bad amounts, categories, currencies and extra fields are refused', async () => {
    await joined('u1');
    await assertFails(setDoc(ref('u1'), base('u1', { amount: -5 })));
    await assertFails(setDoc(ref('u1'), base('u1', { category: 'casino' })));
    await assertFails(setDoc(ref('u1'), base('u1', { currency: 'USD' })));
    await assertFails(setDoc(ref('u1'), base('u1', { splitMemberIds: [] })));
    await assertFails(setDoc(ref('u1'), base('u1', { isAdmin: true })));
    await assertFails(setDoc(ref('u1'), base('u1', { createdBy: 'u2' })));
  });
  test('anyone in the trip can edit or soft-delete, but the creator stays the same', async () => {
    await joined('u1');
    await joined('u2', 'Misky');
    await setDoc(ref('u1'), base('u1'));
    await assertSucceeds(updateDoc(ref('u2'), { amount: 60, amountTWD: 1170, deleted: true, updatedBy: 'u2', updatedByName: 'Misky', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref('u2'), { createdBy: 'u2', updatedBy: 'u2', updatedByName: 'Misky', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref('u2'), { amount: 70, updatedBy: 'u1', updatedByName: 'Paul', updatedAt: serverTimestamp() }));
  });
  test('expenses are never hard-deleted', async () => {
    await joined('u1');
    await setDoc(ref('u1'), base('u1'));
    await assertFails(deleteDoc(ref('u1')));
  });
});

describe('relay diary', () => {
  const diary = (uid: string) => doc(db(uid), `trips/${TRIP}/diaries/d3`);
  const take = (uid: string, minutes = 5) =>
    setDoc(diary(uid), { pen: { uid, takenAt: serverTimestamp(), expiresAt: new Date(Date.now() + minutes * 60_000) } });
  const seg = (uid: string, data: Record<string, unknown> = {}) =>
    setDoc(doc(db(uid), `trips/${TRIP}/diaries/d3/segments/${uid}-1`), {
      text: '今天冰川直升機停飛了大家去泡溫泉', authorUid: uid, authorName: 'Paul', createdAt: serverTimestamp(),
      writtenAtLocal: '2027-03-28T10:00:00+13:00', writtenOffline: false, ...data,
    });

  test('a member takes the free pen; nobody else can while it is held', async () => {
    await joined('u1');
    await joined('u2', 'Misky');
    await assertSucceeds(take('u1'));
    await assertFails(take('u2'));
    await assertFails(setDoc(diary('u2'), { pen: null }));
    await assertSucceeds(setDoc(diary('u1'), { pen: null }));
    await assertSucceeds(take('u2'));
  });
  test('an idle pen (expired) can be picked up by someone else', async () => {
    await joined('u1');
    await joined('u2', 'Misky');
    await env.withSecurityRulesDisabled((ctx) =>
      setDoc(doc(ctx.firestore(), `trips/${TRIP}/diaries/d3`), { pen: { uid: 'u1', takenAt: new Date(), expiresAt: new Date(Date.now() - 1000) } }),
    );
    await assertSucceeds(take('u2'));
  });
  test('the pen cannot be held for long or in another person’s name', async () => {
    await joined('u1');
    await assertFails(take('u1', 60));
    await assertFails(setDoc(diary('u1'), { pen: { uid: 'u2', takenAt: serverTimestamp(), expiresAt: new Date(Date.now() + 60_000) } }));
  });
  test('a part: 10–200 characters, in your own name, never edited afterwards', async () => {
    await joined('u1');
    await assertSucceeds(seg('u1'));
    await assertFails(updateDoc(doc(db('u1'), `trips/${TRIP}/diaries/d3/segments/u1-1`), { text: '偷偷改掉內容的一段話喔' }));
    await assertFails(seg('u1', { text: '太短' }));
    await assertFails(seg('u1', { authorUid: 'u2' }));
  });
  test('outsiders can neither read nor write', async () => {
    await assertFails(seg('u9'));
    await assertFails(getDoc(diary('u9')));
  });
});
