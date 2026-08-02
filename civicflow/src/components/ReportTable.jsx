/**
 * CivicFlow — ReportTable: filterable/paginated/sortable table with sticky
 * headers (My Reports + gov queue reuse it). Columns: ID, Issue, Location,
 * Status, Reported On + optional actions slot.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { StatusPill } from './common.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const PAGE_SIZE = 8;

export default function ReportTable({ reports, actions, searchable = true, pageable = true }) {
  const { t, lang, pick } = useLanguage();
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState('reportedAt');
  const [sortDir, setSortDir] = useState('desc');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    let list = [...reports];
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter(
        (r) =>
          r.id.toLowerCase().includes(needle) ||
          (pick(r.title, lang) || '').toLowerCase().includes(needle) ||
          (r.place || '').toLowerCase().includes(needle) ||
          (r.district || '').toLowerCase().includes(needle)
      );
    }
    list.sort((a, b) => {
      let va = a[sortKey];
      let vb = b[sortKey];
      if (sortKey === 'reportedAt') {
        va = new Date(a.reportedAt).getTime();
        vb = new Date(b.reportedAt).getTime();
      }
      if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      return sortDir === 'asc' ? va - vb : vb - va;
    });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reports, sortKey, sortDir, q, lang]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = pageable ? rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE) : rows;

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const Th = ({ children, k }) => (
    <th>
      <button
        type="button"
        className="sortable"
        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 'inherit', fontSize: 'inherit', textTransform: 'inherit', letterSpacing: 'inherit', color: 'inherit' }}
        onClick={() => toggleSort(k)}
        aria-label={`Sort by ${children}`}
      >
        {children}
        {sortKey === k && <Icon name={sortDir === 'asc' ? 'chevronDown' : 'chevronRight'} size={12} style={{ transform: sortDir === 'asc' ? 'none' : 'rotate(90deg)' }} />}
      </button>
    </th>
  );

  return (
    <div>
      {searchable && (
        <div className="mb-2" style={{ maxWidth: 360 }}>
          <label className="sr-only" htmlFor="table-search">{t('mrSearch')}</label>
          <input
            id="table-search"
            className="input"
            type="search"
            placeholder={t('mrSearch')}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
      )}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <Th k="id">{t('mrColId')}</Th>
              <Th k="title">{t('mrColIssue')}</Th>
              <Th k="district">{t('mrColLocation')}</Th>
              <Th k="status">{t('mrColStatus')}</Th>
              <Th k="reportedAt">{t('mrColReported')}</Th>
              {actions && <th scope="col"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => (
              <tr key={r.id} className={actions ? '' : 'clickable'} onClick={actions ? undefined : undefined}>
                <td><b>{r.id}</b></td>
                <td style={{ minWidth: 220 }}>
                  <Link to={`/reports/${r.id}`} className="nowrap" style={{ display: 'inline-block', maxWidth: 340, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {pick(r.title, lang)}
                  </Link>
                </td>
                <td>{r.place || r.district}</td>
                <td><StatusPill status={r.status} /></td>
                <td className="nowrap">{new Date(r.reportedAt).toLocaleDateString(lang === 'np' ? 'ne-NP' : 'en-GB')}</td>
                {actions && (
                  <td>
                    <div className="gov-actions">{actions(r)}</div>
                  </td>
                )}
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={actions ? 6 : 5}>
                  <div className="table__empty">
                    <Icon name="search" size={24} style={{ color: 'var(--text-tertiary)', margin: '0 auto 8px' }} />
                    {t('mrEmpty')}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pageable && totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <button className="page-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} aria-label="Previous page">
            <Icon name="chevronLeft" size={16} />
          </button>
          {Array.from({ length: totalPages }).slice(0, 6).map((_, i) => (
            <button key={i} className="page-btn" aria-current={safePage === i + 1 ? 'page' : undefined} onClick={() => setPage(i + 1)}>
              {i + 1}
            </button>
          ))}
          <button className="page-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} aria-label="Next page">
            <Icon name="chevronRight" size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}
