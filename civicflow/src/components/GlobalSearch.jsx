/**
 * CivicFlow — GlobalSearch (nav bar, Google-style).
 * Live search-as-you-type across the whole platform:
 *   - Reports: title, description, ID, place, district, category, author name
 *   - People: report authors (by name) → their reports
 *   - News: headlines (source-labelled)
 * Grouped dropdown with match highlighting, keyboard navigation
 * (↑/↓ + Enter + Esc), click-outside close, and a "See all results" footer
 * that lands on the Reports list with the query applied.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, CATEGORY_ICONS } from './icons.jsx';
import { StatusPill, Avatar } from './common.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useNews } from '../context/NewsContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { pick } from '../data/i18n.js';

const MAX_REPORTS = 5;
const MAX_PEOPLE = 3;
const MAX_NEWS = 3;

/** Case-insensitive substring match. */
function matchIndex(hay, needle) {
  if (!needle) return -1;
  return hay.toLowerCase().indexOf(needle.toLowerCase());
}

export default function GlobalSearch() {
  const { t, lang, pick } = useLanguage();
  const { publicReports: reports } = useReports();
  const { news } = useNews();
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const term = q.trim().toLowerCase();

  // close on outside click
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const results = useMemo(() => {
    if (term.length < 1) return null;

    const reportHits = reports
      .filter((r) => {
        const hay = [
          r.id,
          pick(r.title, 'en'),
          pick(r.title, 'np'),
          pick(r.description, 'en'),
          pick(r.description, 'np'),
          r.place || '',
          r.district || '',
          r.category || '',
          pick(r.author?.name, 'en') || '',
          pick(r.author?.name, 'np') || '',
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(term);
      })
      .slice(0, MAX_REPORTS);

    // People = unique authors with a matching name
    const peopleMap = new Map();
    reports.forEach((r) => {
      const nameEn = pick(r.author?.name, 'en');
      const nameNp = pick(r.author?.name, 'np');
      if (!nameEn) return;
      if (nameEn.toLowerCase().includes(term) || (nameNp || '').toLowerCase().includes(term)) {
        if (!peopleMap.has(nameEn)) {
          peopleMap.set(nameEn, { name: nameEn, nameObj: r.author?.name, count: 0, verified: !!r.author?.verified });
        }
        peopleMap.get(nameEn).count += 1;
      }
    });
    const people = [...peopleMap.values()].slice(0, MAX_PEOPLE);

    const newsHits = news
      .filter((n) => {
        const hay = `${pick(n.headline, 'en')} ${pick(n.headline, 'np')} ${pick(n.summary, 'en')} ${pick(n.source, 'en')}`.toLowerCase();
        return hay.includes(term);
      })
      .slice(0, MAX_NEWS);

    if (!reportHits.length && !people.length && !newsHits.length) return { empty: true };
    return { reports: reportHits, people, news: newsHits };
  }, [term, reports, news, pick]);

  const flatItems = useMemo(() => {
    if (!results || results.empty) return [];
    return [
      ...results.reports.map((r) => ({ kind: 'report', id: r.id })),
      ...results.people.map((p) => ({ kind: 'person', id: p.name })),
      ...results.news.map((n) => ({ kind: 'news', id: n.id })),
    ];
  }, [results]);

  const isOpen = open && term.length >= 1 && !!results;

  const go = (url) => {
    setOpen(false);
    setQ('');
    navigate(url);
  };

  const submitAll = () => {
    if (!term) return;
    go(`/reports?q=${encodeURIComponent(q.trim())}`);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(flatItems.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIdx >= 0 && flatItems[activeIdx]) {
        const it = flatItems[activeIdx];
        if (it.kind === 'report') go(`/reports/${it.id}`);
        else if (it.kind === 'person') go(`/reports?q=${encodeURIComponent(it.id)}`);
        else go('/news');
      } else {
        submitAll();
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  /** Highlight the matched part of a string. */
  const hl = (text) => {
    const idx = matchIndex(text, term);
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="search-hl">{text.slice(idx, idx + term.length)}</mark>
        {text.slice(idx + term.length)}
      </>
    );
  };

  return (
    <div className="global-search" ref={wrapRef}>
      <label className="sr-only" htmlFor="global-search">Global search</label>
      <input
        id="global-search"
        ref={inputRef}
        type="search"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls="global-search-results"
        aria-autocomplete="list"
        placeholder={t('searchPlaceholder')}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActiveIdx(-1);
        }}
        onKeyDown={onKeyDown}
      />
      <span className="search-icon" aria-hidden="true"><Icon name="search" size={18} /></span>

      {isOpen && (
        <div id="global-search-results" className="gs-panel" role="listbox" aria-label="Search results">
          {results.empty ? (
            <div className="gs-empty">
              <Icon name="search" size={22} />
              <span>No results for “{q.trim()}”</span>
              <span className="meta">Try a report title, report ID, person, or place.</span>
            </div>
          ) : (
            <>
              {results.reports.length > 0 && (
                <div className="gs-group">
                  <div className="gs-group__label">{t('navReports')}</div>
                  {results.reports.map((r, i) => (
                    <button
                      key={r.id}
                      type="button"
                      role="option"
                      aria-selected={activeIdx === i}
                      className={`gs-item ${activeIdx === i ? 'is-active' : ''}`}
                      onMouseEnter={() => setActiveIdx(i)}
                      onClick={() => go(`/reports/${r.id}`)}
                    >
                      <span className="gs-item__icon" aria-hidden="true">
                        <Icon name={CATEGORY_ICONS[r.category] || 'report'} size={16} />
                      </span>
                      <span className="gs-item__main">
                        <span className="gs-item__title">{hl(pick(r.title, lang) || r.id)}</span>
                        <span className="gs-item__meta">
                          {r.id} · {pick(r.author?.name, lang)} · {r.place || r.district}
                        </span>
                      </span>
                      <StatusPill status={r.status} />
                    </button>
                  ))}
                </div>
              )}

              {results.people.length > 0 && (
                <div className="gs-group">
                  <div className="gs-group__label">{t('navCommunityVotes')}</div>
                  {results.people.map((p, i) => {
                    const idx = results.reports.length + i;
                    return (
                      <button
                        key={p.name.en}
                        type="button"
                        role="option"
                        aria-selected={activeIdx === idx}
                        className={`gs-item ${activeIdx === idx ? 'is-active' : ''}`}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => go(`/reports?q=${encodeURIComponent(p.name.en)}`)}
                      >
                        <Avatar name={p.name.en} size="sm" />
                        <span className="gs-item__main">
                          <span className="gs-item__title">{hl(p.nameObj ? pick(p.nameObj, lang) : p.name)}</span>
                          <span className="gs-item__meta">
                            {p.count} {t('reports').toLowerCase()}
                            {p.verified && <> · <Icon name="verified" size={11} /> {t('verified')}</>}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {results.news.length > 0 && (
                <div className="gs-group">
                  <div className="gs-group__label">{t('navNews')}</div>
                  {results.news.map((n, i) => {
                    const idx = results.reports.length + results.people.length + i;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        role="option"
                        aria-selected={activeIdx === idx}
                        className={`gs-item ${activeIdx === idx ? 'is-active' : ''}`}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => go('/news')}
                      >
                        <span className="gs-item__icon gs-item__icon--news" aria-hidden="true">
                          <Icon name="newspaper" size={16} />
                        </span>
                        <span className="gs-item__main">
                          <span className="gs-item__title">{hl(pick(n.headline, lang))}</span>
                          <span className="gs-item__meta">{pick(n.source, lang)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button type="button" className="gs-all" onClick={submitAll}>
                {t('search')} “{q.trim()}” — {t('viewAll')} <Icon name="chevronRight" size={14} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
