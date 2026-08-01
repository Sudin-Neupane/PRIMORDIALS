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

  const demoMode = isFirebasePlaceholder;

  // Subscribe to real Firebase auth state when real keys are present.
  useEffect(() => {
    if (!firebaseEnabled) {
      setLoading(false);
      return;
    }
    const auth = initFirebase();
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = firebaseAuthApi.onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      setLoading(false);
      if (fbUser) {
        setUser({
          uid: fbUser.uid,
          email: fbUser.email,
          emailVerified: fbUser.emailVerified,
          displayName: fbUser.displayName || '',
          role: 'citizen',
          firebase: true,
        });
      } else {
        setUser(null);
      }
    });
    return unsub;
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

  /** Real SDK call — works the moment real keys are configured. */
  const signUp = useCallback(
    async ({ name, email, password, idFile }) => {
      if (demoMode) {
        const demoUser = { ...DEMO_CITIZEN, displayName: name, email, signup: true };
        persist(demoUser);
        setPendingEmail(email);
        setVerificationPending(true); // demo: simulate verification-pending screen
        return { ok: true, demo: true, idFile: idFile ? { name: idFile.name, size: idFile.size } : null };
      }
      const auth = initFirebase();
      const cred = await firebaseAuthApi.createUserWithEmailAndPassword(auth, email, password);
      if (name) await firebaseAuthApi.updateProfile(cred.user, { displayName: name });
      await firebaseAuthApi.sendEmailVerification(cred.user);
      setPendingEmail(email);
      setVerificationPending(true);
      // ID file reference stored in app state (encrypted storage = stub)
      return { ok: true, demo: false, idFile: idFile ? { name: idFile.name, size: idFile.size } : null };
    },
    [demoMode, persist]
  );

  /** Real SDK call. */
  const signIn = useCallback(
    async (email, password) => {
      if (demoMode) {
        const demoUser = { ...DEMO_CITIZEN, email };
        persist(demoUser);
        return { ok: true, demo: true };
      }
      const auth = initFirebase();
      await firebaseAuthApi.signInWithEmailAndPassword(auth, email, password);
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
      const auth = initFirebase();
      await firebaseAuthApi.sendPasswordResetEmail(auth, email);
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
    const auth = initFirebase();
    await firebaseAuthApi.signOut(auth);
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
