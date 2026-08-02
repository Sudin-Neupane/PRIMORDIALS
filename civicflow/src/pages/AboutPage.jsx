/**
 * CivicFlow — About / legal placeholders page (Privacy, Terms, Guidelines,
 * sources). References handoff/terms_demo.txt — demo text only, not binding.
 */

import { useLanguage } from '../context/LanguageContext.jsx';
import { Icon } from '../components/icons.jsx';
import { SectionHead } from '../components/common.jsx';
import { SEED_HOW_IT_WORKS } from '../data/seed.js';

const STEP_ICONS = { clipboard: 'clipboard', shield: 'shield', route: 'route', wrench: 'wrench', sparkles: 'sparkles' };

export default function AboutPage() {
  const { t } = useLanguage();
  return (
    <div className="stack" style={{ maxWidth: 860 }}>
      <header>
        <img src="/assets/brand/logo-full.png" alt="CivicFlow — Report · Track · Impact — Together for a Better Community" className="about-logo" />
        <h1 className="h2 mb-1">{t('navAbout')}</h1>
        <p className="text-secondary">{t('tagline')}</p>
      </header>

      <section className="card" id="about">
        <h2 className="h4 mb-2">CivicFlow</h2>
        <p className="meta">
          CivicFlow is a bilingual (English/Nepali) civic-tech platform connecting verified citizens, community
          moderators and government officials across Nepal. Citizens report public issues, plot them on a map, track
          them through an official resolution pipeline, and see verified before/after Impact Stories.
        </p>
        <p className="meta">
          Demo build — data is seeded sample content. All imagery is AI-generated and watermarked “Demo asset”.
        </p>
      </section>

      {/* How It Works — onboarding content relocated from the Home page (unchanged) */}
      <section className="card" id="how-it-works" aria-label={t('howItWorks')}>
        <SectionHead title={t('howItWorks')} icon="sparkles" />
        <div className="how-strip">
          {SEED_HOW_IT_WORKS.map((s) => (
            <div className="how-step" key={s.step}>
              <span className="how-step__num" aria-hidden="true">{s.step}</span>
              <div className="how-step__title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name={STEP_ICONS[s.icon] || 'dot'} size={16} style={{ color: 'var(--color-citizen)' }} />
                {t(s.titleKey)}
              </div>
              <div className="how-step__desc">{t(s.descKey)}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="card" id="privacy">
        <h2 className="h4 mb-1">{t('footPrivacy')}</h2>
        <p className="meta">
          Placeholder (demo) privacy text — see handoff/terms_demo.txt. Key demo principles: no public display of
          personal phone numbers, identity documents, or precise sensitive residential locations; sensitive reports
          show rounded/shifted coordinates; verification documents are encrypted, access-limited and deleted per the
          approved retention policy.
        </p>
      </section>

      <section className="card" id="terms">
        <h2 className="h4 mb-1">{t('footTerms')}</h2>
        <p className="meta">
          Placeholder (demo) terms — see handoff/terms_demo.txt. Demo terms are not binding legal language; final
          Terms, Privacy Policy, Community Guidelines and data-retention rules require legal approval.
        </p>
      </section>

      <section className="card" id="guidelines">
        <h2 className="h4 mb-1">{t('footGuidelines')}</h2>
        <p className="meta">
          No anonymous posting · no general peer-to-peer chat · no unsourced or AI-invented news · civic reactions
          (Support/Urgent/Agree/Disagree/Save/Track/Verify) replace vanity likes · badge points and NCRS credit are
          reversed for fabrication, duplicate abuse, manipulated evidence or coordinated false engagement.
        </p>
      </section>

      <section className="card" id="sources">
        <h2 className="h4 mb-1">{t('footSources')}</h2>
        <p className="meta">
          Maps © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors ·
          Tiles © <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a> (Voyager).
        </p>
        <p className="meta">
          News seeds: The Kathmandu Post (28 Jul 2026; 23 Jul 2026), OnlineKhabar English (26 Jul 2026; 15 Jul 2026;
          3 Jul 2026) — full list in handoff/news_sources.md. Impact seeds: Nepal News (12 Jul, 26 Jun, 13 Jul 2026).
        </p>
      </section>
    </div>
  );
}
