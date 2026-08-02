/**
 * CivicFlow — Help & Support: search, popular articles (chevron rows),
 * "How can we help?" icon-based quick topics, live-chat CTA (Start Chat).
 */

import { useMemo, useState } from 'react';
import { Icon } from '../components/icons.jsx';
import { Modal } from '../components/common.jsx';
import { GuidedChat } from '../components/MedicalComponents.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { pick } from '../data/i18n.js';
import { SEED_HELP_ARTICLES } from '../data/seed.js';

const TOPICS = [
  { key: 'helpQuickTopic1', icon: 'report' },
  { key: 'helpQuickTopic2', icon: 'track' },
  { key: 'helpQuickTopic3', icon: 'shield' },
  { key: 'helpQuickTopic4', icon: 'award' },
  { key: 'helpQuickTopic5', icon: 'lock' },
  { key: 'helpQuickTopic6', icon: 'medical' },
];

export default function HelpSupport() {
  const { t } = useLanguage();
  const [q, setQ] = useState('');
  const [openArticle, setOpenArticle] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);

  const articles = useMemo(() => {
    if (!q.trim()) return SEED_HELP_ARTICLES;
    const needle = q.toLowerCase();
    return SEED_HELP_ARTICLES.filter((a) => t(a.titleKey).toLowerCase().includes(needle) || (pick(a.body, 'en') || '').toLowerCase().includes(needle));
  }, [q, t]);

  return (
    <>
      <header className="mb-2">
        <h1 className="h2 mb-1">{t('helpTitle')}</h1>
        <p className="text-secondary">{t('helpSub')}</p>
      </header>

      <div className="hero" style={{ background: 'linear-gradient(135deg,#2E7D32,#388E3C)' }}>
        <form
          className="hero__search"
          onSubmit={(e) => e.preventDefault()}
          role="search"
          style={{ maxWidth: 520 }}
        >
          <label className="sr-only" htmlFor="help-search">{t('helpSearch')}</label>
          <input id="help-search" type="search" placeholder={t('helpSearch')} value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn btn--government" type="submit">
            <Icon name="search" size={17} />
          </button>
        </form>
      </div>

      <div className="grid">
        <div className="col-7">
          <section className="card">
            <h2 className="h4 mb-1" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="newspaper" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('helpPopular')}
            </h2>
            <div className="mt-1">
              {articles.map((a) => (
                <button key={a.id} className="article-row" onClick={() => setOpenArticle(a)}>
                  <Icon name="help" size={16} style={{ color: 'var(--color-citizen)' }} />
                  <span>{t(a.titleKey)}</span>
                  <Icon name="chevronRight" size={16} className="chev" />
                </button>
              ))}
              {articles.length === 0 && <p className="meta text-center">{t('mrEmpty')}</p>}
            </div>
          </section>

          <section className="card mt-3">
            <h2 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="help" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('helpHowCanWe')}
            </h2>
            <div className="grid">
              {TOPICS.map((tp) => (
                <button key={tp.key} className="quick-topic col-4" onClick={() => setChatOpen(true)}>
                  <span className="quick-topic__icon"><Icon name={tp.icon} size={22} /></span>
                  <span className="quick-topic__title">{t(tp.key)}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="col-5">
          <div className="card">
            <h2 className="h4 mb-2">{t('helpStartChat')}</h2>
            <p className="meta mb-2">{t('ryvNeedHelpText')}</p>
            <button className="btn btn--primary btn--lg btn--block" onClick={() => setChatOpen(true)}>
              <Icon name="message" size={17} /> {t('helpStartChat')}
            </button>
            <p className="meta mt-2" style={{ marginBottom: 0 }}>Mon–Fri 9:00–17:00 NPT · official contact channels only</p>
          </div>
          <div className="card mt-3" style={{ background: 'var(--color-government-soft)' }}>
            <h3 className="h4 mb-1"><Icon name="shield" size={17} style={{ color: 'var(--color-government)' }} /> Official contacts</h3>
            <p className="meta">Police 100 · Ambulance 102 · Fire 101</p>
            <p className="meta" style={{ marginBottom: 0 }}>
              <a href="/medical">→ {t('medEmergencyContacts')}</a>
            </p>
          </div>
        </aside>
      </div>

      <Modal open={!!openArticle} onClose={() => setOpenArticle(null)} title={openArticle ? t(openArticle.titleKey) : ''}>
        <p className="meta" style={{ whiteSpace: 'pre-line' }}>{openArticle ? t(openArticle.body) : ''}</p>
      </Modal>

      {chatOpen && <GuidedChat open={chatOpen} onClose={() => setChatOpen(false)} />}
    </>
  );
}
