/**
 * Publishes firestore.rules through the Admin SDK (Firebase Rules API). The Firebase CLI
 * also probes the Service Usage API first, which the default Admin SDK service account
 * may not be allowed to call; this path needs only the Rules permissions it already has.
 *   GOOGLE_APPLICATION_CREDENTIALS=sa.json npx tsx scripts/deploy-rules.ts --project <id>
 */
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { cert, initializeApp } from 'firebase-admin/app';
import { getSecurityRules } from 'firebase-admin/security-rules';

const { values } = parseArgs({ options: { project: { type: 'string' } } });
const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!values.project || !credPath) throw new Error('usage: GOOGLE_APPLICATION_CREDENTIALS=… tsx scripts/deploy-rules.ts --project <id>');

initializeApp({ projectId: values.project, credential: cert(JSON.parse(readFileSync(credPath, 'utf8'))) });
const ruleset = await getSecurityRules().releaseFirestoreRulesetFromSource(readFileSync('firestore.rules', 'utf8'));
console.log(`released Firestore rules ${ruleset.name} to ${values.project}`);
