/**
 * CivicFlow — Verification-Pending. Shown after signup: prompts the user to
 * confirm their email (demo mode simulates the pending state). Includes
 * resend-verification and "I have verified — continue" actions.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function VerifyPending() {
  const { t } = useLanguage();
  const { pendingEmail, setVerificationPending, signInAs, demoMode } = useAuth();
  const navigate = useNavigate();
  const [resent, setResent] = useState(false);

  const continueFlow = () => {
    setVerificationPending(false);
    signInAs('citizen');
    navigate('/');
  };

  return (
    <div className="auth-card text-center">
      <span className="verify-pending-icon">
        <Icon name="bellRing" size={34} />
      </span>
      <h2>{t('authVerifyTitle')}</h2>
      <p className="text-secondary">
        {t('authVerifyBody')}
        {pendingEmail && (
          <>
            {' '}
            <b>{pendingEmail}</b>
          </>
        )}
      </p>

      <div className="card card--flat mt-3" style={{ background: 'var(--surface-2)', textAlign: 'left' }}>
        <div className="meta" style={{ fontWeight: 'var(--fw-semibold)', marginBottom: 4 }}>
          <Icon name="shield" size={13} /> {t('pfVerificationStatus')}
        </div>
        <span className="pill pill--review"><Icon name="clock" size={12} /> {t('imPendingVerification')}</span>
        <p className="meta mt-1" style={{ marginBottom: 0 }}>
          {t('pfVerifiedCitizen')} status unlocks after email + {t('authNagriktaStep')} verification.
        </p>
      </div>

      <button
        className="btn btn--secondary btn--block mt-3"
        onClick={() => {
          setResent(true);
          setTimeout(() => setResent(false), 2600);
        }}
      >
        {resent ? <><Icon name="checkCircle" size={16} /> {t('authResent')}</> : <><Icon name="send" size={16} /> {t('authResend')}</>}
      </button>

      <button className="btn btn--primary btn--block mt-2" onClick={continueFlow}>
        <Icon name="check" size={16} /> {t('authCheckStatus')}
      </button>

      <p className="meta mt-3" style={{ marginBottom: 0 }}>
        {demoMode && (
          <span className="pill pill--review" style={{ display: 'inline-block' }}>Demo mode — verification simulated</span>
        )}{' '}
        <Link to="/login">{t('login')}</Link>
      </p>
    </div>
  );
}
