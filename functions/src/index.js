import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { logger } from 'firebase-functions';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { Resend } from 'resend';
import { buildGuestEmailHtml, buildAdminEmailHtml } from './email.js';

initializeApp();
const db = getFirestore();

const RESEND_API_KEY = defineSecret('RESEND_API_KEY');
const ADMIN_NOTIFICATION_EMAIL = defineSecret('ADMIN_NOTIFICATION_EMAIL');
const RESEND_FROM_EMAIL = defineSecret('RESEND_FROM_EMAIL');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_SANDWICH = ['Ham', 'Jam', 'Cheese'];
const VALID_BREAD = ['White Bread', 'Brown Bread'];
const VALID_CRISPS = ['Pom Bears', 'Wotsits', 'Quavers'];

function normalizeLogin(login) {
  return String(login || '').trim().toLowerCase();
}

function normalizePin(pin) {
  return String(pin || '').trim();
}

async function findInvitationByLoginPin(login, pin) {
  const snap = await db
    .collection('invitations')
    .where('login', '==', login)
    .where('pin', '==', pin)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return snap.docs[0];
}

function sanitizeInvitation(doc) {
  const data = doc.data();
  return {
    id: doc.id,
    childName: data.childName || '',
    parentName: data.parentName || '',
    dear: data.dear || '',
    venueName: data.venueName || '',
    partyDate: data.partyDate || '',
    partyTime: data.partyTime || '',
    partyAddress: data.partyAddress || '',
    lotsOfLove: data.lotsOfLove || '',
    rsvpText: data.rsvpText || '',
    rsvpBy: data.rsvpBy || '',
    parentEmail: data.parentEmail || '',
    responded: !!data.responded,
  };
}

export const getInvitation = onCall(async (request) => {
  const { login, pin } = request.data || {};

  if (!login || !pin) {
    throw new HttpsError('invalid-argument', 'Login and PIN are required.');
  }

  const normalizedLogin = normalizeLogin(login);
  const normalizedPin = normalizePin(pin);

  if (!/^\d{4}$/.test(normalizedPin)) {
    throw new HttpsError('not-found', 'We could not find an invitation with those details.');
  }

  const doc = await findInvitationByLoginPin(normalizedLogin, normalizedPin);
  if (!doc) {
    throw new HttpsError('not-found', 'We could not find an invitation with those details.');
  }

  const invitation = sanitizeInvitation(doc);

  const responseSnap = await db.collection('responses').doc(doc.id).get();
  const response = responseSnap.exists ? responseSnap.data() : null;

  return {
    invitation: { ...invitation, id: doc.id, login: normalizedLogin, pin: normalizedPin },
    response: response
      ? {
          attending: response.attending,
          sandwich: response.sandwich || null,
          bread: response.bread || null,
          crisps: response.crisps || null,
          allergies: response.allergies || '',
          parentEmail: response.parentEmail || '',
        }
      : null,
  };
});

export const submitRsvp = onCall(
  { secrets: [RESEND_API_KEY, ADMIN_NOTIFICATION_EMAIL, RESEND_FROM_EMAIL] },
  async (request) => {
    const {
      invitationId,
      login,
      pin,
      email,
      attending,
      sandwich,
      bread,
      crisps,
      allergies,
    } = request.data || {};

    if (!login || !pin) {
      throw new HttpsError('invalid-argument', 'Login and PIN are required.');
    }

    const trimmedEmail = typeof email === 'string' ? email.trim() : '';
    if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      throw new HttpsError('invalid-argument', 'Please provide a valid email address.');
    }

    if (typeof attending !== 'boolean') {
      throw new HttpsError('invalid-argument', 'Please let us know if your child will be attending.');
    }

    if (attending) {
      if (!VALID_SANDWICH.includes(sandwich)) {
        throw new HttpsError('invalid-argument', 'Please choose a sandwich option.');
      }
      if (!VALID_BREAD.includes(bread)) {
        throw new HttpsError('invalid-argument', 'Please choose a bread option.');
      }
      if (!VALID_CRISPS.includes(crisps)) {
        throw new HttpsError('invalid-argument', 'Please choose a crisps option.');
      }
    }

    const normalizedLogin = normalizeLogin(login);
    const normalizedPin = normalizePin(pin);

    const doc = await findInvitationByLoginPin(normalizedLogin, normalizedPin);
    if (!doc) {
      throw new HttpsError('not-found', 'We could not find an invitation with those details.');
    }

    if (invitationId && invitationId !== doc.id) {
      throw new HttpsError('permission-denied', 'This invitation does not match your login.');
    }

    const invitationData = doc.data();
    const normalizedEmail = trimmedEmail;
    const normalizedAllergies = allergies ? String(allergies).trim().slice(0, 1000) : '';

    const responseRef = db.collection('responses').doc(doc.id);
    const existing = await responseRef.get();

    const responsePayload = {
      invitationId: doc.id,
      childName: invitationData.childName,
      parentName: invitationData.parentName,
      parentEmail: normalizedEmail,
      attending,
      sandwich: attending ? sandwich : null,
      bread: attending ? bread : null,
      crisps: attending ? crisps : null,
      allergies: normalizedAllergies,
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (existing.exists) {
      await responseRef.set(responsePayload, { merge: true });
    } else {
      await responseRef.set({ ...responsePayload, submittedAt: FieldValue.serverTimestamp() });
    }

    await doc.ref.set(
      {
        parentEmail: normalizedEmail,
        responded: true,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    let emailSent = false;
    try {
      const resend = new Resend(RESEND_API_KEY.value());
      const fromEmail = RESEND_FROM_EMAIL.value();
      const adminEmail = ADMIN_NOTIFICATION_EMAIL.value();

      const submittedAtText = new Date().toLocaleString('en-GB', {
        dateStyle: 'long',
        timeStyle: 'short',
      });

      if (normalizedEmail) {
        await resend.emails.send({
          from: fromEmail,
          to: normalizedEmail,
          subject: "Bea's Birthday Party – Your Response Confirmation",
          html: buildGuestEmailHtml({
            dear: invitationData.dear,
            childName: invitationData.childName,
            attending,
            sandwich: responsePayload.sandwich,
            bread: responsePayload.bread,
            crisps: responsePayload.crisps,
            allergies: normalizedAllergies,
          }),
        });
        emailSent = true;
      }

      await resend.emails.send({
        from: fromEmail,
        to: adminEmail,
        subject: `New Response – ${invitationData.childName}`,
        html: buildAdminEmailHtml({
          childName: invitationData.childName,
          parentName: invitationData.parentName,
          parentEmail: normalizedEmail,
          attending,
          sandwich: responsePayload.sandwich,
          bread: responsePayload.bread,
          crisps: responsePayload.crisps,
          allergies: normalizedAllergies,
          submittedAtText,
        }),
      });
    } catch (err) {
      logger.error('Failed to send RSVP confirmation emails', err);
      if (normalizedEmail) emailSent = false;
    }

    return { success: true, emailSent, emailProvided: !!normalizedEmail };
  }
);
