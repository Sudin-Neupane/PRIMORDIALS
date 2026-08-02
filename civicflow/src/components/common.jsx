/**
 * CivicFlow — Common UI primitives: pills, badges, avatars, skeletons,
 * empty states, section headers, modal + drawer shells.
 */

import { useEffect } from 'react';
import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export const STATUS_META = {
  new: { key: 'statusNew', cls: 'pill--new', dot: 'status-dot--new', icon: 'dot' },
  'under-review': { key: 'statusUnderReview', cls: 'pill--review', dot: 'status-dot--review', icon: 'eye' },
  'in-progress': { key: 'statusInProgress', cls: 'pill--progress', dot: 'status-dot--progress', icon: 'wrench' },
  resolved: { key: 'statusResolved', cls: 'pill--resolved', dot: 'status-dot--resolved', icon: 'checkCircle' },
  rejected: { key: 'statusRejected', cls: 'pill--rejected', dot: 'status-dot--rejected', icon: 'x' },
};

export const PRIORITY_META = {
  critical: { key: 'prioCritical', cls: 'pill--rejected' },
  high: { key: 'prioHigh', cls: 'pill--progress' },
  medium: { key: 'prioMedium', cls: 'pill--review' },
  low: { key: 'prioLow', cls: 'pill--neutral' },
};

/** Map a report status value to its i18n dictionary key (used across pages). */
export const statusLabelKey = (status) =>
  ({
    new: 'statusNew',
    'under-review': 'statusUnderReview',
    'in-progress': 'statusInProgress',
    resolved: 'statusResolved',
    rejected: 'statusRejected',
  }[status] || 'statusNew');

export function StatusPill({ status, pulse }) {
  const { t } = useLanguage();
  const meta = STATUS_META[status] || STATUS_META.new;
  return (
    <span className={`pill ${meta.cls} ${pulse ? 'status-pulse' : ''}`} role="status">
      <Icon name={meta.icon} size={13} />
      {t(meta.key)}
    </span>
  );
}

export function PriorityPill({ priority }) {
  const { t } = useLanguage();
  const meta = PRIORITY_META[priority] || PRIORITY_META.medium;
  return <span className={`pill ${meta.cls}`}>{t(meta.key)}</span>;
}

export function CategoryTag({ category, withIcon = true }) {
  const { t } = useLanguage();
  const map = {
    road: 'catRoad',
    electricity: 'catElectricity',
    water: 'catWater',
    sanitation: 'catSanitation',
    environment: 'catEnvironment',
    others: 'catOthers',
  };
  const iconName =
    category === 'health' || category === 'education' || category === 'agriculture' || category === 'disaster'
      ? category
      : category;
  return (
    <span className="pill pill--neutral">
      {withIcon && <Icon name={iconName} size={13} />}
      {map[category] ? t(map[category]) : category}
    </span>
  );
}

export function VerifyBadge({ role = 'citizen' }) {
  const { t } = useLanguage();
  const label =
    role === 'official'
      ? t('pfVerifiedOfficial')
      : role === 'moderator'
        ? t('pfVerifiedModerator')
        : t('pfVerifiedCitizen');
  const cls = role === 'official' ? 'verify-badge--official' : role === 'moderator' ? 'verify-badge--moderator' : '';
  return (
    <span className={`verify-badge ${cls}`} title={label}>
      <Icon name="verified" size={11} strokeWidth={3} />
      {label}
    </span>
  );
}

export function Avatar({ name, size = 'md', role }) {
  const initials = (name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const cls = size === 'lg' ? 'avatar--lg' : size === 'sm' ? 'avatar--sm' : '';
  const tone = role === 'official' ? { background: '#E7F2E7', color: '#1B5E20' } : {};
  return (
    <span className={`avatar ${cls}`} style={tone} aria-hidden="true">
      {initials}
    </span>
  );
}

export function Skeleton({ className = '', style }) {
  return <div className={`skeleton ${className}`} style={style} aria-hidden="true" />;
}

export function SkeletonCards({ n = 3, height = 220 }) {
  return (
    <div className="grid" style={{ gap: 'var(--grid-gap)' }} aria-busy="true" aria-label="Loading">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="col-4">
          <Skeleton style={{ height, borderRadius: 'var(--radius-lg)' }} />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon = 'search', title, body, action }) {
  return (
    <div className="card text-center" style={{ padding: 'var(--sp-7)' }}>
      <Icon name={icon} size={40} className="mx-auto" style={{ color: 'var(--text-tertiary)', marginBottom: 12 }} />
      <h3 className="h4" style={{ marginBottom: 6 }}>{title}</h3>
      {body && <p className="text-secondary" style={{ maxWidth: 420, margin: '0 auto' }}>{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function SectionHead({ title, more, moreTo, icon }) {
  return (
    <div className="section-head">
      <h2 style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
        {icon && <Icon name={icon} size={22} style={{ color: 'var(--color-citizen)' }} />}
        {title}
      </h2>
      {more && (
        <a href={moreTo} className="link-more">
          {more} <Icon name="chevronRight" size={14} />
        </a>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal__head">
          <h3>{title}</h3>
          <button className="btn--icon" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div>{children}</div>
        {footer && <div className="mt-3 row row--end">{footer}</div>}
      </div>
    </div>
  );
}

export function Drawer({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <>
      <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer__head">
          <h3 className="h4">{title}</h3>
          <button className="btn--icon" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div className="drawer__body">{children}</div>
        {footer && <div className="drawer__foot">{footer}</div>}
      </aside>
    </>
  );
}

export function Field({ label, hint, error, children, htmlFor }) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error" role="alert">{error}</span>}
    </div>
  );
}

export function ToggleRow({ checked, onChange, label, desc, id }) {
  return (
    <div className="row row--between" style={{ padding: 'var(--sp-2) 0', minHeight: 44 }}>
      <div>
        <div style={{ fontWeight: 'var(--fw-semibold)', fontSize: 'var(--fs-body-sm)' }}>{label}</div>
        {desc && <div className="meta">{desc}</div>}
      </div>
      <label className="toggle">
        <input type="checkbox" id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="toggle__track" aria-hidden="true" />
        <span className="sr-only">{label}</span>
      </label>
    </div>
  );
}

export function InlineError({ message, onRetry }) {
  return (
    <div className="card text-center" role="alert">
      <Icon name="alert" size={30} style={{ color: 'var(--color-danger)', margin: '0 auto 8px' }} />
      <p className="text-danger" style={{ fontWeight: 'var(--fw-semibold)' }}>{message}</p>
      {onRetry && (
        <button className="btn btn--secondary btn--sm mt-1" onClick={onRetry}>
          <Icon name="refresh" size={14} /> Retry
        </button>
      )}
    </div>
  );
}
