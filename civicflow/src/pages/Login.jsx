/**
 * CivicFlow — Login. Real Firebase SDK call (signInWithEmailAndPassword) when
 * real keys are configured; demo-mode mock session otherwise. Includes
 * password reset (sendPasswordResetEmail) and demo account quick-login.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import { Field } from '../components/common.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Login() {
  const { t } = useLanguage();
  const { signIn, resetPassword, signInAs, demoMode } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('demo.citizen@civicflow.local');
  const [password, setPassword] = useState('civicflow-demo');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const doLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  const doReset = async () => {
    setError(null);
    try {
      await resetPassword(email);
      setResetSent(true);
    } catch (err) {
      setError(err.message || 'Reset failed');
    }
  };

  return (
    <div className="auth-card">
      <h2>{t('authLoginTitle')}</h2>
      <p className="auth-sub">{t('authLoginSub')}</p>

      <form onSubmit={doLogin} noValidate>
        <Field label={t('authEmail')} htmlFor="login-email" error={error}>
          <input id="login-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label={t('authPassword')} htmlFor="login-password">
          <input id="login-password" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>

        <div className="row row--between mb-2" style={{ gap: 8 }}>
          <button type="button" className="btn btn--ghost btn--sm" onClick={doReset} aria-label={t('authForgot')}>
            {t('authForgot')}
          </button>
          {resetSent && <span className="pill pill--resolved">{t('authResetSent')}</span>}
        </div>

        <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={busy}>
          {busy ? t('loading') : <><Icon name="login" size={17} /> {t('login')}</>}
        </button>
      </form>

      <div className="divider" />

      {demoMode && (
        <div className="stack" style={{ gap: 'var(--sp-2)' }}>
          <button className="btn btn--secondary btn--block" onClick={() => { signInAs('citizen'); navigate('/'); }}>
            <Icon name="user" size={16} /> {t('authDemoCitizen')}
          </button>
          <button className="btn btn--government btn--block" onClick={() => { signInAs('official'); navigate('/gov'); }}>
            <Icon name="shield" size={16} /> {t('authDemoOfficial')}
          </button>
        </div>
      )}

      <p className="text-center meta mt-3">
        {t('authNoAccount')}{' '}
        <Link to="/signup">{t('authCreateAccount')}</Link>
      </p>
    </div>
  );
}
