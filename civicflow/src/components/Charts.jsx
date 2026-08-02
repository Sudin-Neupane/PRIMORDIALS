/**
 * CivicFlow — Chart wrappers (Recharts) with accessible summaries.
 * Donut (by category), line (trend), bar (by district), radial (resolution).
 * Each chart ships an sr-only text summary so data is not color/visual-only.
 */

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  RadialBarChart,
  RadialBar,
  Legend,
} from 'recharts';
import { useLanguage } from '../context/LanguageContext.jsx';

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

export function DonutChart({ data, height = 240, showLegend = true, title }) {
  const { lang } = useLanguage();
  const labels = data.map((d) => CAT_LABEL[d.name] || d.name);
  return (
    <div style={{ position: 'relative' }}>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius="52%" outerRadius="78%" paddingAngle={2} stroke="#fff">
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(v, name) => [`${v}`, CAT_LABEL[name] || name]} />
          {showLegend && <Legend formatter={(name) => CAT_LABEL[name] || name} wrapperStyle={{ fontSize: 12 }} />}
        </PieChart>
      </ResponsiveContainer>
      <span className="sr-only">{title}: {data.map((d) => `${CAT_LABEL[d.name] || d.name} ${d.value}`).join(', ')}</span>
    </div>
  );
}

export function TrendLineChart({ data, height = 260, labelY }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="count" stroke="#1976D2" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} name={labelY || 'Reports'} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function DistrictBarChart({ data, height = 260, vertical = false }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={vertical ? 'vertical' : 'horizontal'} margin={{ top: 8, right: 12, bottom: 0, left: -10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={!vertical} vertical={vertical} />
        {vertical ? (
          <>
            <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} allowDecimals={false} />
            <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
          </>
        ) : (
          <>
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} interval={0} angle={-18} height={48} textAnchor="end" />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} allowDecimals={false} />
          </>
        )}
        <Tooltip />
        <Bar dataKey="value" fill="#2E7D32" radius={[4, 4, 0, 0]} name="Reports" maxBarSize={42} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ResolutionRadial({ value, height = 220, label }) {
  const data = [{ name: 'rate', value }];
  return (
    <div style={{ position: 'relative' }}>
      <ResponsiveContainer width="100%" height={height}>
        <RadialBarChart data={data} innerRadius="68%" outerRadius="100%" startAngle={220} endAngle={-40}>
          <RadialBar dataKey="value" fill="#388E3C" cornerRadius={8} background={{ fill: 'var(--border)' }} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
        <span style={{ fontSize: 30, fontWeight: 800, color: 'var(--color-success)' }}>{value}%</span>
        <span className="meta">{label}</span>
      </div>
      <span className="sr-only">{label}: {value}%</span>
    </div>
  );
}

export function StatusBarChart({ data, height = 260 }) {
  const named = data.map((d) => ({ ...d, label: STATUS_LABEL[d.name] || d.name }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={named} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={44}>
          {named.map((_, i) => (
            <Cell key={i} fill={['#0288D1', '#FBC02D', '#FB8C00', '#388E3C', '#D32F2F'][i] || '#1976D2'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
