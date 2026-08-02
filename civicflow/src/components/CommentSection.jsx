/**
 * CivicFlow — CommentSection (shared).
 * Renders a report's comments (bilingual) + the Add Comment box. Single
 * implementation used by Report Detail (and any future surfaces) so comment
 * behaviour never forks.
 */

import { useState } from 'react';
import { Icon } from './icons.jsx';
import { Avatar } from './common.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from './Toast.jsx';

export default function CommentSection({ report, limit }) {
  const { t, lang, pick } = useLanguage();
  const { comment } = useReports();
  const { user } = useAuth();
  const [text, setText] = useState('');

  const comments = report.comments || [];
  const shown = limit ? comments.slice(0, limit) : comments;

  const addComment = async () => {
    if (!text.trim()) return;
    if (!user) {
      toast('Please log in to comment.', 'info');
      return;
    }
    await comment(report.id, text.trim(), { en: user.displayName || 'You', np: 'तपाईं' });
    setText('');
    toast(`${t('rdAddComment')} ✓`, 'success');
  };

  return (
    <div>
      <div className="stack" style={{ gap: 'var(--sp-3)' }}>
        {shown.length ? (
          shown.map((c) => (
            <div key={c.id} className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
              <Avatar name={pick(c.author, lang)} size="sm" />
              <div className="card card--flat grow" style={{ background: 'var(--surface-2)', padding: 'var(--sp-3)', borderRadius: 'var(--radius)' }}>
                <div className="row row--between">
                  <b className="meta">{pick(c.author, lang)}</b>
                  <span className="meta">{new Date(c.at).toLocaleDateString(lang === 'np' ? 'ne-NP' : 'en-GB')}</span>
                </div>
                <p className="meta" style={{ margin: '4px 0 0' }}>{pick(c.text, lang)}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="meta">{t('rdNoComments')}</p>
        )}
      </div>

      <div className="row mt-2" style={{ alignItems: 'flex-end' }}>
        <label className="sr-only" htmlFor={`comment-box-${report.id}`}>{t('rdCommentPlaceholder')}</label>
        <textarea
          id={`comment-box-${report.id}`}
          className="input textarea grow"
          style={{ minHeight: 64 }}
          placeholder={t('rdCommentPlaceholder')}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn btn--primary" onClick={addComment} aria-label={t('rdAddComment')}>
          <Icon name="send" size={16} />
        </button>
      </div>
    </div>
  );
}
