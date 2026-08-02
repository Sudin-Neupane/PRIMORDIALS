/**
 * CivicFlow — Medical Directory: search + filter chips (All/Hospitals/
 * Emergency/Blood Bank/Medicine), hospital cards with 24/7 Emergency + ICU
 * badges and View Details, Emergency Contacts panel, Blood Banks panel.
 */

import { useMemo, useState } from 'react';
import { HospitalCard, EmergencyContacts, BloodBanks } from '../components/MedicalComponents.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { SEED_HOSPITALS, SEED_EMERGENCY_CONTACTS, SEED_BLOOD_BANKS } from '../data/seed.js';
import { Icon } from '../components/icons.jsx';

const CHIPS = [
  { id: 'all', key: 'all' },
  { id: 'hospitals', key: 'medFilterHospitals' },
  { id: 'emergency', key: 'medFilterEmergency' },
  { id: 'bloodbank', key: 'medFilterBloodBank' },
  { id: 'medicine', key: 'medFilterMedicine' },
];

export default function MedicalDirectory() {
  const { t, lang, pick } = useLanguage();
  const [chip, setChip] = useState('all');
  const [q, setQ] = useState('');

  const hospitals = useMemo(() => {
    let list = SEED_HOSPITALS;
    if (chip === 'bloodbank') return [];
    if (chip === 'medicine') return SEED_HOSPITALS.filter((h) => h.services.some((s) => /pharmacy|medicine/i.test(s)));
    if (chip === 'emergency') return list.filter((h) => h.emergency);
    if (q.trim()) {
      const needle = q.toLowerCase();
      list = list.filter((h) => pick(h.name, lang).toLowerCase().includes(needle) || h.district.toLowerCase().includes(needle));
    }
    return list;
  }, [chip, q, lang, pick]);

  return (
    <>
      <header className="mb-2">
        <h1 className="h2 mb-1">{t('medicalTitle')}</h1>
        <p className="text-secondary">{t('medicalSub')}</p>
      </header>

      <div className="row row--wrap mb-2" style={{ gap: 12, justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: '1 1 320px', maxWidth: 460 }}>
          <span className="map-search__icon"><Icon name="search" size={17} /></span>
          <label className="sr-only" htmlFor="med-search">{t('medicalSearch')}</label>
          <input id="med-search" className="input" style={{ paddingLeft: 44 }} type="search" placeholder={t('medicalSearch')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="chip-row" role="group" aria-label="Filters">
          {CHIPS.map((c) => (
            <button key={c.id} className="chip" aria-pressed={chip === c.id} onClick={() => setChip(c.id)}>
              {c.id === 'all' ? t('all') : t(c.key)}
            </button>
          ))}
        </div>
      </div>

      {chip !== 'bloodbank' && (
        <section aria-label={t('medFilterHospitals')}>
          <h2 className="h3 mb-2">{t('medFilterHospitals')}</h2>
          {hospitals.length ? (
            <div className="grid">
              {hospitals.map((h) => (
                <div className="col-4" key={h.id}>
                  <HospitalCard hospital={h} />
                </div>
              ))}
            </div>
          ) : (
            <div className="card text-center meta" style={{ padding: 'var(--sp-6)' }}>{t('mrEmpty')}</div>
          )}
        </section>
      )}

      <div className="grid mt-4">
        <section className="col-6 card" aria-label={t('medEmergencyContacts')}>
          <h2 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="zap" size={18} style={{ color: 'var(--color-danger)' }} /> {t('medEmergencyContacts')}
          </h2>
          <EmergencyContacts contacts={SEED_EMERGENCY_CONTACTS} />
        </section>
        <section className="col-6" aria-label={t('medBloodBanks')}>
          <h2 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="water" size={18} style={{ color: 'var(--color-danger)' }} /> {t('medBloodBanks')}
          </h2>
          <BloodBanks banks={SEED_BLOOD_BANKS} />
        </section>
      </div>
    </>
  );
}
