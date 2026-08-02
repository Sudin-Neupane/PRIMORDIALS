/**
 * CivicFlow — MarkerPopup: custom Leaflet popup showing report info plus
 * Support / Urgent / Save / Track actions (per §5.2 dynamic feedback).
 */

import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSaved } from '../context/SavedContext.jsx';
import { toast } from './Toast.jsx';

export default function MarkerPopup({ report }) {
  const { t, lang, pick } = useLanguage();
  const { react } = useReports();
  const { user } = useAuth();
  const { isSaved, toggleSave } = useSaved();
  const title = pick(report.title, lang);
  const saved = isSaved(report.id);

  const act = async (kind) => {
    if (!user) {
      toast('Please log in to react. (Demo: use the demo citizen account.)', 'info');
      return;
    }
    await react(report.id, kind, true);
    if (kind === 'saved') {
      toggleSave(report.id);
      toast(`${saved ? t('unpin') : t('saved')}: ${report.id}`, 'success');
      return;
    }
    toast(kind === 'urgent' ? `${t('urgent')}: ${report.id}` : `${t('support')}: ${report.id}`, 'success');
  };

  return (
    <div className="marker-popup">
      <h4>{title}</h4>
      <div className="mp-meta">
        {report.place || report.district} • {report.id}
        {report.privacy !== 'exact' && (
          <span className="pill pill--outline" style={{ marginLeft: 6, fontSize: 10 }}>
            <Icon name="lock" size={10} /> rounded
          </span>
        )}
      </div>
      <div className="mp-actions">
        <button className="btn btn--primary btn--sm" onClick={() => act('support')}>
          <Icon name="thumbs" size={13} /> {t('support')} ({report.support || 0})
        </button>
        <button className="btn btn--danger btn--sm" onClick={() => act('urgent')}>
          <Icon name="flame" size={13} /> {t('urgent')} ({report.urgent || 0})
        </button>
        <button className="btn btn--secondary btn--sm" aria-pressed={saved} onClick={() => act('saved')}>
          <Icon name="bookmark" size={13} fill={saved ? 'currentColor' : 'none'} /> {saved ? t('unpin') : t('saved')}
        </button>
        <Link to={`/reports/${report.id}`} className="btn btn--ghost btn--sm">
          {t('track')} <Icon name="chevronRight" size={13} />
        </Link>
      </div>
    </div>
  );
}
