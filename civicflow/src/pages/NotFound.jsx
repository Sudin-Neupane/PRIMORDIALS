/**
 * CivicFlow — 404 page.
 */

import { Link } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="card text-center" style={{ maxWidth: 520, margin: '80px auto', padding: 'var(--sp-8)' }}>
      <span className="pill pill--citizen" style={{ margin: '0 auto 12px' }}>404</span>
      <h1 className="h3 mb-1">{t('notFound')}</h1>
      <p className="text-secondary mb-3">CivicFlow — {t('tagline')}</p>
      <Link to="/" className="btn btn--primary">
        <Icon name="home" size={16} /> {t('backHome')}
      </Link>
    </div>
  );
}
