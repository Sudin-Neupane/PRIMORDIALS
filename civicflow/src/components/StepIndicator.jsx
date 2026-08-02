/**
 * CivicFlow — StepIndicator for the 4-step Raise Your Voice wizard.
 */

import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const STEPS = [
  { key: 'ryvStepType', icon: 'grid' },
  { key: 'ryvStepDescribe', icon: 'edit' },
  { key: 'ryvStepLocation', icon: 'mapPin' },
  { key: 'ryvStepReview', icon: 'checkCircle' },
];

export default function StepIndicator({ current }) {
  const { t } = useLanguage();
  return (
    <div className="wizard-bar" role="navigation" aria-label="Raise Your Voice steps">
      {STEPS.map((s, i) => {
        const n = i + 1;
        const state = n < current ? 'done' : n === current ? 'active' : '';
        return (
          <div key={s.key} className="row grow" style={{ gap: 'var(--sp-2)' }}>
            <div className={`wizard-step ${state}`}>
              <span className={`wizard-step__dot ${state}`} aria-hidden="true">
                {state === 'done' ? <Icon name="check" size={15} /> : n}
              </span>
              <span className="wizard-step__label">{t(s.key)}</span>
            </div>
            {n < 4 && <div className={`wizard-bar__line ${state === 'done' ? 'done' : ''}`} aria-hidden="true" />}
          </div>
        );
      })}
    </div>
  );
}
