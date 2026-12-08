/**
 * Seeds a trip's shared Firestore docs from a local, gitignored file.
 *   npm run seed -- --trip nz-2027 [--emulator] [--file path/to/details.json]
 * Reads private/<tripId>.details.json (shape: private/example.details.json).
 * Production needs GOOGLE_APPLICATION_CREDENTIALS pointing at a service-account key.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { cert, initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { parseInviteCode } from '../src/lib/session';
import { loadTrip } from '../src/trips/registry';

const { values } = parseArgs({ options: { trip: { type: 'string' }, emulator: { type: 'boolean', default: false }, project: { type: 'string' }, file: { type: 'string' } } });
const tripId = values.trip;
if (!tripId) throw new Error('usage: npm run seed -- --trip <tripId> [--emulator] [--project <id>]');
const trip = await loadTrip(tripId);
if (!trip) throw new Error(`unknown trip ${tripId}`);

const file = values.file ? resolve(values.file) : resolve('private', `${tripId}.details.json`);
const { joinCode: rawCode, ...details } = JSON.parse(readFileSync(file, 'utf8')) as { joinCode?: string } & Record<string, unknown>;
const parsed = rawCode ? parseInviteCode(rawCode) : null;
if (!parsed || parsed.tripId !== tripId) {
  throw new Error(`${file}: joinCode must start with ${trip.invitePrefix} followed by 2–12 letters/digits`);
}
const joinCode = parsed.code;

if (values.emulator) process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
const projectId = values.project ?? (values.emulator ? 'demo-nz-2027' : process.env.GCLOUD_PROJECT);
const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
initializeApp(
  values.emulator
    ? { projectId }
    : { projectId, credential: credPath ? cert(JSON.parse(readFileSync(credPath, 'utf8'))) : applicationDefault() },
);
const db = getFirestore();

await db.doc(`trips/${tripId}`).set({ memberIds: trip.members.map((x) => x.id), adminMemberIds: ['paul'] }, { merge: true });
await db.doc(`trips/${tripId}/private/joinCode`).set({ code: joinCode });
await db.doc(`trips/${tripId}/private/details`).set(details);
console.log(`seeded trips/${tripId} (${values.emulator ? 'emulator' : projectId}); join code ${trip.invitePrefix}${'•'.repeat(joinCode.length - trip.invitePrefix.length)}`);
