import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  RefreshCw,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  FileText
} from 'lucide-react';
import {
  CompanyFinancialSummary,
  FinancialHealthIndicator,
  GovernedAction,
  InvoiceItem,
  Currency
} from '../types';
import { useCurrency } from '../contexts/CurrencyContext';

export interface ExecutiveSummaryBullet {
  label: string;
  point: string;
  sentiment: 'positive' | 'warning' | 'critical';
}

interface ExecutiveSummaryResponse {
  headline: string;
  bullets: ExecutiveSummaryBullet[];
  model?: string;
  generatedAt?: string;
}

interface AIExecutiveSummaryWidgetProps {
  tenantId: string;
  summary: CompanyFinancialSummary;
  indicators: FinancialHealthIndicator[];
  governedActions: GovernedAction[];
  invoices: InvoiceItem[];
  onAskAgent: (query: string) => void;
}

// Session-level cache keyed by tenant, currency, and key financial metrics
const summaryCache = new Map<string, ExecutiveSummaryResponse>();

export const AIExecutiveSummaryWidget: React.FC<AIExecutiveSummaryWidgetProps> = ({
  tenantId,
  summary,
  indicators,
  governedActions,
  invoices,
  onAskAgent
}) => {
  const { currency } = useCurrency();
  const [data, setData] = useState<ExecutiveSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const latestCacheKeyRef = useRef<string>('');
  const payloadRef = useRef({
    tenantId,
    summary,
    indicators,
    governedActions,
    invoices,
    currency: currency as Currency
  });
  payloadRef.current = {
    tenantId,
    summary,
    indicators,
    governedActions,
    invoices,
    currency: currency as Currency
  };

  const cacheKey = `${tenantId}:${summary.companyName}:${currency}:${summary.healthScore}:${summary.cashBalance}:${summary.totalReceivables}:${summary.overdueReceivables}:${summary.runwayDays}:${summary.dso}:${governedActions.filter(a => a.status === 'pending_approval').length}`;
  latestCacheKeyRef.current = cacheKey;

  const fetchExecutiveSummary = useCallback(
    async (forceRefresh: boolean = false) => {
      const requestCacheKey = cacheKey;
      const {
        tenantId: expectedTenantId,
        summary: activeSummary,
        indicators: activeIndicators,
        governedActions: activeActions,
        invoices: activeInvoices,
        currency: activeCurrency
      } = payloadRef.current;
      const expectedCompanyName = activeSummary.companyName;

      if (!forceRefresh && summaryCache.has(requestCacheKey)) {
        setData(summaryCache.get(requestCacheKey)!);
        setError(null);
        setIsLoading(false);
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setData(null);
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch('/api/executive-summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            tenantId: expectedTenantId,
            summary: activeSummary,
            indicators: activeIndicators,
            governedActions: activeActions,
            invoices: activeInvoices,
            currency: activeCurrency
          })
        });

        const payload = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(
            payload?.error || `Unable to generate AI Executive Summary (HTTP ${res.status}).`
          );
        }

        if (!Array.isArray(payload?.bullets) || payload.bullets.length === 0) {
          throw new Error('The AI model returned an empty summary. Please try again.');
        }

        // Reject any out-of-order or mismatched-entity response
        if (
          controller.signal.aborted ||
          latestCacheKeyRef.current !== requestCacheKey ||
          (payload.tenantId && payload.tenantId !== expectedTenantId) ||
          (payload.companyName && payload.companyName !== expectedCompanyName)
        ) {
          return;
        }

        const result: ExecutiveSummaryResponse = {
          headline: payload.headline || '',
          bullets: payload.bullets.slice(0, 3),
          model: payload.model,
          generatedAt: payload.generatedAt || new Date().toISOString()
        };

        summaryCache.set(requestCacheKey, result);
        setData(result);
      } catch (err: any) {
        if (err?.name === 'AbortError' || latestCacheKeyRef.current !== requestCacheKey) return;
        setError(err?.message || 'Failed to load AI Executive Summary.');
      } finally {
        if (!controller.signal.aborted && latestCacheKeyRef.current === requestCacheKey) {
          setIsLoading(false);
        }
      }
    },
    [cacheKey]
  );

  useEffect(() => {
    fetchExecutiveSummary(false);
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchExecutiveSummary]);

  const formattedTimestamp = data?.generatedAt
    ? new Date(data.generatedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    : null;

  const getSentimentMeta = (sentiment: ExecutiveSummaryBullet['sentiment']) => {
    switch (sentiment) {
      case 'positive':
        return {
          textLabel: 'Nominal',
          textColor: 'text-emerald-700',
          bgTint: 'bg-emerald-50/70',
          Icon: CheckCircle2,
          iconColor: 'text-emerald-600'
        };
      case 'critical':
        return {
          textLabel: 'Critical',
          textColor: 'text-rose-700',
          bgTint: 'bg-rose-50/70',
          Icon: AlertCircle,
          iconColor: 'text-rose-600'
        };
      case 'warning':
      default:
        return {
          textLabel: 'Attention',
          textColor: 'text-amber-700',
          bgTint: 'bg-amber-50/70',
          Icon: AlertTriangle,
          iconColor: 'text-amber-600'
        };
    }
  };

  return (
    <section
      id="ai-executive-summary-widget"
      aria-label="AI Executive Summary"
      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-5 py-4 sm:px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600 shrink-0" />
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              AI Executive Summary
            </h2>
          </div>
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500">
            <span>{summary.companyName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Health {summary.healthScore}/100
            </span>
            {formattedTimestamp && !isLoading && !error && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Generated {formattedTimestamp}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="refresh-ai-summary-btn"
            onClick={() => fetchExecutiveSummary(true)}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-600' : 'text-slate-600'}`} />
            <span>{isLoading ? 'Summarizing...' : 'Regenerate'}</span>
          </button>

          <button
            type="button"
            id="explore-ai-summary-btn"
            onClick={() =>
              onAskAgent(
                `Provide a detailed breakdown of the 3 executive priorities for ${summary.companyName} given our current ${summary.healthScore}/100 health score.`
              )
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Deep Dive</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 py-4 sm:px-6 sm:py-5">
        {isLoading ? (
          <div className="space-y-4" role="status" aria-label="Generating AI Executive Summary">
            <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
            <div className="divide-y divide-slate-100">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="py-3 first:pt-1 last:pb-1 flex items-start gap-3">
                  <div className="w-6 h-4 bg-slate-100 rounded animate-pulse mt-0.5 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-36 bg-slate-100 rounded animate-pulse" />
                    <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  Executive summary unavailable
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {error}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fetchExecutiveSummary(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : data ? (
          <div className="space-y-3.5">
            {data.headline && (
              <p className="text-sm font-medium text-slate-700 leading-relaxed pb-3 border-b border-slate-100">
                {data.headline}
              </p>
            )}

            <ul className="divide-y divide-slate-100">
              {data.bullets.map((bullet, idx) => {
                const meta = getSentimentMeta(bullet.sentiment);
                const StatusIcon = meta.Icon;
                return (
                  <li
                    key={`${bullet.label}-${idx}`}
                    className="py-3 first:pt-0.5 last:pb-0.5 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4"
                  >
                    <div className="flex items-center gap-2.5 sm:w-52 shrink-0">
                      <span className="font-mono tabular-nums text-xs font-semibold text-slate-400">
                        0{idx + 1}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.textColor}`}
                      >
                        <StatusIcon className={`w-3.5 h-3.5 shrink-0 ${meta.iconColor}`} />
                        <span>{meta.textLabel}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-300 text-xs">
                        /
                      </span>
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {bullet.label}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed tabular-nums flex-1">
                      {bullet.point}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
};
