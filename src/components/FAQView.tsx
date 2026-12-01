import React, { useMemo, useState } from 'react';
import {
  HelpCircle,
  Search,
  ChevronDown,
  RotateCcw,
  ArrowUpRight,
  Compass,
  Keyboard
} from 'lucide-react';
import { useCurrency } from '../contexts/CurrencyContext';

type FAQCategory = 'all' | 'data' | 'ai_simulation' | 'rbac_security' | 'exports_setup';

interface FAQItem {
  id: string;
  category: Exclude<FAQCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
  relatedTab?: {
    label: string;
    tabId: string;
  };
}

interface FAQViewProps {
  onNavigateTab: (tabId: string) => void;
  onStartTour?: () => void;
  onOpenShortcutsModal?: () => void;
}

const CATEGORY_TABS: Array<{ id: FAQCategory; label: string }> = [
  { id: 'all', label: 'All Topics' },
  { id: 'data', label: 'Data & Metrics' },
  { id: 'ai_simulation', label: 'AI & Simulation' },
  { id: 'rbac_security', label: 'RBAC & Security' },
  { id: 'exports_setup', label: 'Exports & Shortcuts' }
];

const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-data-source',
    category: 'data',
    categoryLabel: 'Data & Metrics',
    question: 'Where does FinSight AI get its financial data, and is it live production data?',
    answer:
      'FinSight AI runs on a deterministic synthetic multi-tenant MSME ledger (spanning Nova Dynamics, Zenith Precision, Aegis Agro-Tech, Vanguard Forging, and Solaris MedTech) combined with any custom organizations you onboard into Cloud Firestore. All dates on invoices, risk signals, 6-month KPI trends, and 30-day cash forecasts are dynamically anchored to today’s calendar date and current Indian financial quarter.',
    relatedTab: { label: 'View Executive Overview', tabId: 'overview' }
  },
  {
    id: 'faq-tri-color',
    category: 'data',
    categoryLabel: 'Data & Metrics',
    question: 'How are the Green, Orange, and Red Financial Health Indicators calculated?',
    answer:
      'Each indicator evaluates exact accounting formulas—such as Cash Runway Days, Debt Service Coverage Ratio (DSCR), Quick Acid-Test Ratio, Gross Profit Margin, Days Sales Outstanding (DSO), and Supplier Concentration—against MSME industry benchmarks. Green indicates nominal compliance, Orange signals early drift requiring monitoring, and Red flags critical threshold breaches. Click any indicator card to inspect its formula, 6-month trend, and root cause.',
    relatedTab: { label: 'Open Financial Health Indicators', tabId: 'health_indicators' }
  },
  {
    id: 'faq-receivables-aging',
    category: 'data',
    categoryLabel: 'Data & Metrics',
    question: 'How does FinSight AI prioritize overdue invoices and default probabilities?',
    answer:
      'Invoices are grouped into standard aging buckets (Not Due, <30d, 31-60d, 61-90d, >90d) and scored using customer risk tiers and days past due. Based on aging severity, the system stages targeted recovery workflows—such as TReDS invoice discounting (at ~8.2% p.a.), dynamic early-payment rebates, or statutory MSMED Act Section 15 demand notices.',
    relatedTab: { label: 'Inspect Invoices & Receivables', tabId: 'receivables' }
  },
  {
    id: 'faq-what-if',
    category: 'ai_simulation',
    categoryLabel: 'AI & Simulation',
    question: 'What does the What-If Stress Scenario Simulator calculate?',
    answer:
      'The What-If Simulator lets analysts and CFOs adjust five stress sliders—Delayed Customer Receivables, Payment Delay Window, Raw Material Price Surge, Revenue Contraction, and Unbudgeted Capex—to model counterfactual shocks before committing capital. It recalculates 30-day ending cash, minimum cash point, remaining runway days, health score shift, resulting risk tier, and tailored counter-measure prescriptions.',
    relatedTab: { label: 'Open What-If Simulator', tabId: 'simulator' }
  },
  {
    id: 'faq-summary-vs-studio',
    category: 'ai_simulation',
    categoryLabel: 'AI & Simulation',
    question: 'What is the difference between the AI Executive Summary and the AI CFO Decision Studio?',
    answer:
      'The AI Executive Summary on the Executive Overview tab automatically distills the active company’s health score, cash runway, receivables bottlenecks, and top priority into three concise bullets in the active currency. The AI CFO Decision Studio provides interactive chat and voice-to-text Q&A with expandable reasoning traces, tool invocation summaries, and directly stageable governed actions.',
    relatedTab: { label: 'Open AI CFO Decision Studio', tabId: 'agent_studio' }
  },
  {
    id: 'faq-governed-action',
    category: 'ai_simulation',
    categoryLabel: 'AI & Simulation',
    question: 'What happens to the ledger when I approve a Governed AI Action?',
    answer:
      'Every AI-proposed intervention (such as TReDS Invoice Discounting for +₹9.55L Liquid Cash) enters the Governed Decision Queue rather than executing autonomously. Once a CFO or Admin authorizes it with optional audit notes, the platform updates operating cash reserves, reduces overdue receivables, recalculates the Health Score, and records a timestamped entry in the activity audit feed.',
    relatedTab: { label: 'Review Decision Queue', tabId: 'overview' }
  },
  {
    id: 'faq-rbac-roles',
    category: 'rbac_security',
    categoryLabel: 'RBAC & Security',
    question: 'What are the four RBAC roles, and what permissions does each role have?',
    answer:
      'FinSight AI enforces four role tiers: CFO (full visibility, stress modeling, and final authorization/execution of governed financial actions), Financial Analyst (full visibility, What-If simulations, and proposing/staging actions for CFO review), Observer / Auditor (strictly read-only inspection and report exports with modeling and approvals locked), and Admin (organization governance, team roles, and system configuration).',
    relatedTab: { label: 'Test Modeling Permissions', tabId: 'simulator' }
  },
  {
    id: 'faq-tenant-isolation',
    category: 'rbac_security',
    categoryLabel: 'RBAC & Security',
    question: 'How is data isolated across multiple organizations in the workspace?',
    answer:
      'Each organization maintains an isolated ledger keyed by its unique tenant ID. Switching companies via the top header Tenant Switcher aborts any in-flight requests from the previous entity, validates tenant IDs across backend responses and AI prompts, and scopes every chart, indicator, invoice, and recommendation strictly to the selected company.',
    relatedTab: { label: 'View Cash Flow & Transactions', tabId: 'cashflow' }
  },
  {
    id: 'faq-currency-toggle',
    category: 'exports_setup',
    categoryLabel: 'Exports & Shortcuts',
    question: 'How does the ₹ INR / $ USD currency toggle work across the dashboard?',
    answer:
      'Toggling between ₹ INR and $ USD in the top header dynamically converts all KPI cards, invoice amounts, cash flow charts, simulator outputs, and AI Executive Summary generations using the configured standard rate (1 USD = ₹83.00 INR) without mutating the underlying ledger values.'
  },
  {
    id: 'faq-exports-shortcuts',
    category: 'exports_setup',
    categoryLabel: 'Exports & Shortcuts',
    question: 'How can I export quarterly audit reports or navigate faster with keyboard shortcuts?',
    answer:
      'Click Export Quarterly Report on the Executive Overview (or press E) to download filtered quarterly or custom-range PDF, CSV, or JSON audit packs. Press ? anytime to view single-key navigation shortcuts (G Overview, H Health, R Receivables, C Cash Flow, S Risks, W Simulator, A AI Studio, D Demo Walkthrough, F FAQ), or use the Voice button in Ask Agent for hands-free queries.'
  }
];

export const FAQView: React.FC<FAQViewProps> = ({
  onNavigateTab,
  onStartTour,
  onOpenShortcutsModal
}) => {
  const { convertText } = useCurrency();
  const [selectedCategory, setSelectedCategory] = useState<FAQCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(['faq-data-source', 'faq-what-if'])
  );

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allExpanded =
    filteredFaqs.length > 0 && filteredFaqs.every((item) => expandedIds.has(item.id));

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(filteredFaqs.map((item) => item.id)));
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  return (
    <div id="faq-section" className="space-y-6">
      {/* Header & Search Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-blue-600 shrink-0" />
              <h2 id="faq-heading" className="text-xl font-bold text-slate-900 tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Clear answers on input data sources, financial health scoring, counterfactual simulations, RBAC governance, and reporting.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="faq-toggle-all-btn"
              onClick={handleToggleAll}
              disabled={filteredFaqs.length === 0}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
        </div>

        {/* Search & Segmented Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto no-scrollbar">
            {CATEGORY_TABS.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="faq-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions, metrics, or workflows..."
              aria-label="Search frequently asked questions"
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-semibold cursor-pointer"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Accordion List (Single-Elevation Container with Hairline Dividers) */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {filteredFaqs.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-800">
              No matching questions found
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Try clearing your search term or switching back to all FAQ topics, or ask the AI CFO Decision Studio directly.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredFaqs.map((item, idx) => {
              const isOpen = expandedIds.has(item.id);
              const panelId = `${item.id}-panel`;
              const buttonId = `${item.id}-btn`;
              const questionNumber = String(idx + 1).padStart(2, '0');

              return (
                <div key={item.id} className="transition-colors">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full text-left px-5 py-4 sm:px-6 sm:py-5 flex items-start justify-between gap-4 hover:bg-slate-50/80 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                        <span className="font-mono tabular-nums text-slate-400">
                          {questionNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.categoryLabel}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                        {item.question}
                      </h3>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 space-y-3 bg-slate-50/40"
                    >
                      <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">
                        {convertText(item.answer)}
                      </p>

                      {item.relatedTab && (
                        <div>
                          <button
                            type="button"
                            onClick={() => onNavigateTab(item.relatedTab!.tabId)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
                          >
                            <span>{item.relatedTab.label}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Guidance Footer Strip */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-slate-900">
            Need help with a specific scenario?
          </h3>
          <p className="text-xs text-slate-500">
            Query your live entity ledger in the AI CFO Decision Studio or replay the guided workspace tour.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onStartTour && (
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-blue-600" />
              <span>Replay Tour</span>
            </button>
          )}
          {onOpenShortcutsModal && (
            <button
              type="button"
              onClick={onOpenShortcutsModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Keyboard className="w-3.5 h-3.5 text-slate-600" />
              <span>Shortcuts</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigateTab('agent_studio')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Open AI CFO Studio</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
