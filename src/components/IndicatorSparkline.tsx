import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine
} from 'recharts';
import { FinancialHealthIndicator, HealthStatus, TrendPoint } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';

interface IndicatorSparklineProps {
  indicator: FinancialHealthIndicator;
}

const STATUS_PALETTE: Record<HealthStatus, { stroke: string; fill: string; dot: string }> = {
  green: {
    stroke: '#10b981',
    fill: '#10b981',
    dot: '#059669'
  },
  orange: {
    stroke: '#f59e0b',
    fill: '#f59e0b',
    dot: '#d97706'
  },
  red: {
    stroke: '#f43f5e',
    fill: '#f43f5e',
    dot: '#e11d48'
  }
};

export const IndicatorSparkline: React.FC<IndicatorSparklineProps> = ({ indicator }) => {
  const { formatCompact } = useCurrency();
  const trend = indicator.trend || [];

  const formatPointValue = (val: number | undefined): string => {
    if (typeof val !== 'number' || Number.isNaN(val)) return '—';
    const unit = indicator.unit;
    if (unit === 'INR') return formatCompact(val);
    if (unit === '%') return `${val.toFixed(1)}%`;
    if (unit === 'Days') return `${Math.round(val)}d`;
    if (unit === 'Multiple') return `${val.toFixed(2)}x`;
    if (unit === 'Ratio') return val.toFixed(2);
    return `${val}`;
  };

  const formatDelta = (curr: number, prev: number): string => {
    const diff = curr - prev;
    const sign = diff > 0 ? '+' : diff < 0 ? '-' : '';
    const absDiff = Math.abs(diff);
    const unit = indicator.unit;
    if (unit === 'INR') {
      return `${diff >= 0 ? '+' : '-'}${formatCompact(absDiff)}`;
    }
    if (unit === '%') return `${sign}${absDiff.toFixed(1)}%`;
    if (unit === 'Days') return `${sign}${Math.round(absDiff)}d`;
    if (unit === 'Multiple') return `${sign}${absDiff.toFixed(2)}x`;
    if (unit === 'Ratio') return `${sign}${absDiff.toFixed(2)}`;
    return `${sign}${absDiff.toFixed(1)}`;
  };

  const { minDomain, maxDomain, momDeltaLabel, latestPoint, benchmarkValue } = useMemo(() => {
    if (trend.length === 0) {
      return {
        minDomain: 0,
        maxDomain: 100,
        momDeltaLabel: null as string | null,
        latestPoint: undefined as TrendPoint | undefined,
        benchmarkValue: indicator.benchmarkValue
      };
    }

    const values = trend.map(pt => pt.value);
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);
    const span = rawMax - rawMin;
    const pad = span > 0 ? span * 0.18 : Math.max(Math.abs(rawMax) * 0.12, 1);

    const latest = trend[trend.length - 1];
    const previous = trend.length >= 2 ? trend[trend.length - 2] : undefined;
    const delta = previous ? formatDelta(latest.value, previous.value) : null;

    return {
      minDomain: Math.max(0, rawMin - pad),
      maxDomain: rawMax + pad,
      momDeltaLabel: delta,
      latestPoint: latest,
      benchmarkValue: latest?.benchmark ?? indicator.benchmarkValue
    };
  }, [trend, indicator.benchmarkValue, indicator.unit, formatCompact]);

  const palette = STATUS_PALETTE[indicator.status];
  const gradientId = `sparkline-grad-${indicator.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (trend.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 font-semibold">6-Month MoM Trend</span>
          {momDeltaLabel && (
            <span
              className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                indicator.status === 'red'
                  ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                  : indicator.status === 'orange'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200/70'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
              }`}
              title="Month-over-Month change"
            >
              MoM {momDeltaLabel}
            </span>
          )}
        </div>
        <span className="font-mono text-slate-600 font-semibold">
          {latestPoint?.period}: {formatPointValue(latestPoint?.value)}
        </span>
      </div>

      <div className="h-[74px] w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={trend} margin={{ top: 6, right: 6, left: 6, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={palette.fill} stopOpacity={0.28} />
                <stop offset="95%" stopColor={palette.fill} stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="period"
              axisLine={false}
              tickLine={false}
              interval={0}
              height={16}
              tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 500 }}
            />

            <YAxis hide domain={[minDomain, maxDomain]} />

            {Number.isFinite(benchmarkValue) && (
              <ReferenceLine
                y={benchmarkValue}
                stroke="#94a3b8"
                strokeDasharray="3 3"
                strokeOpacity={0.7}
                ifOverflow="hidden"
              />
            )}

            <Tooltip
              cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '2 2' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const pt = payload[0]?.payload as TrendPoint | undefined;
                if (!pt) return null;
                return (
                  <div className="bg-slate-900 text-white px-2.5 py-1.5 rounded-lg shadow-lg border border-slate-700 text-[10px] space-y-0.5 pointer-events-none">
                    <div className="font-bold text-slate-300">{pt.period} Performance</div>
                    <div className="font-mono font-extrabold text-white">
                      {formatPointValue(pt.value)}
                    </div>
                    <div className="text-[9px] text-slate-400">
                      Target: {formatPointValue(pt.benchmark)}
                    </div>
                  </div>
                );
              }}
            />

            <Area
              type="monotone"
              dataKey="value"
              stroke={palette.stroke}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
              dot={(props: { cx?: number; cy?: number; index?: number; payload?: TrendPoint }) => {
                const { cx, cy, index, payload } = props;
                if (typeof cx !== 'number' || typeof cy !== 'number') return <g key={index} />;
                const ptColor = payload?.status ? STATUS_PALETTE[payload.status].dot : palette.dot;
                const isLast = index === trend.length - 1;
                return (
                  <circle
                    key={`dot-${indicator.id}-${index}`}
                    cx={cx}
                    cy={cy}
                    r={isLast ? 3.25 : 2}
                    fill={ptColor}
                    stroke="#ffffff"
                    strokeWidth={isLast ? 1.5 : 1}
                  />
                );
              }}
              activeDot={{
                r: 4,
                fill: palette.dot,
                stroke: '#ffffff',
                strokeWidth: 1.5
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
