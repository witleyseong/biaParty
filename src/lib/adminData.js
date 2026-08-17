import {
  collection,
  onSnapshot,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase.js';

export function subscribeInvitations(callback) {
  return onSnapshot(collection(db, 'invitations'), (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(items);
  });
}

export function subscribeResponses(callback) {
  return onSnapshot(collection(db, 'responses'), (snap) => {
    const items = {};
    snap.docs.forEach((d) => {
      items[d.id] = { id: d.id, ...d.data() };
    });
    callback(items);
  });
}

export async function loginExists(login, excludeId) {
  const q = query(collection(db, 'invitations'), where('login', '==', login));
  const snap = await getDocs(q);
  return snap.docs.some((d) => d.id !== excludeId);
}

export async function createInvitation(data) {
  return addDoc(collection(db, 'invitations'), {
    ...data,
    parentEmail: '',
    responded: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateInvitation(id, data) {
  return updateDoc(doc(db, 'invitations', id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteInvitation(id) {
  await deleteDoc(doc(db, 'invitations', id));
  try {
    await deleteDoc(doc(db, 'responses', id));
  } catch {
    // no response existed, nothing to delete
  }
}

export function generatePin() {
  return String(Math.floor(Math.random() * 10000)).padStart(4, '0');
}
