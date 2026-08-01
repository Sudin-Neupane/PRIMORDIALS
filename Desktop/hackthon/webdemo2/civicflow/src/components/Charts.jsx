/**
 * CivicFlow chart wrappers built with plain SVG so local development does not
 * depend on the broken transitive chart package tree.
 */

const VIEWBOX = 320;
const PALETTE = ['#1976D2', '#2E7D32', '#FBC02D', '#FB8C00', '#7E57C2', '#00897B', '#E53935', '#5C6BC0', '#8D6E63', '#F06292'];

const CAT_LABEL = {
  road: 'Road & Infrastructure',
  electricity: 'Electricity',
  water: 'Water Supply',
  sanitation: 'Sanitation',
  environment: 'Environment',
  others: 'Others',
  health: 'Health',
  education: 'Education',
  agriculture: 'Agriculture',
  disaster: 'Disaster',
};

const STATUS_LABEL = {
  new: 'New',
  'under-review': 'Under Review',
  'in-progress': 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function sumValues(data) {
  return data.reduce((total, item) => total + (Number(item.value) || 0), 0);
}

function polarToCartesian(cx, cy, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeArc(cx, cy, radius, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function ChartBox({ height, children, title, summary }) {
  return (
    <div style={{ position: 'relative', width: '100%', height, minHeight: height }}>
      {children}
      <span className="sr-only">{title ? `${title}: ` : ''}{summary}</span>
    </div>
  );
}

export function DonutChart({ data, height = 240, showLegend = true, title }) {
  const total = sumValues(data) || 1;
  let cursor = -90;
  const arcs = data.map((item, index) => {
    const value = Number(item.value) || 0;
    const sweep = (value / total) * 360;
    const start = cursor;
    const end = cursor + sweep;
    cursor = end;
    return {
      key: `${item.name}-${index}`,
      fill: PALETTE[index % PALETTE.length],
      label: CAT_LABEL[item.name] || item.name,
      value,
      path: describeArc(160, 120, 76, start, end),
    };
  });

  return (
    <ChartBox height={height} title={title} summary={data.map((d) => `${CAT_LABEL[d.name] || d.name} ${d.value}`).join(', ')}>
      <svg viewBox="0 0 320 240" width="100%" height={height} role="img" aria-hidden="true">
        <circle cx="160" cy="120" r="76" fill="none" stroke="var(--border)" strokeWidth="28" opacity="0.45" />
        {arcs.map((arc) => (
          <path key={arc.key} d={arc.path} fill="none" stroke={arc.fill} strokeWidth="28" strokeLinecap="round" />
        ))}
        <circle cx="160" cy="120" r="52" fill="var(--surface, #fff)" />
        <text x="160" y="117" textAnchor="middle" fontSize="26" fontWeight="800" fill="var(--text-primary)">{Math.round(total)}</text>
        <text x="160" y="136" textAnchor="middle" fontSize="11" fill="var(--text-secondary)">Total</text>
      </svg>
      {showLegend && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 }}>
          {arcs.map((arc) => (
            <div key={arc.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span style={{ width: 10, height: 10, borderRadius: 999, background: arc.fill, display: 'inline-block' }} />
              <span>{arc.label}</span>
            </div>
          ))}
        </div>
      )}
    </ChartBox>
  );
}

export function TrendLineChart({ data, height = 260, labelY }) {
  const plotTop = 20;
  const plotBottom = 210;
  const plotLeft = 28;
  const plotRight = 300;
  const values = data.map((item) => Number(item.count) || 0);
  const maxValue = Math.max(1, ...values);
  const points = data.map((item, index) => {
    const x = plotLeft + (index * (plotRight - plotLeft)) / Math.max(1, data.length - 1);
    const y = plotBottom - ((Number(item.count) || 0) / maxValue) * (plotBottom - plotTop);
    return { x, y, label: item.label, value: item.count };
  });
  const polyline = points.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <ChartBox
      height={height}
      title={labelY || 'Reports trend'}
      summary={data.map((item) => `${item.label} ${item.count}`).join(', ')}
    >
      <svg viewBox="0 0 320 240" width="100%" height={height} role="img" aria-hidden="true">
        <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" strokeWidth="1.5" />
        <line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="var(--border)" strokeWidth="1.5" />
        {[0.25, 0.5, 0.75, 1].map((tick, index) => {
          const y = plotBottom - tick * (plotBottom - plotTop);
          return (
            <g key={index}>
              <line x1={plotLeft} y1={y} x2={plotRight} y2={y} stroke="var(--border)" strokeDasharray="4 4" opacity="0.6" />
              <text x={18} y={y + 4} textAnchor="end" fontSize="10" fill="var(--text-secondary)">{Math.round(tick * maxValue)}</text>
            </g>
          );
        })}
        {polyline && <polyline points={polyline} fill="none" stroke="#1976D2" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle cx={point.x} cy={point.y} r="4.5" fill="#1976D2" />
            <text x={point.x} y={226} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">{point.label}</text>
          </g>
        ))}
      </svg>
    </ChartBox>
  );
}

export function DistrictBarChart({ data, height = 260, vertical = false }) {
  const plotTop = 20;
  const plotBottom = vertical ? 220 : 200;
  const plotLeft = vertical ? 74 : 30;
  const plotRight = 300;
  const maxValue = Math.max(1, ...data.map((item) => Number(item.value) || 0));
  const slotSize = (plotBottom - plotTop) / Math.max(1, data.length);

  return (
    <ChartBox height={height} title="District reports" summary={data.map((item) => `${item.name} ${item.value}`).join(', ')}>
      <svg viewBox="0 0 320 240" width="100%" height={height} role="img" aria-hidden="true">
        <line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="var(--border)" strokeWidth="1.5" />
        <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" strokeWidth="1.5" />
        {data.map((item, index) => {
          const value = Number(item.value) || 0;
          const fill = '#2E7D32';
          if (vertical) {
            const barHeight = 20;
            const y = plotTop + index * slotSize + (slotSize - barHeight) / 2;
            const barWidth = ((value / maxValue) * (plotRight - plotLeft - 24));
            return (
              <g key={item.name}>
                <text x="18" y={y + 14} fontSize="10" fill="var(--text-secondary)">{CAT_LABEL[item.name] || item.name}</text>
                <rect x={plotLeft} y={y} width={clamp(barWidth, 0, plotRight - plotLeft)} height={barHeight} rx="5" fill={fill} />
                <text x={plotLeft + clamp(barWidth, 0, plotRight - plotLeft) + 6} y={y + 14} fontSize="10" fill="var(--text-secondary)">{value}</text>
              </g>
            );
          }
          const barWidth = 36;
          const gap = (plotRight - plotLeft) / Math.max(1, data.length);
          const x = plotLeft + index * gap + (gap - barWidth) / 2;
          const barHeight = ((value / maxValue) * (plotBottom - plotTop - 16));
          return (
            <g key={item.name}>
              <rect x={x} y={plotBottom - barHeight} width={barWidth} height={barHeight} rx="5" fill={fill} />
              <text x={x + barWidth / 2} y={226} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">{CAT_LABEL[item.name] || item.name}</text>
              <text x={x + barWidth / 2} y={plotBottom - barHeight - 6} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">{value}</text>
            </g>
          );
        })}
      </svg>
    </ChartBox>
  );
}

export function ResolutionRadial({ value, height = 220, label }) {
  const safeValue = clamp(Number(value) || 0, 0, 100);
  const circumference = 2 * Math.PI * 72;
  const dashOffset = circumference * (1 - safeValue / 100);
  return (
    <ChartBox height={height} title={label || 'Resolution rate'} summary={`${label || 'Resolution rate'} ${safeValue}%`}>
      <svg viewBox="0 0 320 220" width="100%" height={height} role="img" aria-hidden="true">
        <circle cx="160" cy="110" r="72" fill="none" stroke="var(--border)" strokeWidth="18" opacity="0.5" />
        <circle
          cx="160"
          cy="110"
          r="72"
          fill="none"
          stroke="#388E3C"
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 160 110)"
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
        <span style={{ fontSize: 30, fontWeight: 800, color: 'var(--color-success)' }}>{safeValue}%</span>
        <span className="meta">{label}</span>
      </div>
    </ChartBox>
  );
}

export function StatusBarChart({ data, height = 260 }) {
  const named = data.map((d) => ({ ...d, label: STATUS_LABEL[d.name] || d.name, value: Number(d.value) || 0 }));
  const maxValue = Math.max(1, ...named.map((item) => item.value));
  const plotTop = 20;
  const plotBottom = 200;
  const plotLeft = 30;
  const plotRight = 300;
  const gap = (plotRight - plotLeft) / Math.max(1, named.length);

  return (
    <ChartBox height={height} title="Status distribution" summary={named.map((item) => `${item.label} ${item.value}`).join(', ')}>
      <svg viewBox="0 0 320 240" width="100%" height={height} role="img" aria-hidden="true">
        <line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="var(--border)" strokeWidth="1.5" />
        <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" strokeWidth="1.5" />
        {named.map((item, index) => {
          const x = plotLeft + index * gap + 12;
          const barWidth = 28;
          const barHeight = ((item.value / maxValue) * (plotBottom - plotTop - 16));
          const colors = ['#0288D1', '#FBC02D', '#FB8C00', '#388E3C', '#D32F2F'];
          return (
            <g key={item.name}>
              <rect x={x} y={plotBottom - barHeight} width={barWidth} height={barHeight} rx="5" fill={colors[index % colors.length]} />
              <text x={x + barWidth / 2} y={226} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">{item.label}</text>
              <text x={x + barWidth / 2} y={plotBottom - barHeight - 6} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">{item.value}</text>
            </g>
          );
        })}
      </svg>
    </ChartBox>
  );
}
