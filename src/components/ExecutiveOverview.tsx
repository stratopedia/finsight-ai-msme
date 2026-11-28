import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  TrendingUp, 
  TrendingDown,
  Wallet, 
  AlertCircle, 
  Sparkles, 
  ArrowUpRight, 
  Clock, 
  ChevronRight,
  Send,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Presentation,
  Download,
  FileSpreadsheet,
  Calendar,
  Layers,
  Mic,
  MicOff
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { CompanyFinancialSummary, FinancialHealthIndicator, GovernedAction, AuditActivityItem, InvoiceItem } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';
import { ROLES } from '../lib/rbac';
import { ActivityFeed } from './ActivityFeed';
import { ExportReportModal } from './ExportReportModal';
import { FinSightLogo } from './FinSightLogo';
import { AIExecutiveSummaryWidget } from './AIExecutiveSummaryWidget';

interface ExecutiveOverviewProps {
  summary: CompanyFinancialSummary;
  indicators: FinancialHealthIndicator[];
  governedActions: GovernedAction[];
  invoices?: InvoiceItem[];
  activities?: AuditActivityItem[];
  onNavigateTab: (tabId: string) => void;
  onAskAgent: (query: string) => void;
  onSelectIndicator: (indicator: FinancialHealthIndicator) => void;
  onOpenActionModal: (action: GovernedAction) => void;
  onOpenPitchDeck?: () => void;
  onOpenExportModal?: () => void;
}

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({
  summary,
  indicators,
  governedActions,
  invoices,
  activities,
  onNavigateTab,
  onAskAgent,
  onSelectIndicator,
  onOpenActionModal,
  onOpenExportModal
}) => {
  const { formatCompact, formatSignedCompact, convertText, currency } = useCurrency();
  const { currentRole, can } = useAuth();
  const { currentTenant } = useTenant();
  const [isExported, setIsExported] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [agentQuery, setAgentQuery] = useState('');
  const [handsFreeAutoAsk, setHandsFreeAutoAsk] = useState(true);

  const {
    isSupported: isSpeechSupported,
    isListening: isVoiceListening,
    interimTranscript,
    error: speechError,
    toggleListening: toggleVoiceListening,
    stopListening: stopVoiceListening,
    clearError: clearSpeechError
  } = useSpeechRecognition({
    onFinalTranscript: (transcript) => {
      if (handsFreeAutoAsk) {
        onAskAgent(transcript);
        return;
      }
      setAgentQuery((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
    }
  });

  const canApprove = can('approve_actions');
  const roleConfig = ROLES[currentRole];

  const effectiveActivities = activities || currentTenant?.activityLogs || [];
  const effectiveInvoices = invoices || currentTenant?.invoices || [];

  const greenIndicators = indicators.filter(i => i.status === 'green');
  const orangeIndicators = indicators.filter(i => i.status === 'orange');
  const redIndicators = indicators.filter(i => i.status === 'red');

  const greenCount = greenIndicators.length;
  const orangeCount = orangeIndicators.length;
  const redCount = redIndicators.length;

  const formatIndicatorHighlights = (list: FinancialHealthIndicator[], fallbackText: string) => {
    if (list.length === 0) return fallbackText;
    return list
      .slice(0, 3)
      .map(i => `${i.title.split('(')[0].trim()} (${i.formattedValue})`)
      .join(', ');
  };

  const pendingActions = governedActions.filter(a => a.status === 'pending_approval');

  const topOverdueInvoice = [...effectiveInvoices]
    .filter(inv => inv.overdueDays > 0)
    .sort((a, b) => b.amount - a.amount)[0];
  const delayCustomerName = topOverdueInvoice?.customerName || 'our top overdue customer';
  const delayAmountText = topOverdueInvoice
    ? formatCompact(topOverdueInvoice.amount)
    : formatCompact(summary.overdueReceivables);
  const topPendingAction = pendingActions[0];
  const unlockTargetText = topPendingAction
    ? formatCompact(topPendingAction.estimatedCashImpact)
    : formatCompact(Math.max(500000, Math.round(summary.overdueReceivables * 0.4)));

  const handleDownloadCSV = () => {
    try {
      const now = new Date();
      const formattedDate = now.toISOString().split('T')[0];
      const formattedTime = now.toLocaleTimeString();

      const escape = (val: unknown): string => {
        if (val === null || val === undefined) return '""';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
      };

      const rows: string[][] = [
        // Title Block & Metadata
        ['FINSIGHT AI - EXECUTIVE FINANCIAL SUMMARY REPORT'],
        ['Report Generated', `${formattedDate} ${formattedTime}`],
        ['Company Name', summary.companyName],
        ['Corporate Identity Number (CIN)', summary.cin || 'N/A'],
        ['Industry Sector', summary.industry || 'Precision Manufacturing & Engineering'],
        ['Report Base Currency', currency],
        ['Financial Health Score', `${summary.healthScore} / 100 (Previous Month: ${summary.previousHealthScore})`],
        ['Overall Risk Level', summary.riskLevel],
        ['Cash Runway', `${summary.runwayDays} Days`],
        [],
        // Section 1: Executive KPI Metrics
        ['EXECUTIVE FINANCIAL & LIQUIDITY METRICS'],
        ['Metric Name', 'Raw Value', 'Formatted Value', 'Benchmark / Strategic Context'],
        ['Financial Health Score', String(summary.healthScore), `${summary.healthScore} / 100`, 'Deterministic Model (Target: >=75)'],
        ['Current Cash Balance', String(summary.cashBalance), formatCompact(summary.cashBalance), 'Liquid reserves across operating bank accounts'],
        ['30-Day Cash Projection', String(summary.projected30DayCash), formatCompact(summary.projected30DayCash), 'Deterministic forecast (+64.9% Net Inflow Growth)'],
        ['Monthly Operating Burn Rate', String(summary.monthlyBurnRate), formatCompact(summary.monthlyBurnRate), 'Monthly operational expense drain'],
        ['Operational Cash Runway', String(summary.runwayDays), `${summary.runwayDays} Days`, 'Survival duration under current burn rate'],
        ['Working Capital', String(summary.workingCapital), formatCompact(summary.workingCapital), 'Net operational working capital buffer'],
        ['Total Accounts Receivable', String(summary.totalReceivables), formatCompact(summary.totalReceivables), 'Gross customer ledger receivables'],
        ['Overdue Receivables (>60 Days)', String(summary.overdueReceivables), formatCompact(summary.overdueReceivables), 'High-risk default exposure requiring active follow-up'],
        ['Days Sales Outstanding (DSO)', String(summary.dso), `${summary.dso} Days`, 'Average collection turnaround (Benchmark: 45-50d)'],
        ['Days Payable Outstanding (DPO)', String(summary.dpo), `${summary.dpo} Days`, 'Average supplier disbursement timeline (Benchmark: 60d)'],
        [],
        // Section 2: Deterministic Financial Health Indicators (Tri-Color Matrix)
        ['FINANCIAL HEALTH STATUS MATRIX (TRI-COLOR CLASSIFICATION)'],
        ['Code', 'Indicator Title', 'Category', 'Status', 'Current Value', 'Benchmark Target', 'Impact Score (1-100)', 'Status Summary', 'Root Cause Analysis', 'Prescribed Remedial Action'],
        ...indicators.map(ind => [
          ind.code,
          ind.title,
          ind.category,
          ind.status.toUpperCase(),
          ind.formattedValue,
          ind.formattedBenchmark,
          String(ind.impactScore),
          ind.statusSummary,
          ind.rootCause,
          ind.suggestedAction
        ]),
        [],
        // Section 3: Governed AI Action Queue & Decision Audit
        ['GOVERNED AI RECOMMENDATIONS & DECISION AUDIT QUEUE'],
        ['Action ID', 'Urgency Level', 'Category', 'Action Title', 'Estimated Cash Impact', 'Risk Reduction', 'Approval Status', 'Logged Timestamp', 'Operational Description'],
        ...governedActions.map(action => [
          action.id,
          action.urgency,
          action.category,
          action.title,
          formatSignedCompact(action.estimatedCashImpact),
          action.riskReduction,
          action.status.toUpperCase(),
          action.timestamp,
          action.description
        ]),
        [],
        // Section 4: AI CFO Commentary & Strategic Findings
        ['AI CFO STRATEGIC OBSERVATIONS & GUIDANCE'],
        ['Executive Commentary', summary.aiCfoSummary || 'Ledger synced. Overdue receivables driving profile. Operating cash reserves healthy with strong debt coverage.'],
        ['System Architecture', 'Deterministic Ledger Synced - Governed AI Reasoning - Synthetic MSME Simulation Engine']
      ];

      // Format CSV with UTF-8 BOM for Microsoft Excel / Google Sheets compatibility
      const csvContent = '\uFEFF' + rows.map(r => r.map(escape).join(',')).join('\r\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeName = summary.companyName.replace(/[^a-zA-Z0-9_-]/g, '_');
      link.setAttribute('href', url);
      link.setAttribute('download', `FinSight_Executive_Financial_Summary_${safeName}_${formattedDate}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsExported(true);
      setTimeout(() => setIsExported(false), 3000);
    } catch (err) {
      console.error('Failed to export executive financial summary CSV:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Brand Tagline & Executive Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 rounded-2xl p-4 sm:p-5 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-blue-900/50">
        <div className="flex items-start gap-4">
          <FinSightLogo size="xl" transparent withGlow className="shrink-0 mt-0.5 inline-flex bg-white/10 rounded-2xl p-1.5 border border-white/20 shadow-md backdrop-blur-xs" />
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-widest bg-blue-500/30 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded">
                FINSIGHT AI DECISION INTELLIGENCE
              </span>
              <span className="text-xs text-slate-300 font-medium">
                {summary.companyName}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded">
                Synthetic Simulation Dataset
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span>See the risk. Simulate the future. Make the decision.</span>
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              Deterministic tri-color indicators, forward-looking cash flow projections, and governed liquidity execution for manufacturing MSMEs.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            id="export-quarterly-report-btn"
            onClick={() => {
              if (onOpenExportModal) onOpenExportModal();
              else setIsExportModalOpen(true);
            }}
            title="Export quarterly financial reports and audit logs with custom date ranges"
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/50"
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-100" />
            <span>Export Quarterly Report</span>
          </button>
          <button
            id="download-summary-csv-btn"
            onClick={handleDownloadCSV}
            title="Quick download executive financial summaries as CSV"
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs border ${
              isExported 
                ? 'bg-emerald-700 border-emerald-400 text-white' 
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            {isExported ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                <span>CSV Ready</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Quick CSV</span>
              </>
            )}
          </button>
          <button
            id="simulate-stress-btn"
            onClick={() => onNavigateTab('simulator')}
            className="flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer border border-white/10"
          >
            <span>Simulate Stress</span>
          </button>
          <button
            id="ask-ai-cfo-btn"
            onClick={() => onNavigateTab('agent_studio')}
            className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            <span>Ask AI CFO</span>
          </button>
        </div>
      </div>

      {/* 4 Hero Metric Cards with Percentage-based Trend Indicators */}
      <div id="hero-kpis-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Financial Health Score */}
        <motion.div 
          whileHover={{ 
            y: -4, 
            scale: 1.01,
            transition: { type: 'spring', stiffness: 350, damping: 25 }
          }}
          className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-default"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Financial Health Score</span>
            <span className={`w-2.5 h-2.5 rounded-full ${summary.healthScore >= 75 ? 'bg-emerald-500' : summary.healthScore >= 60 ? 'bg-amber-500' : 'bg-rose-500 animate-pulse'}`}></span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {summary.healthScore}
            </span>
            <span className="text-lg text-slate-400 font-bold">/ 100</span>
          </div>
          {/* Trend Indicator */}
          <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
            <div className={`flex items-center text-xs font-semibold px-2.5 py-1 rounded-md ${
              (summary.healthScoreTrendPercent ?? 4.9) >= 0 
                ? 'text-emerald-700 bg-emerald-50 border border-emerald-200/60' 
                : 'text-rose-700 bg-rose-50 border border-rose-200/60'
            }`}>
              {(summary.healthScoreTrendPercent ?? 4.9) >= 0 ? (
                <TrendingUp className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 mr-1 text-rose-600" />
              )}
              <span>
                {(summary.healthScoreTrendPercent ?? 4.9) >= 0 ? '+' : ''}
                {summary.healthScoreTrendPercent ?? 4.9}% vs last month
              </span>
            </div>
          </div>
        </motion.div>

        {/* Metric 2: Current Cash Balance */}
        <motion.div 
          whileHover={{ 
            y: -4, 
            scale: 1.01,
            transition: { type: 'spring', stiffness: 350, damping: 25 }
          }}
          className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-default"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Current Cash Balance</span>
            <Wallet className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {formatCompact(summary.cashBalance)}
            </span>
          </div>
          {/* Trend Indicator & Runway */}
          <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
            <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-md ${
              (summary.cashTrendPercent ?? 2.4) >= 0
                ? 'text-emerald-700 bg-emerald-50 border border-emerald-200/60'
                : 'text-rose-700 bg-rose-50 border border-rose-200/60'
            }`}>
              {(summary.cashTrendPercent ?? 2.4) >= 0 ? (
                <TrendingUp className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 mr-1 text-rose-600" />
              )}
              <span>
                {(summary.cashTrendPercent ?? 2.4) >= 0 ? '+' : ''}
                {summary.cashTrendPercent ?? 2.4}% vs last month
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium bg-slate-100 px-2 py-1 rounded-md">
              {summary.runwayDays}d runway
            </span>
          </div>
        </motion.div>

        {/* Metric 3: 30-Day Projection */}
        <motion.div 
          whileHover={{ 
            y: -4, 
            scale: 1.01,
            transition: { type: 'spring', stiffness: 350, damping: 25 }
          }}
          className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-default"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>30-Day Projection</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {formatCompact(summary.projected30DayCash)}
            </span>
          </div>
          {/* Trend Indicator */}
          <div className="mt-2.5 flex items-center text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200/60 px-2.5 py-1 rounded-md w-fit">
            <ArrowUpRight className="w-3.5 h-3.5 mr-1 text-blue-600" />
            <span>
              +{(summary.projectedCashTrendPercent ?? 14.2)}% vs current position
            </span>
          </div>
        </motion.div>

        {/* Metric 4: Overall Risk Level */}
        <motion.div 
          whileHover={{ 
            y: -4, 
            scale: 1.01,
            transition: { type: 'spring', stiffness: 350, damping: 25 }
          }}
          className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-default"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Overall Risk Level</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl sm:text-4xl font-black tracking-tight uppercase ${
              summary.riskLevel === 'LOW' ? 'text-emerald-700' : summary.riskLevel === 'MEDIUM' ? 'text-amber-700' : 'text-rose-700'
            }`}>
              {summary.riskLevel}
            </span>
          </div>
          {/* Trend Indicator */}
          <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
            <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-md ${
              (summary.riskTrendPercent ?? -12.5) <= 0
                ? 'text-emerald-700 bg-emerald-50 border border-emerald-200/60'
                : 'text-rose-700 bg-rose-50 border border-rose-200/60'
            }`}>
              {(summary.riskTrendPercent ?? -12.5) <= 0 ? (
                <TrendingDown className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              ) : (
                <TrendingUp className="w-3.5 h-3.5 mr-1 text-rose-600" />
              )}
              <span>
                {(summary.riskTrendPercent ?? -12.5) > 0 ? '+' : ''}
                {summary.riskTrendPercent ?? -12.5}% risk exposure vs last month
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Secondary Financial Indicators Strip with Granular Trend Indicators */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs grid grid-cols-2 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        <motion.div 
          whileHover={{ 
            scale: 1.02, 
            y: -1, 
            backgroundColor: 'rgba(248, 250, 252, 0.8)',
            transition: { type: 'spring', stiffness: 400, damping: 25 }
          }}
          className="px-2.5 py-2 rounded-lg cursor-default transition-colors"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Working Capital
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-base font-bold text-slate-900">
              {formatCompact(summary.workingCapital)}
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">
              +{(summary.workingCapitalTrendPercent ?? 4.2)}%
            </span>
          </div>
          <div className="text-[10px] text-slate-400">vs previous month</div>
        </motion.div>

        <motion.div 
          whileHover={{ 
            scale: 1.02, 
            y: -1, 
            backgroundColor: 'rgba(248, 250, 252, 0.8)',
            transition: { type: 'spring', stiffness: 400, damping: 25 }
          }}
          className="px-2.5 py-2 rounded-lg cursor-default transition-colors md:pl-4"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Overdue Receivables
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-base font-bold text-slate-900">
              {formatCompact(summary.overdueReceivables)}
            </span>
            <span className={`text-[11px] font-semibold ${
              (summary.overdueTrendPercent ?? -6.8) <= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}>
              {(summary.overdueTrendPercent ?? -6.8) > 0 ? '+' : ''}{(summary.overdueTrendPercent ?? -6.8)}%
            </span>
          </div>
          <div className="text-[10px] text-slate-400">Aging {'>'} 60 days</div>
        </motion.div>

        <motion.div 
          whileHover={{ 
            scale: 1.02, 
            y: -1, 
            backgroundColor: 'rgba(248, 250, 252, 0.8)',
            transition: { type: 'spring', stiffness: 400, damping: 25 }
          }}
          className="px-2.5 py-2 rounded-lg cursor-default transition-colors md:pl-4"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Monthly Burn Rate
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-base font-bold text-slate-900">
              {formatCompact(summary.monthlyBurnRate)}
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">
              {(summary.burnTrendPercent ?? -1.5) > 0 ? '+' : ''}{(summary.burnTrendPercent ?? -1.5)}%
            </span>
          </div>
          <div className="text-[10px] text-slate-400">Operating overhead</div>
        </motion.div>

        <motion.div 
          whileHover={{ 
            scale: 1.02, 
            y: -1, 
            backgroundColor: 'rgba(248, 250, 252, 0.8)',
            transition: { type: 'spring', stiffness: 400, damping: 25 }
          }}
          className="px-2.5 py-2 rounded-lg cursor-default transition-colors md:pl-4"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Collection Velocity (DSO)
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-base font-bold text-slate-900">
              {summary.dso} Days
            </span>
            <span className={`text-[11px] font-semibold ${
              (summary.dsoTrendDays ?? -4) <= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}>
              {(summary.dsoTrendDays ?? -4) > 0 ? '+' : ''}{(summary.dsoTrendDays ?? -4)}d
            </span>
          </div>
          <div className="text-[10px] text-slate-400">Benchmark: 45-50 days</div>
        </motion.div>
      </div>

      {/* AI Executive Summary Widget (LLM 3-Bullet Synthesis) */}
      <AIExecutiveSummaryWidget
        key={currentTenant?.id || 'nova'}
        tenantId={currentTenant?.id || 'nova'}
        summary={summary}
        indicators={indicators}
        governedActions={governedActions}
        invoices={effectiveInvoices}
        onAskAgent={onAskAgent}
      />

      {/* AI CFO — Financial Risk & Liquidity Drivers (Screenshot Exact Alignment) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                AI CFO — Financial Risk & Liquidity Drivers
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
              Deterministic Ledger Synced • Governed AI Reasoning
            </span>
          </div>

          {/* Interactive Question / Prompt Box with Voice-to-Text */}
          <div className="space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isVoiceListening) stopVoiceListening();
                const finalQuery = (agentQuery || interimTranscript || 'Why is my cash-flow risk profile changing?').trim();
                onAskAgent(finalQuery);
              }}
              className={`w-full bg-slate-50/80 border rounded-lg p-2 sm:p-2.5 text-slate-800 text-sm font-medium flex flex-col sm:flex-row sm:items-center gap-2 shadow-inner transition-colors ${
                isVoiceListening ? 'border-rose-300 bg-rose-50/30 ring-2 ring-rose-100' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0 px-1.5">
                <span className="text-blue-600 font-bold text-xs sm:text-sm shrink-0">Query:</span>
                <input
                  id="overview-ask-agent-input"
                  type="text"
                  value={isVoiceListening && interimTranscript ? `${agentQuery ? `${agentQuery} ` : ''}${interimTranscript}` : agentQuery}
                  onChange={(e) => {
                    if (speechError) clearSpeechError();
                    setAgentQuery(e.target.value);
                  }}
                  placeholder={isVoiceListening ? 'Listening — speak your financial query...' : 'Why is my cash-flow risk profile changing?'}
                  aria-label="Ask Agent financial query"
                  className="w-full bg-transparent text-slate-800 placeholder:text-slate-500 text-xs sm:text-sm focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0 justify-end">
                <button
                  type="button"
                  id="overview-handsfree-toggle"
                  onClick={() => setHandsFreeAutoAsk((prev) => !prev)}
                  title={handsFreeAutoAsk ? 'Hands-free auto-send is ON: speaking automatically submits your query' : 'Hands-free auto-send is OFF: speaking populates the field for review'}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                    handsFreeAutoAsk
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {handsFreeAutoAsk ? 'Hands-free: On' : 'Hands-free: Off'}
                </button>

                <button
                  type="button"
                  id="overview-voice-input-btn"
                  onClick={toggleVoiceListening}
                  disabled={!isSpeechSupported}
                  aria-pressed={isVoiceListening}
                  title={
                    !isSpeechSupported
                      ? 'Voice input is not supported in this browser'
                      : isVoiceListening
                      ? 'Stop voice input'
                      : 'Speak your financial query (Web Speech API)'
                  }
                  className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${
                    isVoiceListening
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {isVoiceListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      <span>Listening...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-blue-600" />
                      <span>Voice</span>
                    </>
                  )}
                </button>

                <button
                  type="submit"
                  id="overview-ask-agent-submit"
                  className="text-xs font-bold text-blue-700 bg-blue-100 hover:bg-blue-200 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>Ask Agent</span>
                  <Send className="w-3 h-3" />
                </button>
              </div>
            </form>

            {speechError && (
              <p className="text-xs text-rose-600 flex items-center justify-between gap-2 px-1" role="alert">
                <span>{speechError}</span>
                <button
                  type="button"
                  onClick={clearSpeechError}
                  className="text-[11px] font-semibold underline hover:text-rose-800 cursor-pointer"
                >
                  Dismiss
                </button>
              </p>
            )}
          </div>

          {/* Automated Financial Reasoning Blue Border Callout from Screenshot */}
          <div className="border-l-4 border-blue-600 bg-blue-50/50 p-4 rounded-r-lg space-y-2">
            <div className="flex items-center gap-1.5 text-blue-900 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Automated Financial Reasoning</span>
            </div>
            <p className="text-slate-700 text-sm leading-relaxed">
              {convertText(summary.aiCfoSummary)}
            </p>
          </div>

          {/* Quick Guided Prompts */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Quick Agent Prompts:
            </span>
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() =>
                onAskAgent(
                  `For ${summary.companyName}, what happens if ${delayCustomerName} delays ${delayAmountText} by another 30 days?`
                )
              }
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full transition-colors cursor-pointer border border-slate-200"
            >
              {`📊 Simulate 30d delay on ${delayAmountText} overdue`}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() =>
                onAskAgent(
                  `List all critical Red financial health indicators and remedies for ${summary.companyName}.`
                )
              }
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full transition-colors cursor-pointer border border-slate-200"
            >
              🔴 Review Critical Red Indicators ({redCount})
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() =>
                onAskAgent(
                  `How can ${summary.companyName} optimize working capital to unlock ${unlockTargetText} liquid cash?`
                )
              }
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full transition-colors cursor-pointer border border-slate-200"
            >
              {`⚡ Optimize Working Capital (unlock ${unlockTargetText})`}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Financial Health Indicators Snapshot (Tri-Color View Summary) */}
      <div id="traffic-light-matrix" className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Financial Health Status Matrix</span>
              <span className="text-xs font-normal text-slate-500">
                (Deterministic 3-Tier Classification)
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Continuous monitoring across Liquidity, Solvency, Receivables Aging, and Supplier Concentration.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('health_indicators')}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
          >
            <span>Open Comprehensive Health View</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Status Category Banners */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Green Card */}
          <motion.div 
            whileHover={{ 
              y: -3, 
              scale: 1.015,
              transition: { type: 'spring', stiffness: 350, damping: 25 }
            }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigateTab('health_indicators')}
            className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 hover:bg-emerald-50 hover:border-emerald-300 hover:shadow-xs transition-all cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 uppercase">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-200"></span>
                Green: It is good ({greenCount})
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                Safe
              </span>
            </div>
            <p className="text-xs text-emerald-800/90 leading-snug">
              {convertText(formatIndicatorHighlights(greenIndicators, 'No indicators currently in safe green range — review orange and red actions.'))}
            </p>
          </motion.div>

          {/* Orange Card */}
          <motion.div 
            whileHover={{ 
              y: -3, 
              scale: 1.015,
              transition: { type: 'spring', stiffness: 350, damping: 25 }
            }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigateTab('health_indicators')}
            className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 hover:bg-amber-50 hover:border-amber-300 hover:shadow-xs transition-all cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-200"></span>
                Orange: Needs Attention ({orangeCount})
              </span>
              <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                Monitor
              </span>
            </div>
            <p className="text-xs text-amber-800/90 leading-snug">
              {convertText(formatIndicatorHighlights(orangeIndicators, 'No warning-tier indicators currently flagged.'))}
            </p>
          </motion.div>

          {/* Red Card */}
          <motion.div 
            whileHover={{ 
              y: -3, 
              scale: 1.015,
              transition: { type: 'spring', stiffness: 350, damping: 25 }
            }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigateTab('health_indicators')}
            className="p-4 rounded-xl bg-rose-50/60 border border-rose-200/80 hover:bg-rose-50 hover:border-rose-300 hover:shadow-xs transition-all cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-rose-900 uppercase">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-200 animate-pulse"></span>
                Red: Critical Attention ({redCount})
              </span>
              <span className="text-xs font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                Urgent
              </span>
            </div>
            <p className="text-xs text-rose-800/90 leading-snug">
              {convertText(formatIndicatorHighlights(redIndicators, 'Zero critical red indicators detected for this entity.'))}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Governed AI Action Center (Human Approval Queue) */}
      <div id="governed-decisions-section" className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-600" />
              <span>Governed AI Recommendations & Decision Queue</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Evidence-backed actions requiring CFO verification before execution.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
            {pendingActions.length} Pending Actions
          </span>
        </div>

        <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg overflow-hidden">
          {governedActions.map((action, index) => (
            <motion.div 
              whileHover={{ 
                x: 3, 
                backgroundColor: 'rgba(248, 250, 252, 0.95)',
                transition: { duration: 0.15 }
              }}
              key={action.id ? `${action.id}-${index}` : `governed-action-${index}`} 
              className="p-4 bg-white hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    action.urgency === 'Immediate' 
                      ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {action.urgency}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {action.category}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500 font-medium">
                    {action.timestamp}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  {convertText(action.title)}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {convertText(action.description)}
                </p>
                <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1 pt-1">
                  <span>Impact: {formatSignedCompact(action.estimatedCashImpact)} Liquid Cash</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 font-normal">{convertText(action.riskReduction)}</span>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-2 shrink-0">
                {action.status === 'executed' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Executed
                  </span>
                ) : action.status === 'rejected' ? (
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
                    Declined
                  </span>
                ) : (
                  <button
                    onClick={() => onOpenActionModal(action)}
                    className={`w-full md:w-auto text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 ${
                      canApprove
                        ? 'text-white bg-blue-600 hover:bg-blue-700'
                        : currentRole === 'analyst'
                        ? 'text-white bg-indigo-600 hover:bg-indigo-700'
                        : 'text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300'
                    }`}
                  >
                    <span>
                      {canApprove 
                        ? 'Review & Authorize' 
                        : currentRole === 'analyst'
                        ? 'Review Proposal'
                        : 'Inspect Decision'}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Visual Audit Trail: Chronological Activity Feed */}
      <ActivityFeed
        activities={effectiveActivities}
        governedActions={governedActions}
        onOpenActionModal={onOpenActionModal}
        onNavigateTab={onNavigateTab}
      />

      {/* Export Report Modal for Quarterly & Custom Date Range CSV/JSON */}
      <ExportReportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        summary={summary}
        indicators={indicators}
        invoices={effectiveInvoices}
        governedActions={governedActions}
        tenant={currentTenant}
      />
    </div>
  );
};
