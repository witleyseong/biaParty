// Optional helper to create one sample invitation for local testing.
//
// Usage:
//   1. In Firebase Console, generate a service account key:
//      Project Settings -> Service Accounts -> Generate new private key
//   2. Save it locally (do NOT commit it) and run, from the functions/ directory:
//        GOOGLE_APPLICATION_CREDENTIALS="/path/to/key.json" node scripts/seed.js
//
// This creates one invitation:
//   Child: Bella, Parent: Sarah Smith, Login: sarah, PIN: 1234
// parentEmail is intentionally left empty — the parent supplies it on RSVP.

import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

initializeApp({ credential: applicationDefault() });
const db = getFirestore();

async function seed() {
  await db.collection('invitations').add({
    childName: 'Bella',
    parentName: 'Sarah Smith',
    login: 'sarah',
    pin: '1234',
    parentEmail: '',
    dear: 'Sarah',
    venueName: 'Jungle Kingdom',
    partyDate: '2026-09-20',
    partyTime: '14:00',
    partyAddress: 'Unit 9, Groundwell Industrial Estate, Swindon, SN25 5AY',
    lotsOfLove: 'Bia',
    rsvpText: '',
    rsvpBy: '2026-09-10',
    responded: false,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  console.log('Seeded one sample invitation (login: sarah, pin: 1234).');
}

seed().then(() => process.exit(0));
