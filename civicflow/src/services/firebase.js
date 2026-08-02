/**
 * CivicFlow — Firebase initialization (AUTH SCAFFOLDING ONLY).
 *
 * ⚠️  PLACEHOLDER CONFIG — NO REAL KEYS.
 * ---------------------------------------------------------------------------
 * To go live, paste your real Firebase web config below (or export the same
 * variables in .env as REACT_APP_FIREBASE_*). The moment the values below stop
 * containing the placeholder marker "YOUR_", AuthContext switches from demo
 * mode to real Firebase Authentication — no other code changes needed.
 *
 * Real SDK calls used once live:
 *   signInWithEmailAndPassword / createUserWithEmailAndPassword /
 *   onAuthStateChanged / sendPasswordResetEmail / signOut / updateProfile
 *   (all imported from "firebase/auth" and used in context/AuthContext.jsx)
 * ---------------------------------------------------------------------------
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword as fbSignInWithEmailAndPassword,
  createUserWithEmailAndPassword as fbCreateUserWithEmailAndPassword,
  onAuthStateChanged as fbOnAuthStateChanged,
  signOut as fbSignOut,
  sendPasswordResetEmail as fbSendPasswordResetEmail,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// debug: verify env values loaded
console.log('VITE_FIREBASE_API_KEY:', import.meta.env.VITE_FIREBASE_API_KEY);
console.log('VITE_FIREBASE_AUTH_DOMAIN:', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN);

export function isFirebasePlaceholder() {
  const key = import.meta.env.VITE_FIREBASE_API_KEY || '';
  return !key || key.startsWith('FIREBASE_') || key.includes('PLACEHOLDER');
}

export function firebaseEnabled() {
  return !isFirebasePlaceholder();
}

let app = null;
let auth = null;
let db = null;
let storage = null;
let analytics = null;

export function initFirebase() {
  if (!firebaseEnabled()) return null;
  if (app) return { app, auth, db, storage, analytics };

  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    analytics =
      typeof window !== 'undefined' && import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
        ? getAnalytics(app)
        : null;
    return { app, auth, db, storage, analytics };
  } catch (e) {
    console.warn('initFirebase failed', e);
    return null;
  }
}

// ensure init runs once so `auth` is present for synchronous onAuthStateChanged
if (firebaseEnabled()) initFirebase();

export { auth, db, storage, analytics };

export const firebaseAuthApi = {
  async signInWithEmailAndPassword(email, password) {
    if (!firebaseEnabled()) throw new Error('Firebase not enabled');
    initFirebase();
    return fbSignInWithEmailAndPassword(auth, email, password);
  },
  async createUserWithEmailAndPassword(email, password) {
    if (!firebaseEnabled()) throw new Error('Firebase not enabled');
    initFirebase();
    return fbCreateUserWithEmailAndPassword(auth, email, password);
  },
  onAuthStateChanged(callback) {
    if (!firebaseEnabled()) return () => { };
    initFirebase();
    return fbOnAuthStateChanged(auth, callback);
  },
  async signOut() {
    if (!firebaseEnabled()) return;
    initFirebase();
    return fbSignOut(auth);
  },
  async sendPasswordResetEmail(email) {
    if (!firebaseEnabled()) throw new Error('Firebase not enabled');
    initFirebase();
    return fbSendPasswordResetEmail(auth, email);
  },
  async updateProfile(profile) {
    if (!firebaseEnabled()) throw new Error('Firebase not enabled');
    initFirebase();
    return fbUpdateProfile(auth.currentUser, profile);
  },
};
