/**
 * CivicFlow — Signup. Includes the Nagrikta/government-ID upload step (file
 * input → reference stored in app state; encrypted storage/verification is a
 * stub). Uses the real createUserWithEmailAndPassword + sendEmailVerification
 * SDK calls when Firebase is configured; demo mock otherwise.
 */

import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import { Field } from '../components/common.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { firebaseAuthApi } from '../services/firebase.js';

const MAX_ID_SIZE = 5 * 1024 * 1024;

export default function Signup() {
  const { t } = useLanguage();
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const idInputRef = useRef(null);

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', terms: false });
  const [idFile, setIdFile] = useState(null);
  const [idError, setIdError] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const onIdFile = (list) => {
    const f = list?.[0];
    if (!f) return;
    if (!/^(image\/(jpeg|png)|application\/pdf)$/.test(f.type) || f.size > MAX_ID_SIZE) {
      setIdError('Only JPG/PNG/PDF up to 5 MB are accepted.');
      setIdFile(null);
      return;
    }
    setIdError(null);
    setIdFile(f);
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = t('authNameError');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t('authEmailError');
    if (form.password.length < 8) e.password = t('authPasswordError');
    if (form.password !== form.confirm) e.confirm = t('authPasswordError');
    if (!form.terms) e.terms = t('authTermsError');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  async function handleSubmit(e) {
    e.preventDefault();

    // extract plain strings from your form state/inputs
    const email = form.email?.trim(); // or e.target.email.value
    const password = form.password;

    if (!email || !password) {
      toast('Please provide email and password');
      return;
    }

    try {
      // IMPORTANT: pass (email, password) — not an object
      const userCredential = await firebaseAuthApi.createUserWithEmailAndPassword(email, password);
      // optionally handle userCredential.user...
      toast('Signup successful');
    } catch (err) {
      console.error('Signup error', err);
      toast(err.message || 'Signup failed');
    }
  }

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      await signUp({ name: form.name, email: form.email, password: form.password, idFile });
      navigate('/verify-pending');
    } catch (err) {
      setErrors((e) => ({ ...e, email: err.message || 'Signup failed' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>{t('authSignupTitle')}</h2>
      <p className="auth-sub">{t('authSignupSub')}</p>

      <form onSubmit={submit} noValidate>
        <Field label={t('authName')} htmlFor="su-name" error={errors.name}>
          <input id="su-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} />
        </Field>
        <Field label={t('authEmail')} htmlFor="su-email" error={errors.email}>
          <input id="su-email" className="input" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!errors.email} />
        </Field>
        <div className="grid">
          <div className="col-6">
            <Field label={t('authPassword')} htmlFor="su-pass" error={errors.password}>
              <input id="su-pass" className="input" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} aria-invalid={!!errors.password} />
            </Field>
          </div>
          <div className="col-6">
            <Field label={t('authConfirmPassword')} htmlFor="su-pass2" error={errors.confirm}>
              <input id="su-pass2" className="input" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} aria-invalid={!!errors.confirm} />
            </Field>
          </div>
        </div>

        <Field label={t('authNagriktaStep')} hint={t('authNagriktaHint')} error={idError}>
          <div
            className="upload-zone"
            style={{ minHeight: 96, padding: 'var(--sp-4)' }}
            role="button"
            tabIndex={0}
            onClick={() => idInputRef.current?.click()}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && idInputRef.current?.click()}
          >
            {idFile ? (
              <>
                <Icon name="checkCircle" size={26} style={{ color: 'var(--color-success)' }} />
                <b>{t('authNagriktaDone')} {idFile.name}</b>
                <span className="meta">{(idFile.size / 1024).toFixed(0)} KB</span>
              </>
            ) : (
              <>
                <Icon name="upload" size={26} style={{ color: 'var(--color-citizen)' }} />
                <b>{t('authNagriktaUpload')}</b>
                <span className="meta">JPG/PNG/PDF · max 5 MB</span>
              </>
            )}
          </div>
          <input ref={idInputRef} type="file" accept="image/jpeg,image/png,application/pdf" className="sr-only" onChange={(e) => onIdFile(e.target.files)} />
          {!idFile && (
            <button type="button" className="btn btn--ghost btn--sm mt-1" onClick={() => { setIdFile(null); }}>
              {t('authNagriktaSkip')}
            </button>
          )}
        </Field>

        <label className="checkbox-row">
          <input type="checkbox" checked={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.checked })} aria-invalid={!!errors.terms} />
          <span>{t('authTerms')}</span>
        </label>
        {errors.terms && <p className="field__error" role="alert">{errors.terms}</p>}

        <button className="btn btn--primary btn--lg btn--block mt-2" type="submit" disabled={busy}>
          {busy ? t('loading') : <><Icon name="user" size={17} /> {t('authCreateAccount')}</>}
        </button>
      </form>

      <p className="text-center meta mt-3">
        {t('authLoginTitle')}? <Link to="/login">{t('login')}</Link>
      </p>
    </div>
  );
}
