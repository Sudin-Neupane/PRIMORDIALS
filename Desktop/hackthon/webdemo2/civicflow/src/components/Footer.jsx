/**
 * CivicFlow — Footer: Privacy, Terms, Guidelines, source/attribution info.
 */

import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div>
          <div className="brand" style={{ marginBottom: 12 }}>
            <img src="/favicon.svg" alt="" className="brand__logo" style={{ width: 30, height: 30 }} />
            <span className="brand__name" style={{ fontSize: 17 }}>
              Civic<em>Flow</em>
            </span>
          </div>
          <p className="meta" style={{ maxWidth: 320 }}>
            {t('tagline')}
          </p>
          <p className="meta">{t('footSourceNote')}</p>
        </div>
        <div>
          <h4>{t('footAbout')}</h4>
          <Link to="/impact">{t('navImpactStories')}</Link>
          <Link to="/analytics">{t('navAnalytics')}</Link>
          <Link to="/news">{t('navNews')}</Link>
          <Link to="/help">{t('navHelp')}</Link>
        </div>
        <div>
          <h4>{t('navGovDashboards')}</h4>
          <Link to="/gov">{t('govOverview')}</Link>
          <Link to="/gov/queue">{t('govIssueQueue')}</Link>
          <Link to="/gov/impact-approval">{t('govImpactApproval')}</Link>
        </div>
        <div>
          <h4>Legal</h4>
          <Link to="/about#privacy">{t('footPrivacy')}</Link>
          <Link to="/about#terms">{t('footTerms')}</Link>
          <Link to="/about#guidelines">{t('footGuidelines')}</Link>
          <Link to="/about#sources">{t('footSources')}</Link>
        </div>
      </div>
      <div className="footer__base">
        <div className="footer__base-inner">
          <span>{t('footRights')}</span>
          <span style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)' }}>
            {t('madeWithLove')} <span aria-hidden="true">🇳🇵</span>
          </span>
          <span>Maps © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · Tiles © <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a></span>
        </div>
      </div>
    </footer>
  );
}
