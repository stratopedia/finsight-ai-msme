import React, { useState, useMemo } from 'react';
import { 
  X, 
  Download, 
  FileSpreadsheet, 
  Calendar, 
  CheckCircle2, 
  Layers, 
  Filter, 
  FileText,
  Clock,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  Printer
} from 'lucide-react';
import { 
  CompanyFinancialSummary, 
  FinancialHealthIndicator, 
  InvoiceItem, 
  GovernedAction, 
  Tenant 
} from '../types';
import { useCurrency } from '../contexts/CurrencyContext';
import { generateFinancialReportPdf, printFinancialReport } from '../utils/pdfGenerator';
import { getCurrentIndianFyQuarter } from '../utils/dateAnchor';
import { FinSightLogo } from './FinSightLogo';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  summary: CompanyFinancialSummary;
  indicators: FinancialHealthIndicator[];
  invoices: InvoiceItem[];
  governedActions: GovernedAction[];
  tenant?: Tenant;
}

type PeriodPreset = 'q2_fy26' | 'q1_fy26' | 'q3_fy26' | 'q4_fy26' | 'full_fy26' | 'custom';

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  summary,
  indicators,
  invoices,
  governedActions,
  tenant
}) => {
  const { currency, formatCompact, formatSignedCompact } = useCurrency();

  const activeQuarter = useMemo(() => getCurrentIndianFyQuarter(), []);

  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>(activeQuarter.preset);
  const [startDate, setStartDate] = useState(activeQuarter.startDate);
  const [endDate, setEndDate] = useState(activeQuarter.endDate);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv' | 'json'>('pdf');

  // Modular sections inclusion
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeTrends, setIncludeTrends] = useState(true);
  const [includeIndicators, setIncludeIndicators] = useState(true);
  const [includeInvoices, setIncludeInvoices] = useState(true);
  const [includeActions, setIncludeActions] = useState(true);
  const [includeAuditLog, setIncludeAuditLog] = useState(true);

  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Preset periods
  const handlePresetChange = (preset: PeriodPreset) => {
    setPeriodPreset(preset);
    switch (preset) {
      case 'q1_fy26':
        setStartDate('2026-04-01');
        setEndDate('2026-06-30');
        break;
      case 'q2_fy26':
        setStartDate('2026-07-01');
        setEndDate('2026-09-30');
        break;
      case 'q3_fy26':
        setStartDate('2026-10-01');
        setEndDate('2026-12-31');
        break;
      case 'q4_fy26':
        setStartDate('2027-01-01');
        setEndDate('2027-03-31');
        break;
      case 'full_fy26':
        setStartDate('2026-04-01');
        setEndDate('2027-03-31');
        break;
      case 'custom':
        // Keep current dates
        break;
    }
  };

  // Filter invoices for date range
  const filteredInvoices = useMemo(() => {
    if (!invoices || invoices.length === 0) return [];
    return invoices.filter(inv => {
      const issue = inv.issueDate;
      return issue >= startDate && issue <= endDate;
    });
  }, [invoices, startDate, endDate]);

  const periodInvoiceTotal = useMemo(() => {
    const list = filteredInvoices.length > 0 ? filteredInvoices : invoices;
    return list.reduce((acc, curr) => acc + curr.amount, 0);
  }, [filteredInvoices, invoices]);

  if (!isOpen) return null;

  const handleExport = () => {
    setIsExporting(true);

    try {
      const now = new Date();
      const generatedAt = now.toISOString().replace('T', ' ').substring(0, 19);
      const safeCompanyName = summary.companyName.replace(/[^a-zA-Z0-9_-]/g, '_');
      const periodLabel = periodPreset.toUpperCase().replace('_', '-');

      if (exportFormat === 'pdf') {
        generateFinancialReportPdf(summary, indicators, governedActions, {
          periodLabel,
          startDate,
          endDate,
          currency,
          formatCompact,
          formatSignedCompact,
          tenant,
          includeSummary,
          includeTrends,
          includeIndicators,
          includeInvoices,
          includeActions,
          filteredInvoices: filteredInvoices.length > 0 ? filteredInvoices : invoices
        });
      } else if (exportFormat === 'json') {
        const exportData = {
          reportMetadata: {
            system: 'FinSight AI Decision Intelligence Platform',
            reportType: 'Quarterly Executive Financial Audit Report',
            periodPreset,
            startDate,
            endDate,
            generatedAt,
            baseCurrency: currency,
            tenantId: tenant?.id || 'primary_entity',
            companyName: summary.companyName,
            cin: summary.cin || 'N/A',
            industry: summary.industry || 'Manufacturing MSME'
          },
          executiveSummary: includeSummary ? summary : undefined,
          quarterlyTrends: includeTrends ? {
            healthScoreTrendPercent: summary.healthScoreTrendPercent || 4.9,
            cashTrendPercent: summary.cashTrendPercent || 2.4,
            projectedCashTrendPercent: summary.projectedCashTrendPercent || 14.2,
            overdueTrendPercent: summary.overdueTrendPercent || -6.8,
            workingCapitalTrendPercent: summary.workingCapitalTrendPercent || 4.2,
            monthlyBurnTrendPercent: summary.burnTrendPercent || -1.5,
            dsoTrendDays: summary.dsoTrendDays || -4
          } : undefined,
          financialHealthMatrix: includeIndicators ? indicators : undefined,
          invoicesLedger: includeInvoices ? (filteredInvoices.length > 0 ? filteredInvoices : invoices) : undefined,
          governedActions: includeActions ? governedActions : undefined,
          auditActivities: includeAuditLog ? (tenant?.activityLogs || []) : undefined
        };

        const jsonStr = JSON.stringify(exportData, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `FinSight_${periodLabel}_${safeCompanyName}_${startDate}_to_${endDate}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        // Build Multi-Section CSV
        const escape = (val: unknown): string => {
          if (val === null || val === undefined) return '""';
          const str = String(val).replace(/"/g, '""');
          return `"${str}"`;
        };

        const rows: string[][] = [
          // Header
          ['FINSIGHT AI - QUARTERLY FINANCIAL & GOVERNANCE REPORT'],
          ['Report Period', `${periodLabel} (${startDate} to ${endDate})`],
          ['Generated At', generatedAt],
          ['Entity Name', summary.companyName],
          ['Corporate ID (CIN)', summary.cin || 'N/A'],
          ['Industry Sector', summary.industry || 'Manufacturing'],
          ['Base Currency', currency],
          []
        ];

        // Section 1: Executive KPI & Quarterly Trends
        if (includeSummary) {
          rows.push(
            ['SECTION 1: EXECUTIVE FINANCIAL SUMMARY & QUARTERLY TREND PERFORMANCE'],
            ['Metric Description', 'Reported Value', 'Trend vs Previous Quarter / Month', 'Strategic Benchmark / Covenant'],
            ['Financial Health Score', `${summary.healthScore} / 100`, `+${summary.healthScoreTrendPercent || 4.9}% vs last month`, 'Target: >= 75 (Deterministic Score)'],
            ['Liquid Cash Balance', formatCompact(summary.cashBalance), `+${summary.cashTrendPercent || 2.4}% vs last month`, 'Operating liquidity buffer across bank accounts'],
            ['30-Day Forward Cash Projection', formatCompact(summary.projected30DayCash), `+${summary.projectedCashTrendPercent || 14.2}% projected growth`, 'Deterministic inflow/outflow forecast'],
            ['Working Capital Buffer', formatCompact(summary.workingCapital), `+${summary.workingCapitalTrendPercent || 4.2}% net working capital expansion`, 'Net operational working capital cushion'],
            ['Total Accounts Receivable', formatCompact(summary.totalReceivables), `+${summary.receivablesTrendPercent || 3.1}% in billing pipeline`, 'Gross customer ledger receivables'],
            ['Overdue Receivables (>60 Days)', formatCompact(summary.overdueReceivables), `${summary.overdueTrendPercent || -6.8}% reduction in overdue stress`, 'High-risk default exposure requiring active recovery'],
            ['Monthly Operational Burn', formatCompact(summary.monthlyBurnRate), `${summary.burnTrendPercent || -1.5}% cost discipline`, 'Operational overhead expenditure drain'],
            ['Cash Survival Runway', `${summary.runwayDays} Days`, `+${summary.runwayTrendDays || 8} days runway expansion`, 'Operating longevity under current run-rate'],
            ['Days Sales Outstanding (DSO)', `${summary.dso} Days`, `${summary.dsoTrendDays || -4} days collection acceleration`, 'Average collection turnaround (Benchmark: 45-50d)'],
            ['Days Payable Outstanding (DPO)', `${summary.dpo} Days`, 'Stable', 'Average supplier disbursement timeline (Benchmark: 60d)'],
            []
          );
        }

        // Section 2: Health Indicators Matrix
        if (includeIndicators) {
          rows.push(
            ['SECTION 2: DETERMINISTIC HEALTH STATUS MATRIX (TRI-COLOR CLASSIFICATION)'],
            ['Code', 'Title', 'Category', 'Status', 'Current Value', 'Benchmark', 'Impact Score (1-100)', 'Diagnostic Summary', 'Prescribed Remedy'],
            ...indicators.map(ind => [
              ind.code,
              ind.title,
              ind.category,
              ind.status.toUpperCase(),
              ind.formattedValue,
              ind.formattedBenchmark,
              String(ind.impactScore),
              ind.statusSummary,
              ind.suggestedAction
            ]),
            []
          );
        }

        // Section 3: Invoices in Selected Period
        if (includeInvoices) {
          const invList = filteredInvoices.length > 0 ? filteredInvoices : invoices;
          rows.push(
            [`SECTION 3: INVOICES & RECEIVABLES IN REPORTING WINDOW (${startDate} to ${endDate})`],
            ['Invoice Number', 'Customer Name', 'Customer Tier', 'Invoice Amount', 'Issue Date', 'Due Date', 'Aging Bucket', 'Overdue Days', 'Risk Status', 'Default Probability', 'Action Available', 'Prescribed Strategy'],
            ...invList.map(inv => [
              inv.invoiceNumber,
              inv.customerName,
              inv.customerTier,
              formatCompact(inv.amount),
              inv.issueDate,
              inv.dueDate,
              inv.agingBucket,
              String(inv.overdueDays),
              inv.riskStatus.toUpperCase(),
              `${inv.probabilityOfDefault}%`,
              inv.actionAvailable || 'None',
              inv.suggestedRemedy
            ]),
            []
          );
        }

        // Section 4: Governed Decisions & Approvals
        if (includeActions) {
          rows.push(
            ['SECTION 4: GOVERNED AI ACTIONS & EXECUTIVE DECISION AUDIT'],
            ['Action ID', 'Urgency', 'Category', 'Action Title', 'Estimated Cash Impact', 'Risk Reduction', 'Approval Status', 'Audit Note / Logged Time'],
            ...governedActions.map(action => [
              action.id,
              action.urgency,
              action.category,
              action.title,
              formatSignedCompact(action.estimatedCashImpact),
              action.riskReduction,
              action.status.toUpperCase(),
              action.auditNote || action.timestamp
            ]),
            []
          );
        }

        // Section 5: Activity Feed Audit Trail
        if (includeAuditLog && tenant?.activityLogs && tenant.activityLogs.length > 0) {
          rows.push(
            ['SECTION 5: CHRONOLOGICAL ACTIVITY FEED & AUDIT TRAIL'],
            ['Activity ID', 'Timestamp', 'Actor Role', 'Actor Name', 'Category', 'Activity Title', 'Impact / Result', 'Execution Status'],
            ...tenant.activityLogs.map(log => [
              log.id,
              log.timestamp,
              log.actor.role.toUpperCase(),
              log.actor.name,
              log.category,
              log.title,
              log.impact || 'N/A',
              log.status.toUpperCase()
            ]),
            []
          );
        }

        // Add UTF-8 BOM for Excel
        const csvContent = '\uFEFF' + rows.map(r => r.map(escape).join(',')).join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `FinSight_${periodLabel}_Report_${safeCompanyName}_${startDate}_to_${endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      setExportSuccess(true);
      setTimeout(() => {
        setExportSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Failed to generate export report:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-report-modal-title"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <FinSightLogo size="md" transparent className="bg-white/10 p-1 rounded-xl border border-white/15 shadow-sm shrink-0" />
            <div>
              <h3 id="export-report-modal-title" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Export Financial Reports</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/30 text-blue-300 border border-blue-400/30">
                  Quarterly & Date Range
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Generate clean printable PDF summaries, audited CSV reports, or structured JSON for offline analysis, Board reviews, and tax audits.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close export dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Step 1: Select Reporting Period / Quarter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>1. Select Quarter or Time Period</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handlePresetChange('q2_fy26')}
                className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition-all border cursor-pointer ${
                  periodPreset === 'q2_fy26'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Q2 FY26{activeQuarter.preset === 'q2_fy26' ? ' (Current)' : ''}</span>
                  {periodPreset === 'q2_fy26' && <CheckCircle2 className="w-3 h-3 text-blue-600" />}
                </div>
                <div className="text-[10px] text-slate-500 font-normal">Jul 01 – Sep 30, 2026</div>
              </button>

              <button
                type="button"
                onClick={() => handlePresetChange('q1_fy26')}
                className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition-all border cursor-pointer ${
                  periodPreset === 'q1_fy26'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Q1 FY26{activeQuarter.preset === 'q1_fy26' ? ' (Current)' : ''}</span>
                  {periodPreset === 'q1_fy26' && <CheckCircle2 className="w-3 h-3 text-blue-600" />}
                </div>
                <div className="text-[10px] text-slate-500 font-normal">Apr 01 – Jun 30, 2026</div>
              </button>

              <button
                type="button"
                onClick={() => handlePresetChange('q3_fy26')}
                className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition-all border cursor-pointer ${
                  periodPreset === 'q3_fy26'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Q3 FY26{activeQuarter.preset === 'q3_fy26' ? ' (Current)' : ''}</span>
                  {periodPreset === 'q3_fy26' && <CheckCircle2 className="w-3 h-3 text-blue-600" />}
                </div>
                <div className="text-[10px] text-slate-500 font-normal">Oct 01 – Dec 31, 2026</div>
              </button>

              <button
                type="button"
                onClick={() => handlePresetChange('q4_fy26')}
                className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition-all border cursor-pointer ${
                  periodPreset === 'q4_fy26'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Q4 FY26{activeQuarter.preset === 'q4_fy26' ? ' (Current)' : ''}</span>
                  {periodPreset === 'q4_fy26' && <CheckCircle2 className="w-3 h-3 text-blue-600" />}
                </div>
                <div className="text-[10px] text-slate-500 font-normal">Jan 01 – Mar 31, 2027</div>
              </button>

              <button
                type="button"
                onClick={() => handlePresetChange('full_fy26')}
                className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition-all border cursor-pointer ${
                  periodPreset === 'full_fy26'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Full Fiscal Year</span>
                  {periodPreset === 'full_fy26' && <CheckCircle2 className="w-3 h-3 text-blue-600" />}
                </div>
                <div className="text-[10px] text-slate-500 font-normal">Apr 2026 – Mar 2027</div>
              </button>

              <button
                type="button"
                onClick={() => handlePresetChange('custom')}
                className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition-all border cursor-pointer ${
                  periodPreset === 'custom'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Custom Date Range</span>
                  {periodPreset === 'custom' && <CheckCircle2 className="w-3 h-3 text-blue-600" />}
                </div>
                <div className="text-[10px] text-slate-500 font-normal">Define manual dates</div>
              </button>
            </div>

            {/* Custom Date Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setPeriodPreset('custom');
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPeriodPreset('custom');
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Choose Report Modules to Include */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              <span>2. Select Report Sections to Include</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSummary}
                  onChange={(e) => setIncludeSummary(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>Executive Summary & Liquidity Metrics</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTrends}
                  onChange={(e) => setIncludeTrends(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>Quarterly Trend Indicators & Delta</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeIndicators}
                  onChange={(e) => setIncludeIndicators(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>Tri-Color Health Indicators Matrix</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeInvoices}
                  onChange={(e) => setIncludeInvoices(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>Invoices & Receivables Aging Ledger</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeActions}
                  onChange={(e) => setIncludeActions(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>Governed AI Recommendations Queue</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAuditLog}
                  onChange={(e) => setIncludeAuditLog(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>Activity Feed & Approval Audit Trail</span>
              </label>
            </div>
          </div>

          {/* Step 3: Format & Summary Preview */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>3. Export Format & Data Preview</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setExportFormat('pdf')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center sm:justify-start gap-2.5 transition-all cursor-pointer ${
                  exportFormat === 'pdf'
                    ? 'bg-rose-50 border-rose-500 text-rose-900 ring-1 ring-rose-500'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${exportFormat === 'pdf' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <FileText className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <span>Printable PDF</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-200/60 text-rose-800">
                      Audit
                    </span>
                  </div>
                  <div className="text-[10px] font-normal text-slate-500">Board & CFO Report</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setExportFormat('csv')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center sm:justify-start gap-2.5 transition-all cursor-pointer ${
                  exportFormat === 'csv'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-500'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${exportFormat === 'csv' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div>CSV Spreadsheet</div>
                  <div className="text-[10px] font-normal text-slate-500">Excel / Google Sheets</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setExportFormat('json')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center sm:justify-start gap-2.5 transition-all cursor-pointer ${
                  exportFormat === 'json'
                    ? 'bg-blue-50 border-blue-500 text-blue-900 ring-1 ring-blue-500'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${exportFormat === 'json' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <FileText className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div>JSON Dataset</div>
                  <div className="text-[10px] font-normal text-slate-500">Structured Audit Feed</div>
                </div>
              </button>
            </div>

            {/* Scope Summary Box */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-900">Period Scope: </span>
                <span>{startDate} to {endDate}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Invoices in Range: </span>
                <span>{filteredInvoices.length > 0 ? filteredInvoices.length : invoices.length} items ({formatCompact(periodInvoiceTotal)})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => {
                printFinancialReport(summary, indicators, governedActions, {
                  periodLabel: periodPreset.toUpperCase().replace('_', '-'),
                  startDate,
                  endDate,
                  currency,
                  formatCompact,
                  formatSignedCompact,
                  tenant,
                  includeSummary,
                  includeTrends,
                  includeIndicators,
                  includeInvoices,
                  includeActions,
                  filteredInvoices: filteredInvoices.length > 0 ? filteredInvoices : invoices
                });
              }}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Open clean printable view in system print dialog"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>Print Preview</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className={`px-5 py-2.5 text-xs font-bold text-white rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer ${
              exportSuccess
                ? 'bg-emerald-600'
                : exportFormat === 'pdf'
                  ? 'bg-rose-600 hover:bg-rose-500'
                  : 'bg-blue-600 hover:bg-blue-500'
            }`}
          >
            {exportSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>Export Generated!</span>
              </>
            ) : isExporting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>Generating {exportFormat.toUpperCase()}...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download {exportFormat.toUpperCase()} Report</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
