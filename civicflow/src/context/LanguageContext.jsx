/**
 * CivicFlow — LanguageContext (bilingual EN/NP).
 * Swaps the document font stack (Inter ↔ Noto Sans Devanagari) and exposes
 * t(id) for the STRINGS dictionary plus pick() for {en,np} data fields.
 */

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { STRINGS, pick } from '../data/i18n.js';

const LanguageContext = createContext(null);

const LS_LANG = 'civicflow.lang';

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(LS_LANG) || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);
    try {
      localStorage.setItem(LS_LANG, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const value = useMemo(() => {
    const t = (key) => {
      const entry = STRINGS[key];
      if (!entry) return key;
      return pick(entry, lang);
    };
    return {
      lang,
      setLang,
      t,
      pick,
      isNp: lang === 'np',
    };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
};
