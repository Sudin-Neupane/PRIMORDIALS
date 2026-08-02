/**
 * CivicFlow — FloatingCta.
 * Consistent "Raise Your Voice" action (same label as the sidebar, hero and
 * bottom dock — never "Create Report"). Desktop/tablet floating pill; hidden
 * on mobile where the bottom action dock already carries the CTA.
 */

import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function FloatingCta() {
  const { t } = useLanguage();
  return (
    <Link to="/report/new/type" className="fab-raise btn btn--primary" aria-label={t('navRaiseVoice')}>
      <Icon name="megaphone" size={18} />
      <span>{t('navRaiseVoice')}</span>
    </Link>
  );
}
