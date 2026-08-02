/**
 * CivicFlow — AdModal.
 * Ad creatives come in two formats, decided by the `type` flag on the ad:
 *   - "poster"     : a self-contained image (headline/offer/dates baked in).
 *                    The WHOLE poster is the CTA → opens the link in a new tab.
 *                    No duplicate title/description/offer text is rendered.
 *   - "structured" : photo + coded title + description + validity + button.
 * The compliance shell (ADVERTISEMENT label, close ✕, sponsored-content
 * disclosure) persists for BOTH formats, so swapping creatives never weakens
 * the trust elements. Close via ✕/backdrop/Esc; scroll position is preserved.
 */

import { useEffect } from 'react';
import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const AD = {
  type: 'poster', // 'poster' | 'structured'
  name: 'Metro Mart',
  creative: '/assets/img/ad-metromart-poster.jpg',
  hero: '/assets/img/ad-metromart.jpg',
  href: 'https://metromart.example.com',
};

export default function AdModal({ open, onClose }) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ad-modal ad-modal--${AD.type}`} role="dialog" aria-modal="true" aria-label={t('adLabel')}>
        {/* Compliance label — always present, overlaid on the creative */}
        <span className="ad-modal__label"><Icon name="bag" size={13} /> {t('advertisement')} · {t('demoAsset')}</span>

        {AD.type === 'poster' ? (
          /* Poster: whole image is the tappable CTA (opens in a new tab) */
          <a
            href={AD.href}
            target="_blank"
            rel="noopener noreferrer"
            className="ad-modal__poster"
            aria-label={`${t('advertisement')}: ${AD.name}`}
          >
            <img src={AD.creative} alt={`${AD.name} — ${t('adTitle')}`} />
          </a>
        ) : (
          /* Structured: photo + coded text + button (used for future ads) */
          <>
            <div className="ad-modal__hero">
              <img src={AD.hero} alt={AD.name} />
            </div>
            <div className="ad-modal__body">
              <h2 className="ad-modal__title">{t('adTitle')}</h2>
              <p className="ad-modal__desc">{t('adModalDesc')}</p>
              <p className="ad-modal__validity">
                <Icon name="clock" size={14} /> {t('adSubtitle')}
              </p>
              <a href={AD.href} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg btn--block">
                {t('shopNow')} <Icon name="external" size={16} />
              </a>
            </div>
          </>
        )}

        {/* Sponsored-content disclosure — always present, below the creative */}
        <p className="ad-modal__disclaimer">{t('adModalDisclaimer')}</p>

        <button type="button" className="btn--icon ad-modal__close" onClick={onClose} aria-label={t('close')}>
          <Icon name="close" />
        </button>
      </div>
    </div>
  );
}
