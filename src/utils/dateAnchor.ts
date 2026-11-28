import {
  CashForecastPoint,
  FinancialHealthIndicator,
  InvoiceItem,
  RiskSignal,
  Tenant,
  TrendPoint
} from '../types';

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
] as const;

const BASELINE_REF_UTC = Date.UTC(2026, 8, 2); // 2026-09-02
const MS_PER_DAY = 86400000;

export const getTodayUtcMidnight = (): number => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};

export const getAnchorDeltaDays = (): number => {
  return Math.round((getTodayUtcMidnight() - BASELINE_REF_UTC) / MS_PER_DAY);
};

const formatUtcAsIso = (utcMs: number): string => {
  const d = new Date(utcMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatUtcAsShortMonthDay = (utcMs: number): string => {
  const d = new Date(utcMs);
  const month = SHORT_MONTHS[d.getUTCMonth()];
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${month} ${day}`;
};

export const shiftIsoDateFromBaseline = (
  isoDate: string,
  options: { clampToToday?: boolean } = {}
): string => {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const baseMs = Date.UTC(y, m - 1, d);
  const deltaDays = getAnchorDeltaDays();
  let shiftedMs = baseMs + deltaDays * MS_PER_DAY;
  if (options.clampToToday) {
    const todayMs = getTodayUtcMidnight();
    if (shiftedMs > todayMs) shiftedMs = todayMs;
  }
  return formatUtcAsIso(shiftedMs);
};

export const getForecastDateStr = (dayNumber: number): string => {
  const offsetDays = Math.max(0, dayNumber - 1);
  return formatUtcAsShortMonthDay(getTodayUtcMidnight() + offsetDays * MS_PER_DAY);
};

export const getTrailingMonthLabels = (count: number): string[] => {
  if (count <= 0) return [];
  const now = new Date();
  const currentMonth = now.getMonth();
  const labels: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const idx = ((currentMonth - i) % 12 + 12) % 12;
    labels.push(SHORT_MONTHS[idx]);
  }
  return labels;
};

export const getNextMonthName = (): string => {
  const now = new Date();
  return FULL_MONTHS[(now.getMonth() + 1) % 12];
};

export const normalizeTrendPeriods = (trend: TrendPoint[]): TrendPoint[] => {
  if (!Array.isArray(trend) || trend.length === 0) return trend;
  const labels = getTrailingMonthLabels(trend.length);
  return trend.map((pt, idx) => ({
    ...pt,
    period: labels[idx] || pt.period
  }));
};

export const normalizeIndicatorDates = (
  indicators: FinancialHealthIndicator[]
): FinancialHealthIndicator[] => {
  return indicators.map(ind => ({
    ...ind,
    trend: normalizeTrendPeriods(ind.trend)
  }));
};

export const normalizeInvoiceDates = (invoices: InvoiceItem[]): InvoiceItem[] => {
  return invoices.map(inv => ({
    ...inv,
    issueDate: shiftIsoDateFromBaseline(inv.issueDate, { clampToToday: true }),
    dueDate: shiftIsoDateFromBaseline(inv.dueDate),
    predictedPaymentDate: shiftIsoDateFromBaseline(inv.predictedPaymentDate)
  }));
};

export const normalizeRiskSignalDates = (signals: RiskSignal[]): RiskSignal[] => {
  return signals.map(sig => ({
    ...sig,
    detectionDate: shiftIsoDateFromBaseline(sig.detectionDate, { clampToToday: true })
  }));
};

export const normalizeForecastDates = (
  points: CashForecastPoint[]
): CashForecastPoint[] => {
  return points.map((pt, idx) => ({
    ...pt,
    dateStr: getForecastDateStr(typeof pt.day === 'number' ? pt.day : idx + 1)
  }));
};

export const normalizeTenantDates = (tenant: Tenant): Tenant => ({
  ...tenant,
  healthIndicators: normalizeIndicatorDates(tenant.healthIndicators),
  invoices: normalizeInvoiceDates(tenant.invoices),
  riskSignals: normalizeRiskSignalDates(tenant.riskSignals)
});

export type IndianQuarterPreset = 'q1_fy26' | 'q2_fy26' | 'q3_fy26' | 'q4_fy26';

export interface ActiveQuarterInfo {
  preset: IndianQuarterPreset;
  startDate: string;
  endDate: string;
  fyStartYear: number;
}

export const getCurrentIndianFyQuarter = (): ActiveQuarterInfo => {
  const now = new Date();
  const month = now.getMonth(); // 0 = Jan .. 11 = Dec
  const year = now.getFullYear();

  // Indian Financial Year: Apr (3) -> Mar (2)
  const fyStartYear = month >= 3 ? year : year - 1;

  if (month >= 3 && month <= 5) {
    return {
      preset: 'q1_fy26',
      startDate: `${fyStartYear}-04-01`,
      endDate: `${fyStartYear}-06-30`,
      fyStartYear
    };
  }
  if (month >= 6 && month <= 8) {
    return {
      preset: 'q2_fy26',
      startDate: `${fyStartYear}-07-01`,
      endDate: `${fyStartYear}-09-30`,
      fyStartYear
    };
  }
  if (month >= 9 && month <= 11) {
    return {
      preset: 'q3_fy26',
      startDate: `${fyStartYear}-10-01`,
      endDate: `${fyStartYear}-12-31`,
      fyStartYear
    };
  }
  return {
    preset: 'q4_fy26',
    startDate: `${fyStartYear + 1}-01-01`,
    endDate: `${fyStartYear + 1}-03-31`,
    fyStartYear
  };
};
