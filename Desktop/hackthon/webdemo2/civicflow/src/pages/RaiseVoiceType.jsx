/**
 * CivicFlow — Raise Your Voice: Step 1/4 Select Type.
 * 6 category cards (data-driven so Health/Education/Agriculture/Disaster can
 * split out later per §17.1) + Reporting Guidelines panel + Need Help panel.
 */

import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import StepIndicator from '../components/StepIndicator.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useDraft } from '../context/DraftContext.jsx';

const TYPES = [
  { id: 'road', icon: 'road', color: '#1976D2', en: 'Road & Infrastructure', np: 'सडक र पूर्वाधार', descEn: 'Potholes, damaged roads, bridges, footpaths', descNp: 'खाल्डा, क्षतिग्रस्त सडक, पुल, पैदल मार्ग' },
  { id: 'electricity', icon: 'bolt', color: '#F57F17', en: 'Electricity', np: 'बिजुली', descEn: 'Power cuts, streetlights, transformers, wires', descNp: 'बिजुली कटौती, सडक बत्ती, ट्रान्सफर्मर, तार' },
  { id: 'water', icon: 'water', color: '#0288D1', en: 'Water Supply', np: 'खानेपानी', descEn: 'Pipe leaks, supply cuts, water quality', descNp: 'पाइप चुहावट, आपूर्ति कटौती, पानीको गुणस्तर' },
  { id: 'sanitation', icon: 'spray', color: '#2E7D32', en: 'Sanitation', np: 'सरसफाइ', descEn: 'Blocked drains, sewage, garbage collection', descNp: 'थुनिएका नाला, ढल, फोहोर संकलन' },
  { id: 'environment', icon: 'tree', color: '#388E3C', en: 'Environment', np: 'वातावरण', descEn: 'Pollution, dumping, erosion, tree loss', descNp: 'प्रदूषण, फोहोर फाल्ने, कटान, रूख कटानी' },
  { id: 'others', icon: 'grid', color: '#616161', en: 'Others', np: 'अन्य', descEn: 'Health, education, agriculture, disaster & more', descNp: 'स्वास्थ्य, शिक्षा, कृषि, विपद् र अन्य' },
];

export default function RaiseVoiceType() {
  const { t } = useLanguage();
  const { draft, setDraft } = useDraft();
  const navigate = useNavigate();

  const choose = (type) => {
    // Sensitive categories default to rounded location privacy (§5.3)
    const privacy = type.id === 'others' ? 'rounded' : 'exact';
    setDraft({ type: type.id, privacy });
    navigate('/report/new/describe');
  };

  return (
    <div className="wizard">
      <StepIndicator current={1} />

      <header className="mb-3">
        <h1 className="h2 mb-1">{t('ryvTypeTitle')}</h1>
        <p className="text-secondary">{t('ryvTypeSub')}</p>
      </header>

      <div className="type-grid" role="list" aria-label={t('ryvStepType')}>
        {TYPES.map((type) => (
          <button
            key={type.id}
            className="type-card"
            role="listitem"
            aria-pressed={draft.type === type.id}
            onClick={() => choose(type)}
          >
            <span className="type-card__icon" style={{ background: `${type.color}1f`, color: type.color }}>
              <Icon name={type.icon} size={26} />
            </span>
            <span className="type-card__title">{t.lang === 'np' ? type.np : type.en}</span>
            <span className="type-card__desc">{t.lang === 'np' ? type.descNp : type.descEn}</span>
          </button>
        ))}
      </div>

      <div className="grid mt-4">
        <div className="card col-8" aria-label={t('ryvGuidelines')}>
          <h3 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="checkCircle" size={20} style={{ color: 'var(--color-citizen)' }} /> {t('ryvGuidelines')}
          </h3>
          <ol className="stack" style={{ gap: 'var(--sp-2)', listStyle: 'none' }}>
            {[1, 2, 3, 4].map((i) => (
              <li key={i} className="row" style={{ gap: 'var(--sp-2)', alignItems: 'flex-start' }}>
                <span className="pill pill--citizen" style={{ minWidth: 26, justifyContent: 'center' }}>{i}</span>
                <span className="meta">{t(`ryvGuideline${i}`)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="card col-4" aria-label={t('ryvNeedHelp')}>
          <h3 className="h4 mb-1" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="help" size={20} style={{ color: 'var(--color-citizen)' }} /> {t('ryvNeedHelp')}
          </h3>
          <p className="meta">{t('ryvNeedHelpText')}</p>
          <Link to="/help" className="btn btn--secondary btn--sm">
            {t('navHelp')} <Icon name="chevronRight" size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
