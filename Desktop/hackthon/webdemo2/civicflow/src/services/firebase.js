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

import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  sendEmailVerification,
} from 'firebase/auth';
import { getEnv } from './env.js';

// ── Paste your real Firebase project config here ──────────────────────────
// Values are also overridable via .env (REACT_APP_FIREBASE_*).
export const firebaseConfig = {
  apiKey: getEnv('REACT_APP_FIREBASE_API_KEY', 'YOUR_FIREBASE_API_KEY'),                 // ← replace
  authDomain: getEnv('REACT_APP_FIREBASE_AUTH_DOMAIN', 'YOUR_FIREBASE_AUTH_DOMAIN'),     // ← replace
  projectId: getEnv('REACT_APP_FIREBASE_PROJECT_ID', 'YOUR_FIREBASE_PROJECT_ID'),        // ← replace
  storageBucket: getEnv('REACT_APP_FIREBASE_STORAGE_BUCKET', 'YOUR_FIREBASE_STORAGE_BUCKET'), // ← replace
  messagingSenderId: getEnv('REACT_APP_FIREBASE_SENDER_ID', 'YOUR_FIREBASE_SENDER_ID'),  // ← replace
  appId: getEnv('REACT_APP_FIREBASE_APP_ID', 'YOUR_FIREBASE_APP_ID'),                    // ← replace
};
// ── /end placeholder ───────────────────────────────────────────────────────

/** True while placeholder keys are in place → app runs in demo auth mode. */
export const isFirebasePlaceholder = Object.values(firebaseConfig).some(
  (v) => typeof v === 'string' && v.startsWith('YOUR_')
);

export const firebaseEnabled = !isFirebasePlaceholder;

let auth = null;
let app = null;

export function initFirebase() {
  if (!firebaseEnabled) return null;
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0];
  }
  auth = getAuth(app);
  return auth;
}

export function getFirebaseAuth() {
  if (!auth) initFirebase();
  return auth;
}

// Re-export the real SDK functions so AuthContext can call them directly.
export const firebaseAuthApi = {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  sendEmailVerification,
  getAuth,
};
