/**
 * CivicFlow — Profile & Settings: tabs (Profile / Settings / Notifications /
 * Badges / Security), personal info form, stats (Reports/Resolved/Points),
 * level + reputation label, Badges Earned grid with View All Badges link,
 * BadgeGallery + NCRSPanel from the Badges tab.
 */

import { useState } from 'react';
import { Icon } from '../components/icons.jsx';
import { Field, ToggleRow, VerifyBadge } from '../components/common.jsx';
import { useReports } from '../context/ReportContext.jsx';
import BadgeGallery from '../components/BadgeGallery.jsx';
import NCRSPanel from '../components/NCRSPanel.jsx';
import BadgeIcon from '../components/BadgeIcon.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { CORE_BADGES, BADGE_LEVELS } from '../data/badges.js';
import { toast } from '../components/Toast.jsx';

const TABS = [
  { id: 'profile', key: 'pfProfile', icon: 'user' },
  { id: 'settings', key: 'pfSettings', icon: 'settings' },
  { id: 'notifications', key: 'pfNotifications', icon: 'bell' },
  { id: 'badges', key: 'pfBadges', icon: 'award' },
  { id: 'security', key: 'pfSecurity', icon: 'lock' },
];

export default function ProfileSettings() {
  const { t, lang, pick } = useLanguage();
  const { profile, user } = useAuth();
  const { myReports, reports } = useReports();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: pick(profile.name, 'en'), email: profile.email, phone: '', district: 'Kathmandu' });
  const [prefs, setPrefs] = useState(() => {
    try {
      return { reports: true, tracked: true, reactions: true, news: true, urgent: true, ...JSON.parse(localStorage.getItem('civicflow.notifprefs') || '{}') };
    } catch {
      return { reports: true, tracked: true, reactions: true, news: true, urgent: true };
    }
  });
  const updatePref = (k, v) => {
    setPrefs((p) => {
      const next = { ...p, [k]: v };
      try {
        localStorage.setItem('civicflow.notifprefs', JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const earned = CORE_BADGES.filter((b) => profile.earnedBadgeLevels?.[b.id]);
  const resolved = myReports.filter((r) => r.status === 'resolved').length;
  const levelMeta = BADGE_LEVELS.find((l) => l.id === profile.level) || BADGE_LEVELS[0];

  return (
    <>
      <header className="card row row--wrap" style={{ gap: 16, alignItems: 'center' }}>
        <span className="avatar avatar--lg" aria-hidden="true">{(user?.displayName || profile.name.en).slice(0, 1)}</span>
        <div className="grow" style={{ minWidth: 220 }}>
          <h1 className="h3">{user?.displayName || pick(profile.name, lang)}</h1>
          <div className="row row--wrap" style={{ gap: 8 }}>
            <span className="pill" style={{ background: `${levelMeta.color}22`, color: levelMeta.color, border: `1px solid ${levelMeta.color}66` }}>
              <Icon name="star" size={13} /> {t('pfLevel')}: {levelMeta.en} ({levelMeta.enLabel})
            </span>
            <VerifyBadge role={user?.role === 'official' ? 'official' : 'citizen'} />
          </div>
          <div className="row mt-1" style={{ gap: 16 }}>
            <span className="meta"><b>{myReports.length}</b> {t('pfStatsReports')}</span>
            <span className="meta"><b>{resolved}</b> {t('pfStatsResolved')}</span>
            <span className="meta"><b>{profile.points.toLocaleString()}</b> {t('pfStatsPoints')}</span>
          </div>
        </div>
        <div aria-label={t('pfBadgesEarned')} style={{ textAlign: 'right' }}>
          <div className="meta mb-1"><b>{earned.length}</b> {t('pfBadgesEarned')}</div>
          <div className="mini-badges" style={{ gridTemplateColumns: 'repeat(6, 44px)', justifyContent: 'flex-end' }}>
            {earned.slice(0, 6).map((b) => (
              <span key={b.id} title={pick(b, 'en')}>
                <BadgeIcon id={b.id} level={profile.earnedBadgeLevels[b.id]} size="xs" />
              </span>
            ))}
          </div>
          <button className="btn btn--ghost btn--sm mt-1" onClick={() => setTab('badges')}>
            {t('pfViewAllBadges')} <Icon name="chevronRight" size={13} />
          </button>
        </div>
      </header>

      <div className="tabs" role="tablist" aria-label="Profile settings">
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} className={`tab-btn ${tab === x.id ? 'active' : ''}`} onClick={() => setTab(x.id)}>
            <Icon name={x.icon} size={16} /> {t(x.key)}
          </button>
        ))}
      </div>

      <div className="mt-2">
        {tab === 'profile' && (
          <div className="card" style={{ maxWidth: 640 }}>
            <h2 className="h4 mb-3">{t('pfPersonalInfo')}</h2>
            <div className="grid">
              <div className="col-6">
                <Field label={t('pfFullName')} htmlFor="pf-name">
                  <input id="pf-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </Field>
              </div>
              <div className="col-6">
                <Field label={t('pfEmail')} htmlFor="pf-email">
                  <input id="pf-email" className="input" type="email" value={form.email} disabled />
                </Field>
              </div>
              <div className="col-6">
                <Field label={t('pfPhone')} htmlFor="pf-phone">
                  <input id="pf-phone" className="input" type="tel" value={form.phone} placeholder="+977-9…" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </Field>
              </div>
              <div className="col-6">
                <Field label={t('pfDistrict')} htmlFor="pf-district">
                  <select id="pf-district" className="select" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
                    {['Kathmandu', 'Kaski', 'Jhapa', 'Lalitpur', 'Bhaktapur', 'Sindhupalchok', 'Rasuwa', 'Baglung', 'Tanahun', 'Dolakha'].map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
            <div className="card card--flat" style={{ background: 'var(--surface-2)' }}>
              <div className="meta" style={{ fontWeight: 'var(--fw-bold)' }}>{t('pfVerificationStatus')}</div>
              <div className="row mt-1" style={{ gap: 8 }}>
                <VerifyBadge role={user?.role === 'official' ? 'official' : 'citizen'} />
                <span className="meta">{t('pfVerifiedCitizen')} — Nagrikta #••••••2041</span>
              </div>
            </div>
            <button className="btn btn--primary mt-2" onClick={() => toast(t('pfSavedChanges'), 'success')}>
              {t('save')}
            </button>
          </div>
        )}

        {tab === 'settings' && (
          <div className="card" style={{ maxWidth: 640 }}>
            <h2 className="h4 mb-2">{t('pfLanguage')}</h2>
            <div className="row mb-3">
              <div className="lang-switch">
                <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
                <button type="button" aria-pressed={lang === 'np'} onClick={() => setLang('np')}>नेपाली</button>
              </div>
            </div>
            <div className="card card--flat" style={{ background: 'var(--surface-2)' }}>
              <p className="meta" style={{ margin: 0 }}>Region: Nepal (Asia/Kathmandu) · Timezone: UTC+05:45</p>
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="card" style={{ maxWidth: 640 }}>
            <h2 className="h4 mb-2">{t('pfNotificationSettings')}</h2>
            <ToggleRow id="n1" label={t('pfNotifReports')} checked={prefs.reports} onChange={(v) => updatePref('reports', v)} />
            <ToggleRow id="n2" label={t('pfNotifTracked')} checked={prefs.tracked} onChange={(v) => updatePref('tracked', v)} />
            <ToggleRow id="n3" label={t('pfNotifReactions')} checked={prefs.reactions} onChange={(v) => updatePref('reactions', v)} />
            <ToggleRow id="n4" label={t('pfNotifNews')} checked={prefs.news} onChange={(v) => updatePref('news', v)} />
            <ToggleRow id="n5" label={t('pfNotifUrgent')} checked={prefs.urgent} onChange={(v) => updatePref('urgent', v)} />
          </div>
        )}

        {tab === 'badges' && (
          <div className="stack">
            <NCRSPanel />
            <BadgeGallery />
          </div>
        )}

        {tab === 'security' && (
          <div className="card" style={{ maxWidth: 640 }}>
            <h2 className="h4 mb-3">{t('pfChangePassword')}</h2>
            <Field label={t('pfCurrentPassword')} htmlFor="pw-cur">
              <input id="pw-cur" className="input" type="password" placeholder="••••••••" />
            </Field>
            <Field label={t('pfNewPassword')} htmlFor="pw-new">
              <input id="pw-new" className="input" type="password" placeholder="8+ characters" />
            </Field>
            <button className="btn btn--primary" onClick={() => toast('Password change is scaffolded — wired to Firebase when real keys are set', 'info')}>
              {t('pfChangePassword')}
            </button>
            <div className="divider" />
            <ToggleRow id="2fa" label={t('pf2FA')} checked={false} onChange={() => toast('2FA requires Firebase production config', 'info')} />
            <h3 className="h4 mt-3 mb-2">{t('pfSessions')}</h3>
            <div className="card card--flat" style={{ background: 'var(--surface-2)' }}>
              <div className="row row--between">
                <span className="meta"><Icon name="globe" size={13} /> Kathmandu, Nepal — this device</span>
                <span className="pill pill--resolved">active</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
