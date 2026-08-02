/**
 * CivicFlow — DraftContext (additive to the brief's structure; not in §8.2).
 * Holds the Raise Your Voice wizard draft (type → describe → location →
 * review) with localStorage persistence so steps survive navigation, with an
 * offline-draft indicator (per §8.5 lifecycle handling).
 */

import { createContext, useContext, useMemo, useState, useCallback } from 'react';

const LS_DRAFT = 'civicflow.draft.v1';
const emptyDraft = () => ({
  type: null,
  title: '',
  description: '',
  priority: 'medium',
  dateTime: '',
  files: [], // { name, size, type, url (object URL or placeholder) }
  location: null, // { lat, lng, place, district, municipality, ward }
  privacy: 'exact', // default per category set in the location step
  consent: false,
});

function readDraft() {
  try {
    const raw = localStorage.getItem(LS_DRAFT);
    return raw ? { ...emptyDraft(), ...JSON.parse(raw) } : emptyDraft();
  } catch {
    return emptyDraft();
  }
}

const DraftContext = createContext(null);

export function DraftProvider({ children }) {
  const [draft, setDraftState] = useState(readDraft);

  const setDraft = useCallback((patch) => {
    setDraftState((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(LS_DRAFT, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const resetDraft = useCallback(() => {
    const fresh = emptyDraft();
    setDraftState(fresh);
    try {
      localStorage.removeItem(LS_DRAFT);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(
    () => ({
      draft,
      setDraft,
      resetDraft,
      hasDraft: !!draft.type || draft.title.length > 0 || !!draft.location,
      draftSaved: true,
    }),
    [draft, setDraft, resetDraft]
  );

  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export const useDraft = () => {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error('useDraft must be used inside DraftProvider');
  return ctx;
};
