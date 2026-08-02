/**
 * CivicFlow — Icon library (inline SVG, stroke-based, currentColor).
 * Accessible: aria-hidden by default; use `label` prop for standalone icons.
 */

const PATHS = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></>,
  dashboard: <><rect x="3" y="3" width="7.5" height="9" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="5.5" rx="1.5" /><rect x="13.5" y="12" width="7.5" height="9" rx="1.5" /><rect x="3" y="15.5" width="7.5" height="5.5" rx="1.5" /></>,
  report: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 13h6M9 17h6" /></>,
  clipboard: <><rect x="5" y="4" width="14" height="18" rx="2" /><path d="M9 4V2h6v2M9 4h6" /><path d="M9 12h6M9 16h6" /></>,
  track: <><circle cx="12" cy="12" r="9" /><path d="M12 3v9l6 4" /></>,
  route: <><circle cx="6" cy="19" r="2.5" /><circle cx="18" cy="5" r="2.5" /><path d="M8.5 19H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" /></>,
  analytics: <><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></>,
  impact: <><path d="M12 3l2.4 5.2 5.6.7-4.1 3.9 1 5.6-4.9-2.7-4.9 2.7 1-5.6L4 8.9l5.6-.7z" /></>,
  sparkles: <><path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z" /><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1 1-1.1 1.8" /><path d="M12 17h.01" /></>,
  medical: <><path d="M12 3v18M3 12h18" /></>,
  newspaper: <><path d="M4 4h13a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2z" /><path d="M19 8h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4" /><path d="M7 8h7M7 12h7M7 16h4" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>,
  bookmark: <><path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></>,
  votes: <><circle cx="8" cy="9" r="3.5" /><circle cx="16.5" cy="12" r="2.5" /><path d="M3 19a5 5 0 0 1 5-4M14 19a5 5 0 0 1 5-4" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 5a3.5 3.5 0 0 1 0 6.8M17.5 14.5a6 6 0 0 1 4 5.5" /></>,
  shield: <><path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5z" /><path d="M9 12l2 2 4-4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  bellRing: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /><path d="M12 2v1" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>,
  login: <><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /></>,
  chevronRight: <path d="M9 6l6 6-6 6" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  chevronLeft: <path d="M15 6l-6 6 6 6" />,
  arrowRight: <><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></>,
  arrowLeft: <><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></>,
  arrowUp: <><path d="M12 19V5" /><path d="M6 11l6-6 6 6" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  close: <><path d="M6 6l12 12M18 6L6 18" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z" /></>,
  mapPin: <><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  upload: <><path d="M12 16V4" /><path d="M6 10l6-6 6 6" /><path d="M4 20h16" /></>,
  check: <path d="M4 12.5l5 5L20 6.5" />,
  checkCircle: <><circle cx="12" cy="12" r="9" /><path d="M8.5 12.5l2.5 2.5 4.5-5" /></>,
  x: <><path d="M6 6l12 12M18 6L6 18" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.5M8.2 13.2l7.6 4.5" /></>,
  comment: <><path d="M21 12a8 8 0 0 1-8 8H4l2.5-2.9A8 8 0 1 1 21 12z" /></>,
  external: <><path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" /></>,
  thumbs: <><path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z" /><path d="M7 11l4-8a2.5 2.5 0 0 1 4.5 1.5L15 9h4.5a2 2 0 0 1 2 2.4l-1.6 7a2 2 0 0 1-2 1.6H7" /></>,
  flame: <><path d="M12 3c1 3-2 4-2 7a2 2 0 0 0 4 0c0-1 .2-1.7.6-2.4A7 7 0 0 1 19 15a7 7 0 0 1-14 0c0-4 4-6 7-12z" /></>,
  alert: <><path d="M12 3l10 18H2z" /><path d="M12 10v4M12 17.5v.01" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  filter: <><path d="M4 5h16M7 12h10M10 19h4" /></>,
  eye: <><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="2.5" /></>,
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  star: <path d="M12 3l2.4 5.2 5.6.7-4.1 3.9 1 5.6-4.9-2.7-4.9 2.7 1-5.6L4 8.9l5.6-.7z" />,
  wrench: <path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6l-3.2 3.2-2.8-.6-.6-2.8z" />,
  message: <><path d="M21 12a8 8 0 0 1-8 8H4l2.5-2.9A8 8 0 1 1 21 12z" /><path d="M8 10h8M8 14h5" /></>,
  send: <><path d="M21 3L10 14" /><path d="M21 3l-7 18-4-7-7-4z" /></>,
  dot: <circle cx="12" cy="12" r="4" />,
  refresh: <><path d="M21 12a9 9 0 1 1-2.6-6.3" /><path d="M21 3v6h-6" /></>,
  award: <><circle cx="12" cy="9" r="5.5" /><path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5" /></>,
  verified: <><circle cx="12" cy="12" r="9" /><path d="M8.5 12.5l2.5 2.5 4.5-5" /></>,
  zap: <path d="M13 2L4 14h6l-1 8 9-12h-6z" />,
  water: <><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" /></>,
  spray: <><path d="M6 9h4v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" /><path d="M4 9h8" /><path d="M10 3h4v4h-4z" /><path d="M15 6l2-1M17 10l2 1" /></>,
  tree: <><path d="M12 21v-6" /><path d="M12 15c-4 0-6-3-6-5.5C6 7 8 5 10.5 5c.8-1.5 2.5-2 4-1.2C16 4.5 16.5 5.8 16.5 7 18.5 7 20 9 20 11.5 20 14 18 15 12 15z" /></>,
  leaf: <><path d="M5 21c0-9 6-16 16-16 0 10-7 16-16 16z" /><path d="M5 21c3-6 7-9 12-11" /></>,
  bolt: <path d="M13 2L4 14h6l-1 8 9-12h-6z" />,
  bulb: <><path d="M9 18h6" /><path d="M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.8.6 1.3 1.5 1.4 2.3h5.2c.1-.8.6-1.7 1.4-2.3A7 7 0 0 0 12 2z" /></>,
  road: <><path d="M4 21L8 3M20 21l-4-18M8 3h8M8 3l-2 9h12l-2-9M8 12l-2 9M20 21l-2-9" /></>,
  traffic: <><circle cx="12" cy="4" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="20" r="1.6" /></>,
  cross: <><path d="M12 3v18M3 12h18" /><path d="M12 3c-2 2-2 4 0 6M12 21c2-2 2-4 0-6M3 12c2-2 4-2 6 0M21 12c-2 2-4 2-6 0" /></>,
  book: <><path d="M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2z" /><path d="M4 19a2 2 0 0 1 2-2h14" /><path d="M9 7h6" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M16 8l-2.5 5.5L8 16l2.5-5.5z" /></>,
  dove: <><path d="M21 4c-6 0-10 4-11 9-2-2-3-5-3-7 2 1 4 2 5 3C10 5 14 3 18 3c1 0 2 0 3 1z" /><path d="M6 15c-2 0-3-1-3-3 1 1 2 1.5 3 1.5" /><path d="M9 18c-1.5 1.5-3 2-5 2 2-1 3-2.5 4-5" /><path d="M15 13l2-2" /></>,
  temple: <><path d="M4 21v-8M20 21v-8M3 13l9-8 9 8M8 21v-6a4 4 0 0 1 8 0v6M5 8l7-5 7 5" /></>,
  stupa: <><path d="M12 2v3" /><path d="M12 5c2.5 0 4.5 2 4.5 4.5S14.5 14 12 14s-4.5-2-4.5-4.5S9.5 5 12 5z" /><path d="M7 14h10M5 21h14M12 14v7" /></>,
  mountain: <><path d="M3 20L10 5l4 8 3-4 4 11z" /><path d="M3 20h18" /></>,
  rhino: <><path d="M4 15c0-4 3-7 8-7h3c2 0 3-1 3-2 1 1 2 2 2 3l-1 2c2 1 3 3 3 5-2 0-4-1-6-3" /><circle cx="7" cy="12" r="1.2" /><path d="M9 12.5c2 1 4 1.5 7 1" /><path d="M12 15v3M8 15l-1 3M16 15l1 3" /></>,
  flower: <><circle cx="12" cy="12" r="2.5" /><path d="M12 9.5C9 9.5 7.5 7 9 5s5-1 5 2.5c0 2-1 2-2 2zM12 14.5c3 0 4.5 2.5 3 4.5s-5 1-5-2.5c0-2 1-2 2-2zM9.5 12C9.5 9 7 7.5 5 9s-1 5 2.5 5c2 0 2-1 2-2zM14.5 12c0-3 2.5-4.5 4.5-3s1 5-2.5 5c-2 0-2-1-2-2z" /></>,
  lotus: <><path d="M12 5c-2.5 0-4.5 2-4.5 4.5 0 .4.1.8.2 1.2C6.7 10.5 5.5 9.8 5.5 8.5 4 10 4 12.5 5.5 14c.5.5 1.2.8 2 .9.8 1.4 2.4 2.3 4.5 2.3s3.7-.9 4.5-2.3c.8-.1 1.5-.4 2-.9 1.5-1.5 1.5-4 0-5.5 0 1.3-1.2 2-2.2 2.2.1-.4.2-.8.2-1.2C16.5 7 14.5 5 12 5z" /></>,
  flag: <><path d="M5 21V3" /><path d="M5 4h13l-2.5 3.5L18 11H5" /></>,
  'flag-nepal': <><path d="M6 3h10l-2.5 4L16 11H6z" /><path d="M6 11h10l-2.5 4L16 19H6z" /><path d="M8 21h2" /></>,
  megaphone: <><path d="M3 11v2a1 1 0 0 0 1 1h2l11 5V5L6 10H4a1 1 0 0 0-1 1z" /><path d="M19 9a4 4 0 0 1 0 6" /><path d="M13 17v2.5a1.5 1.5 0 0 1-3 0V17" /></>,
  phone: <><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></>,
  location: <><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  bag: <><path d="M6 8h12l-1 13H7z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /><path d="M9 12h6" /></>,
  more: <><circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none" /></>,
  trash: <><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 14h10l1-14" /></>,
};

export function Icon({ name, size = 20, className = '', label, strokeWidth = 2, style, fill = 'none' }) {
  const path = PATHS[name] || PATHS.dot;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      focusable="false"
    >
      {path}
    </svg>
  );
}

export const CATEGORY_ICONS = {
  road: 'road',
  electricity: 'bolt',
  water: 'water',
  sanitation: 'spray',
  environment: 'tree',
  others: 'grid',
  health: 'cross',
  education: 'book',
  agriculture: 'leaf',
  disaster: 'alert',
  transport: 'route',
  flood: 'water',
};

export const CATEGORY_META = {
  road: { color: '#1976D2' },
  electricity: { color: '#F57F17' },
  water: { color: '#0288D1' },
  sanitation: { color: '#2E7D32' },
  environment: { color: '#388E3C' },
  others: { color: '#616161' },
  health: { color: '#D32F2F' },
  education: { color: '#6A4FA3' },
  agriculture: { color: '#558B2F' },
  disaster: { color: '#B23A48' },
  transport: { color: '#1976D2' },
  flood: { color: '#0288D1' },
};
