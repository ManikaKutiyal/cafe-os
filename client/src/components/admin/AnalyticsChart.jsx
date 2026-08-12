import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import InfoTooltip from '../ui/InfoTooltip';

const TIP = ({ active, payload, label, valuePrefix = '', valueSuffix = '' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#FFFCF9', border: '1px solid #E0CCBA',
      borderRadius: 10, padding: '10px 14px', fontSize: 13,
      boxShadow: '0 6px 16px rgba(75, 46, 43, 0.1)',
    }}>
      <div style={{ color: '#9C7A60', fontSize: 11, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || '#6B3E26', fontWeight: 700 }}>
          {valuePrefix}{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}{valueSuffix}
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsChart({
  type = 'bar', data = [], dataKey = 'count', xKey = 'date', title, subtitle,
  color = '#6B3E26', height = 220, valuePrefix = '', valueSuffix = '',
  emptyTitle = 'No data available', emptySubtitle = '',
  actions = null,
  onPointClick = null,
  tooltip = '',
}) {
  const axisStyle = { fontSize: 11, fill: '#9C7A60' };
  const gradId = `grad-${dataKey}-${color.replace('#','')}`;
  const gradLineId = `grad-line-${dataKey}-${color.replace('#','')}`;
  const interactive = typeof onPointClick === 'function';

  const handlePointClick = (state) => {
    if (!interactive) return;
    const payload = state?.activePayload?.[0]?.payload;
    if (payload) onPointClick(payload);
  };

  const tickFormatter = xKey === 'date'
    ? (val) => {
        try {
          const d = new Date(val);
          return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        } catch { return val; }
      }
    : (val) => val;

  const tickInterval = data.length > 14 ? Math.floor(data.length / 6) : 0;

  return (
    <div style={{
      background: '#FFFFFF', border: '1px solid #E0CCBA',
      borderRadius: 'var(--radius-card)', padding: '20px 24px',
      flex: 1, minWidth: 260, boxShadow: '0 1px 3px rgba(75, 46, 43, 0.06)',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      cursor: interactive ? 'pointer' : 'default',
    }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(75, 46, 43, 0.1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(75, 46, 43, 0.06)'; }}
    >
      {title && (
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1B1410', display: 'flex', alignItems: 'center', gap: 6 }}>
              {title}
              {tooltip && <InfoTooltip text={tooltip} size={14} />}
            </div>
            {subtitle && <div style={{ fontSize: 11, color: '#9C7A60', marginTop: 2 }}>{subtitle}</div>}
            <div style={{ height: 2, width: 28, background: color, borderRadius: 2, marginTop: 6, opacity: 0.6 }} />
          </div>
          {actions}
        </div>
      )}
      {(!data || data.length === 0) ? (
        <div style={{ height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9C7A60', gap: 8, textAlign: 'center', padding: '0 16px' }}>
          <BarChart3 size={28} color="#C8B5A4" strokeWidth={1.5} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#4B2E2B' }}>{emptyTitle}</span>
          {emptySubtitle ? <span style={{ fontSize: 12, maxWidth: 260 }}>{emptySubtitle}</span> : null}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          {type === 'bar' ? (
            <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} onClick={handlePointClick}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.85} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.45} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E0CCBA" vertical={false} />
              <XAxis dataKey={xKey} tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={tickFormatter} interval={tickInterval} />
              <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
              <Tooltip content={<TIP valuePrefix={valuePrefix} valueSuffix={valueSuffix} />} cursor={{ fill: 'rgba(198,124,78,0.06)' }} />
              <Bar dataKey={dataKey} fill={`url(#${gradId})`} radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : type === 'area' ? (
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} onClick={handlePointClick}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"  stopColor={color} stopOpacity={0.2} />
                  <stop offset="60%" stopColor={color} stopOpacity={0.06} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E0CCBA" vertical={false} />
              <XAxis dataKey={xKey} tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={tickFormatter} interval={tickInterval} />
              <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
              <Tooltip content={<TIP valuePrefix={valuePrefix} valueSuffix={valueSuffix} />} />
              <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} fill={`url(#${gradId})`} dot={false} activeDot={{ r: 5, fill: color, strokeWidth: 2, stroke: '#FFFFFF' }} />
            </AreaChart>
          ) : (
            <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} onClick={handlePointClick}>
              <defs>
                <linearGradient id={gradLineId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6B3E26" />
                  <stop offset="100%" stopColor="#A67C52" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E0CCBA" vertical={false} />
              <XAxis dataKey={xKey} tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={tickFormatter} interval={tickInterval} />
              <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
              <Tooltip content={<TIP valuePrefix={valuePrefix} valueSuffix={valueSuffix} />} />
              <Line type="monotone" dataKey={dataKey} stroke={`url(#${gradLineId})`} strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: color, strokeWidth: 2, stroke: '#FFFFFF' }} />
            </LineChart>
          )}
        </ResponsiveContainer>
      )}
    </div>
  );
}
