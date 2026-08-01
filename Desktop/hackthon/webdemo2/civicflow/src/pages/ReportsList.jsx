/**
 * CivicFlow — Reports (public list): filterable grid of ReportCards with
 * district/status/category chips and a map of pins (privacy applied).
 * This is the landing target for the header "Reports" nav + global search.
 */

import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import ReportCard from '../components/ReportCard.jsx';
import LeafletIssueMap from '../components/LeafletIssueMap.jsx';
import { SkeletonCards } from '../components/common.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const DISTRICTS = ['all', 'Kathmandu', 'Kaski', 'Jhapa'];
const STATUSES = ['all', 'new', 'under-review', 'in-progress', 'resolved', 'rejected'];

export default function ReportsList() {
  const { t } = useLanguage();
  const { reports, loading } = useReports();
  const [params] = useSearchParams();
  const [district, setDistrict] = useState(params.get('district') || 'all');
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState(params.get('q') || '');

  const filtered = useMemo(() => {
    let list = reports;
    if (district !== 'all') list = list.filter((r) => r.district === district);
    if (status !== 'all') list = list.filter((r) => r.status === status);
    if (q.trim()) {
      const needle = q.toLowerCase();
      list = list.filter(
        (r) =>
          r.id.toLowerCase().includes(needle) ||
          (r.title?.en || '').toLowerCase().includes(needle) ||
          (r.place || '').toLowerCase().includes(needle)
      );
    }
    return list;
  }, [reports, district, status, q]);

  return (
    <>
      <header className="mb-2">
        <h1 className="h2 mb-1">{t('navReports')}</h1>
        <p className="text-secondary">{filtered.length} {t('reportsInLast30')}</p>
      </header>

      <div className="card card-pad-sm mb-2">
        <div className="row row--wrap" style={{ gap: 12, justifyContent: 'space-between' }}>
          <div className="chip-row" role="group" aria-label={t('anLocation')}>
            {DISTRICTS.map((d) => (
              <button key={d} className="chip" aria-pressed={district === d} onClick={() => setDistrict(d)}>
                {d === 'all' ? t('all') : d}
              </button>
            ))}
          </div>
          <div className="chip-row" role="group" aria-label={t('status')}>
            {STATUSES.map((s) => (
              <button key={s} className="chip" aria-pressed={status === s} onClick={() => setStatus(s)}>
                {s === 'all' ? t('all') : t(`status${s.replace(/-(\w)/g, (_, c) => c.toUpperCase()).replace(/^./, (c) => c.toUpperCase())}`) || s}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="reports-q">Search reports</label>
          <input id="reports-q" className="input" style={{ maxWidth: 260, minHeight: 40 }} type="search" placeholder={t('searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="card mb-2" style={{ padding: 0, overflow: 'hidden' }}>
        <LeafletIssueMap mode="view" reports={filtered} height={320} />
      </div>

      {loading ? (
        <SkeletonCards n={6} />
      ) : filtered.length ? (
        <div className="grid">
          {filtered.map((r) => (
            <div className="col-4" key={r.id}>
              <ReportCard report={r} />
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center meta" style={{ padding: 'var(--sp-7)' }}>
          <Icon name="search" size={28} style={{ color: 'var(--text-tertiary)', margin: '0 auto 8px' }} />
          {t('mrEmpty')}
        </div>
      )}
    </>
  );
}
