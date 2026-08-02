/**
 * CivicFlow — ReactionButtons.
 * Civic actions (not emoji): Support / Urgent / Agree / Disagree, each with
 * its own token color, plus a separate Comment icon with count. Count order is
 * fixed: Support → Urgent → Agree → Disagree → Comments.
 * Single click with optimistic feedback + a brief ripple (scale 1 → 1.08 → 1),
 * same interaction language as the rest of the product. Verified users only.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from './Toast.jsx';

export default function ReactionButtons({ report, compact = false }) {
  const { t } = useLanguage();
  const { react } = useReports();
  const { user } = useAuth();
  const [state, setState] = useState({});
  const [pop, setPop] = useState(null);

  const kinds = [
    { kind: 'support', icon: 'thumbs', label: t('support') },
    { kind: 'urgent', icon: 'flame', label: t('urgent') },
    { kind: 'agree', icon: 'check', label: t('agree') },
    { kind: 'disagree', icon: 'x', label: t('disagree') },
  ];

  const counts = {
    support: report.support || 0,
    urgent: report.urgent || 0,
    agree: report.agree || 0,
    disagree: report.disagree || 0,
    comments: report.comments?.length || 0,
  };

  const click = async (kind) => {
    if (!user) {
      toast('Please log in to react. (Demo: use the demo citizen account.)', 'info');
      return;
    }
    setPop(kind);
    window.setTimeout(() => setPop(null), 300);
    const next = !state[kind];
    setState((s) => ({ ...s, [kind]: next })); // optimistic
    try {
      await react(report.id, kind, next);
    } catch {
      setState((s) => ({ ...s, [kind]: !next }));
      toast('Action failed. Try again.', 'error');
    }
  };

  return (
    <div className="row row--wrap" role="group" aria-label="Civic reactions" style={{ gap: 'var(--sp-2)' }}>
      {kinds.map((k) => (
        <button
          key={k.kind}
          type="button"
          className={`reaction-btn ${pop === k.kind ? 'pop' : ''}`}
          data-kind={k.kind}
          data-state={state[k.kind] ? 'active' : 'idle'}
          aria-pressed={!!state[k.kind]}
          onClick={() => click(k.kind)}
        >
          <Icon name={k.icon} size={16} />
          <span>{k.label}</span>
          <span className="meta" style={{ fontWeight: 'var(--fw-bold)' }}>{counts[k.kind]}</span>
        </button>
      ))}
      <Link
        to={`/reports/${report.id}`}
        className="reaction-btn"
        data-kind="comment"
        aria-label={`${t('rdComments')}: ${counts.comments}`}
      >
        <Icon name="comment" size={16} />
        <span>{t('rdComments')}</span>
        <span className="meta" style={{ fontWeight: 'var(--fw-bold)' }}>{counts.comments}</span>
      </Link>
    </div>
  );
}
