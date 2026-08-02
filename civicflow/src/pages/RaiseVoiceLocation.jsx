/**
 * CivicFlow — Raise Your Voice: Step 3/4 Select Location.
 * Leaflet map (CARTO Voyager), click/touch capture, draggable marker, place
 * search, selected-location summary card + location tips panel. Nepal bounds
 * are enforced; out-of-Nepal points are rejected with an inline error.
 */

import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import StepIndicator from '../components/StepIndicator.jsx';
import LeafletIssueMap from '../components/LeafletIssueMap.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useDraft } from '../context/DraftContext.jsx';
import { reverseGeocode, formatLatLng } from '../services/mapHelpers.js';

export default function RaiseVoiceLocation() {
  const { t } = useLanguage();
  const { draft, setDraft } = useDraft();
  const navigate = useNavigate();

  const handleChange = (loc, code) => {
    if (code === 'OUT_OF_NEPAL' || !loc) {
      setDraft({ location: null });
      return;
    }
    const geo = reverseGeocode(loc.lat, loc.lng);
    setDraft({
      location: {
        lat: loc.lat,
        lng: loc.lng,
        place: geo?.en || '',
        district: geo?.district || 'Kathmandu',
        municipality: geo?.municipality || { en: '—', np: '—' },
        ward: null,
        approximate: geo?.approximate,
      },
    });
  };

  const loc = draft.location;
  const isSensitiveCategory = draft.type === 'others';

  return (
    <div className="wizard">
      <StepIndicator current={3} />

      <header className="mb-3">
        <h1 className="h2 mb-1">{t('ryvLocTitle')}</h1>
        <p className="text-secondary">{t('ryvLocSub')}</p>
      </header>

      <div className="grid">
        <div className="col-8">
          <LeafletIssueMap mode="pick" initialLocation={loc} onLocationChange={handleChange} height={460} />

          <div className="card mt-2" aria-label={t('ryvLocSelected')}>
            <h3 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="mapPin" size={20} style={{ color: 'var(--color-citizen)' }} /> {t('ryvLocSelected')}
            </h3>
            {loc ? (
              <div className="stack" style={{ gap: 'var(--sp-2)' }}>
                <div className="row">
                  <b>{loc.place || t('ryvLocSelected')}</b>
                  {loc.approximate && <span className="pill pill--review">approx.</span>}
                </div>
                <div className="row row--wrap" style={{ gap: 6 }}>
                  <span className="pill pill--neutral"><Icon name="mapPin" size={12} /> {formatLatLng(loc.lat, loc.lng)}</span>
                  <span className="pill pill--neutral">{loc.district}</span>
                  {loc.municipality && <span className="pill pill--neutral">{t.lang === 'np' ? loc.municipality.np : loc.municipality.en}</span>}
                  {isSensitiveCategory && (
                    <span className="pill pill--review"><Icon name="lock" size={12} /> {t('ryvPrivacyRounded')}</span>
                  )}
                </div>
              </div>
            ) : (
              <p className="meta" style={{ margin: 0 }}>{t('ryvLocNone')}</p>
            )}
          </div>
        </div>

        <aside className="col-4">
          <div className="card" aria-label={t('ryvLocTips')}>
            <h3 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="bulb" size={20} style={{ color: '#F57F17' }} /> {t('ryvLocTips')}
            </h3>
            <ul className="stack" style={{ gap: 'var(--sp-3)', listStyle: 'none' }}>
              {[1, 2].map((i) => (
                <li key={i} className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                  <span className="pill pill--citizen" style={{ minWidth: 24, justifyContent: 'center', flexShrink: 0 }}>{i}</span>
                  <span className="meta">{t(`ryvLocTip${i}`)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card card--flat mt-2" style={{ background: 'var(--surface-2)' }}>
            <span className="meta">
              <Icon name="shield" size={13} style={{ color: 'var(--color-citizen)' }} /> {t('pfNotifUrgent')}: {t('ryvPrivacyRounded')}
            </span>
          </div>
        </aside>
      </div>

      <div className="wizard-foot">
        <button className="btn btn--secondary" onClick={() => navigate('/report/new/describe')}>
          <Icon name="arrowLeft" size={16} /> {t('back')}
        </button>
        <button className="btn btn--primary" disabled={!loc} onClick={() => navigate('/report/new/review')}>
          {t('continue')} <Icon name="arrowRight" size={16} />
        </button>
      </div>
    </div>
  );
}
