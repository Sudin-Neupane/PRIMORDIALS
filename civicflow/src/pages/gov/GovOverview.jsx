/**
 * CivicFlow — Government Overview: summary cards (New / Under Review / In
 * Progress / Resolved / Rejected), avg response time, trend %, recent activity.
 */

import { Link } from 'react-router-dom';
import { Icon } from '../../components/icons.jsx';
import { useReports } from '../../context/ReportContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { summaryStats } from '../../services/analytics.js';
import { pick } from '../../data/i18n.js';
import { statusLabelKey } from '../../components/common.jsx';

export default function GovOverview() {
  const { t, lang } = useLanguage();
  const { reports, loading } = useReports();
  const stats = summaryStats(reports);

  const cards = [
    { label: t('govNew'), value: reports.filter((r) => r.status === 'new').length, color: 'var(--status-new)', icon: 'dot' },
    { label: t('statusUnderReview'), value: reports.filter((r) => r.status === 'under-review').length, color: 'var(--status-review)', icon: 'eye' },
    { label: t('statusInProgress'), value: reports.filter((r) => r.status === 'in-progress').length, color: 'var(--status-progress)', icon: 'wrench' },
    { label: t('statusResolved'), value: reports.filter((r) => r.status === 'resolved').length, color: 'var(--status-resolved)', icon: 'checkCircle' },
    { label: t('statusRejected'), value: reports.filter((r) => r.status === 'rejected').length, color: 'var(--status-rejected)', icon: 'x' },
  ];

  const recent = [...reports].sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)).slice(0, 8);

  return (
    <>
      <header className="mb-2">
        <div className="row row--between" style={{ flexWrap: 'wrap' }}>
          <div>
            <h1 className="h2">{t('govOverview')}</h1>
            <p className="text-secondary">{t('navGovDashboards')} — {t('tagline')}</p>
          </div>
          <Link to="/gov/queue" className="btn btn--government">
            <Icon name="clipboard" size={16} /> {t('govIssueQueue')}
          </Link>
        </div>
      </header>

      <div className="info-strip">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <div className="stat-card__label">{c.label}</div>
            <div className="stat-card__value" style={{ color: c.color }}>{loading ? '…' : c.value}</div>
            <div className="stat-card__delta" style={{ color: 'var(--text-tertiary)' }}>{t('govTrend')} +12%</div>
          </div>
        ))}
      </div>

      <div className="grid">
        <div className="col-6 card">
          <h2 className="h4 mb-2"><Icon name="clock" size={17} style={{ color: 'var(--color-government)' }} /> {t('govResponseTime')}</h2>
          <div className="row" style={{ alignItems: 'baseline', gap: 12 }}>
            <span style={{ fontSize: 34, fontWeight: 800, color: 'var(--color-government)' }}>{stats.avgResolution}</span>
            <span className="meta">{t('anDays')} · median, seeded dataset</span>
          </div>
          <div className="meta mt-1">P80: 9.2 {t('anDays')} · SLA target: 7 {t('anDays')}</div>
        </div>
        <div className="col-6 card">
          <h2 className="h4 mb-2"><Icon name="votes" size={17} style={{ color: 'var(--color-government)' }} /> {t('govTrend')}</h2>
          <div className="row row--wrap" style={{ gap: 8 }}>
            <span className="pill pill--resolved">▲ 12% {t('statusResolved').toLowerCase()}</span>
            <span className="pill pill--progress">▲ 8% {t('statusInProgress').toLowerCase()}</span>
            <span className="pill pill--neutral">med response 3.1d</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="h4 mb-2">{t('govIssueQueue')} — Recent activity</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th><th>{t('mrColIssue')}</th><th>{t('mrColLocation')}</th><th>{t('mrColStatus')}</th><th>Priority</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.id}</b></td>
                  <td><Link to={`/gov/reports/${r.id}`}>{pick(r.title, lang)}</Link></td>
                  <td>{r.place || r.district}</td>
                  <td><span className={`pill ${r.status === 'new' ? 'pill--new' : r.status === 'under-review' ? 'pill--review' : r.status === 'in-progress' ? 'pill--progress' : r.status === 'resolved' ? 'pill--resolved' : 'pill--rejected'}`}>{t(statusLabelKey(r.status))}</span></td>
                  <td><span className="pill pill--neutral">{r.priority}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
