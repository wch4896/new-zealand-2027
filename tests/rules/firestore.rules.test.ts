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
const join = (uid: string, memberId = 'paul', code = 'NZ27-KIWI', asUid = uid) =>
  setDoc(doc(db(uid), `trips/${TRIP}/members/${asUid}`), { memberId, code, joinedAt: serverTimestamp() });
const joined = async (uid: string, memberId = 'paul') => {
  await env.withSecurityRulesDisabled((ctx) =>
    setDoc(doc(ctx.firestore(), `trips/${TRIP}/members/${uid}`), { memberId, code: 'NZ27-KIWI', joinedAt: new Date() }),
  );
};
const status = (uid: string, data: Record<string, unknown>) =>
  setDoc(doc(db(uid), `trips/${TRIP}/activityStatus/glacier`), { updatedAt: serverTimestamp(), ...data });

describe('joining', () => {
  test('join succeeds with correct code', () => assertSucceeds(join('u1')));
  test('join fails with wrong code', () => assertFails(join('u1', 'paul', 'NZ27-NOPE')));
  test("join fails for unknown memberId 'bob'", () => assertFails(join('u1', 'bob')));
  test('cannot create member doc for another uid', () => assertFails(join('u1', 'paul', 'NZ27-KIWI', 'u2')));
  test('join fails with extra fields', () =>
    assertFails(setDoc(doc(db('u1'), `trips/${TRIP}/members/u1`), { memberId: 'paul', code: 'NZ27-KIWI', joinedAt: serverTimestamp(), isAdmin: true })));
  test('member doc cannot be updated after creation', async () => {
    await joined('u1');
    await assertFails(updateDoc(doc(db('u1'), `trips/${TRIP}/members/u1`), { memberId: 'misky' }));
  });
});

describe('leaving a trip', () => {
  test('a member can delete their own member doc', async () => {
    await joined('u1');
    await assertSucceeds(deleteDoc(doc(db('u1'), `trips/${TRIP}/members/u1`)));
  });
  test("a member cannot delete someone else's member doc", async () => {
    await joined('u1');
    await joined('u2', 'misky');
    await assertFails(deleteDoc(doc(db('u1'), `trips/${TRIP}/members/u2`)));
  });
  test('after leaving, rejoining as a different member works', async () => {
    await joined('u1');
    await deleteDoc(doc(db('u1'), `trips/${TRIP}/members/u1`));
    await assertSucceeds(join('u1', 'mason'));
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
  test('member can set activity status with own memberId as updatedBy', async () => {
    await joined('u1', 'mason');
    await assertSucceeds(status('u1', { status: 'rescheduled', slotId: 'glacier-2', note: '停飛', updatedBy: 'mason' }));
  });
  test('cannot set updatedBy to another member', async () => {
    await joined('u1', 'mason');
    await assertFails(status('u1', { status: 'done', updatedBy: 'paul' }));
  });
  test('status must be one of the four values', async () => {
    await joined('u1', 'mason');
    await assertFails(status('u1', { status: 'maybe', updatedBy: 'mason' }));
  });
  test('non-member cannot write activity status', () => assertFails(status('u9', { status: 'done', updatedBy: 'paul' })));
  test('member can read activity statuses', async () => {
    await joined('u1');
    await assertSucceeds(getDoc(doc(db('u1'), `trips/${TRIP}/activityStatus/glacier`)));
  });
});
