/**
 * CivicFlow — AuthContext (Firebase auth scaffolding, no real keys).
 *
 * - When firebaseConfig contains placeholders ("YOUR_…") the app runs in
 *   DEMO MODE: a mock session (clearly labelled) so the whole platform is
 *   navigable today. A banner explains how to go live.
 * - When real Firebase keys are pasted into services/firebase.js,
 *   DEMO MODE turns off automatically and the REAL SDK calls are used:
 *   createUserWithEmailAndPassword, signInWithEmailAndPassword,
 *   onAuthStateChanged, sendPasswordResetEmail, signOut, updateProfile,
 *   sendEmailVerification — the logic is identical either way.
 *
 * Nagrikta/government-ID upload is handled by the Signup page (file input →
 * file reference stored in app state); encrypted storage + verification
 * backend is out of scope for this pass (stub).
 */

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { isFirebasePlaceholder, firebaseEnabled, initFirebase, firebaseAuthApi } from '../services/firebase.js';
import { SEED_PROFILE, SEED_OFFICIAL_PROFILE } from '../data/seed.js';
import { toast } from '../components/Toast.jsx';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase.js';
import { uploadToCloudinary } from '../utils/uploadToCloudinary.js'; // added

const AuthContext = createContext(null);
const LS_SESSION = 'civicflow.session.v1';

const DEMO_CITIZEN = {
  uid: 'demo-citizen',
  email: SEED_PROFILE.email,
  emailVerified: true,
  displayName: 'Sita Sharma',
  role: 'citizen',
  demo: true,
};
const DEMO_OFFICIAL = {
  uid: 'demo-official',
  email: SEED_OFFICIAL_PROFILE.email,
  emailVerified: true,
  displayName: 'Rajan Thapa',
  role: 'official',
  demo: true,
};

function readSession() {
  try {
    const raw = localStorage.getItem(LS_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingEmail, setPendingEmail] = useState(null);
  const [verificationPending, setVerificationPending] = useState(false);

  // fix: call the helpers (they're functions)
  const demoMode = isFirebasePlaceholder();

  // Subscribe to real Firebase auth state when real keys are present.
  useEffect(() => {
    let unsubscribe = () => { };
    let mounted = true;

    (async () => {
      if (!firebaseEnabled()) {
        setLoading(false);
        return;
      }

      const f = await initFirebase();
      if (!f) {
        setLoading(false);
        return;
      }

      // firebaseAuthApi.onAuthStateChanged returns an unsubscribe function
      unsubscribe = firebaseAuthApi.onAuthStateChanged(async (user) => {
        if (!mounted) return;
        setFirebaseUser(user);
        setLoading(false);
        if (user) {
          setUser({
            uid: user.uid,
            email: user.email,
            emailVerified: user.emailVerified,
            displayName: user.displayName || '',
            role: 'citizen',
            firebase: true,
          });
          try {
            await setDoc(
              doc(db, 'users', user.uid),
              {
                uid: user.uid,
                email: user.email || null,
                displayName: user.displayName || null,
                photoURL: user.photoURL || null,
                lastSeen: serverTimestamp(),
              },
              { merge: true }
            );
          } catch (err) {
            console.warn('Failed to upsert user document', err);
          }
        } else {
          setUser(null);
        }
      });
    })();

    return () => {
      mounted = false;
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const persist = useCallback((u) => {
    setUser(u);
    try {
      if (u) localStorage.setItem(LS_SESSION, JSON.stringify(u));
      else localStorage.removeItem(LS_SESSION);
    } catch {
      /* ignore */
    }
  }, []);

  // add/replace signUp helper
  const signUp = async ({ name, email, password, idFile } = {}) => {
    if (!email || !password) throw new Error('Missing email or password');
    const e = String(email).trim();
    const p = String(password);

    try {
      const credential = await firebaseAuthApi.createUserWithEmailAndPassword(e, p);
      const fbUser = credential?.user;

      // upload ID file to Cloudinary (optional)
      let idDocumentURL = null;
      if (idFile) {
        try {
          const uploadRes = await uploadToCloudinary(idFile);
          // uploadRes expected { url, public_id } from your API
          idDocumentURL = uploadRes?.url || uploadRes?.secure_url || null;
        } catch (err) {
          console.warn('ID file upload failed', err);
        }
      }

      // upsert user document with idDocumentURL instead of using photoURL
      if (fbUser) {
        try {
          await setDoc(
            doc(db, 'users', fbUser.uid),
            {
              uid: fbUser.uid,
              email: fbUser.email || null,
              displayName: name || fbUser.displayName || null,
              photoURL: null,
              idDocumentURL: idDocumentURL,
              createdAt: serverTimestamp(),
              lastSeen: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (err) {
          console.warn('Failed to create user doc', err);
        }
      }

      return credential;
    } catch (err) {
      throw err;
    }
  };

  /** Real SDK call — works the moment real keys are configured. */
  const signIn = useCallback(
    async (email, password) => {
      if (demoMode) {
        const demoUser = { ...DEMO_CITIZEN, email };
        persist(demoUser);
        return { ok: true, demo: true };
      }
      await firebaseAuthApi.signInWithEmailAndPassword(email, password);
      return { ok: true };
    },
    [demoMode, persist]
  );

  const signInAs = useCallback(
    (role) => {
      const demoUser = role === 'official' ? DEMO_OFFICIAL : DEMO_CITIZEN;
      persist(demoUser);
      toast(role === 'official' ? 'Signed in as demo government official' : 'Signed in as demo citizen', 'success');
      return demoUser;
    },
    [persist]
  );

  /** Real SDK call. */
  const resetPassword = useCallback(
    async (email) => {
      if (demoMode) return { ok: true, demo: true };
      await firebaseAuthApi.sendPasswordResetEmail(email);
      return { ok: true };
    },
    [demoMode]
  );

  /** Real SDK call. */
  const signOut = useCallback(async () => {
    if (demoMode) {
      persist(null);
      setVerificationPending(false);
      return;
    }
    await firebaseAuthApi.signOut();
    persist(null);
  }, [demoMode, persist]);

  const value = useMemo(
    () => ({
      user,
      firebaseUser,
      loading,
      demoMode,
      pendingEmail,
      verificationPending,
      setVerificationPending,
      signUp,
      signIn,
      signInAs,
      signOut,
      resetPassword,
      isVerified: !!user && user.emailVerified !== false,
      isOfficial: user?.role === 'official',
      isModerator: user?.role === 'moderator',
      profile: user?.role === 'official' ? SEED_OFFICIAL_PROFILE : SEED_PROFILE,
    }),
    [user, firebaseUser, loading, demoMode, pendingEmail, verificationPending, signUp, signIn, signInAs, signOut, resetPassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
