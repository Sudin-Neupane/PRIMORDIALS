/**
 * CivicFlow — Government Issue Queue: filterable table with Assign, Update
 * Status, Request Evidence, Comment, Merge Duplicate, Escalate actions.
 * Mutations persist via the api adapter and append to public timelines.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/icons.jsx';
import { Modal, Field } from '../../components/common.jsx';
import { useReports } from '../../context/ReportContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { SUGGEST_UNIT } from '../../data/routing.js';
import { toast } from '../../components/Toast.jsx';
import { statusLabelKey } from '../../components/common.jsx';
import { pick } from '../../data/i18n.js';

const STATUSES = ['new', 'under-review', 'in-progress', 'resolved', 'rejected'];

export default function GovQueue() {
  const { t, lang, pick } = useLanguage();
  const { reports, updateStatus } = useReports();
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null); // { report, action }

  const rows = useMemo(() => {
    let list = reports;
    if (filter !== 'all') list = list.filter((r) => r.status === filter);
    if (q.trim()) {
      const needle = q.toLowerCase();
      list = list.filter((r) => r.id.toLowerCase().includes(needle) || (pick(r.title, lang) || '').toLowerCase().includes(needle));
    }
    return list;
  }, [reports, filter, q, lang, pick]);

  const runAction = async (report, action, payload = {}) => {
    await updateStatus(report.id, payload);
    toast(`${t(`gov${action}`)}: ${report.id}`, 'success');
    setModal(null);
  };

  return (
    <>
      <header className="mb-2">
        <div className="row row--between" style={{ flexWrap: 'wrap' }}>
          <div>
            <h1 className="h2">{t('govIssueQueue')}</h1>
            <p className="text-secondary">{rows.length} items</p>
          </div>
        </div>
      </header>

      <div className="card card-pad-sm mb-2">
        <div className="row row--wrap" style={{ gap: 12, justifyContent: 'space-between' }}>
          <div className="chip-row" role="group" aria-label={t('govFilterBy')}>
            {['all', ...STATUSES].map((s) => (
              <button key={s} className="chip chip--gov" aria-pressed={filter === s} onClick={() => setFilter(s)}>
                {s === 'all' ? t('all') : t(statusLabelKey(s))}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="gov-q">Search queue</label>
          <input id="gov-q" className="input" style={{ maxWidth: 240, minHeight: 40 }} placeholder={`Search ${t('govIssueQueue')}…`} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="table-wrap">
        <table className="table" style={{ minWidth: 900 }}>
          <thead>
            <tr>
              <th>{t('mrColId')}</th>
              <th>{t('mrColIssue')}</th>
              <th>{t('mrColLocation')}</th>
              <th>{t('mrColStatus')}</th>
              <th>Priority</th>
              <th>{t('govUnit')}</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.id}</b></td>
                <td style={{ minWidth: 220 }}><Link to={`/gov/reports/${r.id}`}>{pick(r.title, lang)}</Link></td>
                <td>{r.place || r.district}</td>
                <td>
                  <span className={`pill ${r.status === 'new' ? 'pill--new' : r.status === 'under-review' ? 'pill--review' : r.status === 'in-progress' ? 'pill--progress' : r.status === 'resolved' ? 'pill--resolved' : 'pill--rejected'}`}>
                    {t(statusLabelKey(r.status))}
                  </span>
                  {r.deleted && <span className="pill pill--rejected" style={{ marginLeft: 6 }}>{t('deletedLabel')}</span>}
                  {r.flags?.length > 0 && <span className="pill pill--review" style={{ marginLeft: 6 }}><Icon name="flag" size={12} /> {t('flaggedChip')} ({r.flags.length})</span>}
                </td>
                <td><span className="pill pill--neutral">{r.priority}</span></td>
                <td className="meta">{r.assignedTo ? pick(r.assignedTo, lang) : '—'}</td>
                <td>
                  <div className="gov-actions">
                    <button className="btn btn--secondary btn--sm" onClick={() => setModal({ report: r, action: 'Assign' })}>{t('govAssign')}</button>
                    <button className="btn btn--secondary btn--sm" onClick={() => setModal({ report: r, action: 'UpdateStatus' })}>{t('govUpdateStatus')}</button>
                    <button className="btn btn--secondary btn--sm" onClick={() => setModal({ report: r, action: 'RequestEvidence' })}>{t('govRequestEvidence')}</button>
                    <button className="btn btn--secondary btn--sm" onClick={() => setModal({ report: r, action: 'Comment' })}>{t('govComment')}</button>
                    <button className="btn btn--secondary btn--sm" onClick={() => setModal({ report: r, action: 'MergeDuplicate' })}>{t('govMergeDuplicate')}</button>
                    <button className="btn btn--danger btn--sm" onClick={() => setModal({ report: r, action: 'Escalate' })}>{t('govEscalate')}</button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7}><div className="table__empty">{t('mrEmpty')}</div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && <ActionModal modal={modal} onClose={() => setModal(null)} onRun={runAction} />}
    </>
  );
}

function ActionModal({ modal, onClose, onRun }) {
  const { t } = useLanguage();
  const { report, action } = modal;
  const [text, setText] = useState('');
  const [status, setStatus] = useState(report.status || 'under-review');
  const [assigned, setAssigned] = useState('');
  const [target, setTarget] = useState('');

  const submit = () => {
    if (action === 'Assign') onRun(report, 'Assign', { assignedTo: assigned || SUGGEST_UNIT(report.category, report.district), officialComment: text, targetDate: target || undefined });
    else if (action === 'UpdateStatus') onRun(report, 'UpdateStatus', { status, officialComment: text });
    else if (action === 'RequestEvidence') onRun(report, 'RequestEvidence', { officialComment: text || 'Additional evidence requested.' });
    else if (action === 'Comment') onRun(report, 'Comment', { officialComment: text || 'Official comment added.' });
    else if (action === 'MergeDuplicate') onRun(report, 'MergeDuplicate', { officialComment: text || 'Merged into master issue thread.' });
    else onRun(report, 'Escalate', { status: 'under-review', officialComment: text || 'Escalated to senior authority.' });
  };

  return (
    <Modal open onClose={onClose} title={`${t(`gov${action}`)} — ${report.id}`} footer={
      <>
        <button className="btn btn--secondary" onClick={onClose}>{t('cancel')}</button>
        <button className="btn btn--government" onClick={submit}>{t(`gov${action}`)}</button>
      </>
    }>
      <div className="stack" style={{ gap: 'var(--sp-3)' }}>
        <div className="card card--flat" style={{ background: 'var(--surface-2)', padding: 'var(--sp-3)' }}>
          <b>{pick(report.title, 'en')}</b>
          <div className="meta">{report.place || report.district} · AI: {report.ai?.sector} ({Math.round((report.ai?.confidence || 0) * 100)}%)</div>
        </div>
        {action === 'Assign' && (
          <>
            <Field label={t('govUnit')} htmlFor="assign-unit">
              <input id="assign-unit" className="input" placeholder={SUGGEST_UNIT(report.category, report.district)} value={assigned} onChange={(e) => setAssigned(e.target.value)} />
            </Field>
            <Field label={t('rdTargetDate')} htmlFor="assign-target">
              <input id="assign-target" className="input" type="date" value={target} onChange={(e) => setTarget(e.target.value)} />
            </Field>
          </>
        )}
        {action === 'UpdateStatus' && (
          <Field label={t('govUpdateStatus')} htmlFor="upd-status">
            <select id="upd-status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{t(statusLabelKey(s))}</option>
              ))}
            </select>
          </Field>
        )}
        <Field label={t('govPublicUpdate')} htmlFor="upd-note">
          <textarea id="upd-note" className="textarea" style={{ minHeight: 88 }} placeholder={t('govPublicUpdatePh')} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}
