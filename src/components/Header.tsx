import React from 'react';
import { 
  Activity, 
  Sparkles, 
  Layers, 
  PieChart, 
  TrendingUp, 
  AlertTriangle, 
  Sliders, 
  Bot, 
  ShieldCheck,
  RefreshCw,
  FileSpreadsheet,
  Presentation,
  Keyboard,
  Compass,
  HelpCircle
} from 'lucide-react';
import { CompanyFinancialSummary } from '../types';
import { AuthControl } from './AuthControl';
import { TenantSwitcher } from './TenantSwitcher';
import { FinSightLogo } from './FinSightLogo';
import { useCurrency } from '../contexts/CurrencyContext';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tabId: string) => void;
  summary: CompanyFinancialSummary;
  indicatorCounts: { total: number; green: number; orange: number; red: number };
  onRefreshData: () => void;
  isRefreshing: boolean;
  onOpenAgentModal: () => void;
  onOpenPitchDeck?: () => void;
  onOpenCreateTenant?: () => void;
  onOpenManageTenant?: () => void;
  onOpenShortcutsModal?: () => void;
  onOpenProductTour?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  summary,
  indicatorCounts,
  onRefreshData,
  isRefreshing,
  onOpenAgentModal,
  onOpenPitchDeck,
  onOpenCreateTenant,
  onOpenManageTenant,
  onOpenShortcutsModal,
  onOpenProductTour
}) => {
  const { currency, setCurrency, exchangeRate } = useCurrency();

  const tabs = [
    { id: 'overview', label: 'Executive Overview', icon: Layers, shortcutKey: 'G', badge: null },
    { 
      id: 'health_indicators', 
      label: 'Financial Health Indicators', 
      icon: Activity, 
      shortcutKey: 'H',
      badge: {
        green: indicatorCounts.green,
        orange: indicatorCounts.orange,
        red: indicatorCounts.red
      }
    },
    { id: 'receivables', label: 'Invoices & Receivables', icon: PieChart, shortcutKey: 'R', badgeCount: '6' },
    { id: 'cashflow', label: 'Cash Flow & Transactions', icon: TrendingUp, shortcutKey: 'C', badgeCount: '30d' },
    { id: 'risks', label: 'Risk Signals', icon: AlertTriangle, shortcutKey: 'S', badgeCount: `${indicatorCounts.red + indicatorCounts.orange}` },
    { id: 'simulator', label: 'What-If Simulator', icon: Sliders, shortcutKey: 'W', badge: null },
    { id: 'agent_studio', label: 'AI CFO Decision Studio', icon: Bot, shortcutKey: 'A', highlight: true },
    { id: 'demo_walkthrough', label: 'Demo Walkthrough & Script', icon: Presentation, shortcutKey: 'D', badgeCount: '3 Decks' },
    { id: 'faq', label: 'FAQ', icon: HelpCircle, shortcutKey: 'F', badge: null }
  ];

  return (
    <header className="sticky top-0 z-30 shadow-xs">
      {/* Top Header Deck: Brand Identity & Executive Utility Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            
            {/* Left: Brand Identity, Logo, Tagline & Subtitle */}
            <div className="flex items-center gap-3.5">
              {/* FinSight AI Logo Mark */}
              <FinSightLogo size="lg" className="shrink-0 drop-shadow-sm" />

              <div>
                {/* Line 1: Brand Title & Operational Flags */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 id="app-header-title" className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                    <span>FinSight</span>{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700">AI</span>
                  </h1>
                  <span className="text-[10px] font-bold tracking-wide uppercase bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200/80 flex items-center gap-1.5 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                    Decision OS
                  </span>
                  <span className="hidden text-[10px] font-bold text-amber-800 bg-amber-50/90 border border-amber-200 px-2 py-0.5 rounded-full shadow-2xs">
                    🛡️ Simulated Ledger
                  </span>
                </div>
                
                {/* Line 2: Sequential Core Tagline */}
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700">
                  <span className="text-blue-700">See the risk.</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-indigo-700">Simulate the future.</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-emerald-700">Make the decision.</span>
                </div>

                {/* Line 3: Category & Active Organization Badge */}
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-bold text-slate-900 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[11px] tracking-tight">
                    Financial Decision Intelligence for MSMEs
                  </span>
                  <span className="text-slate-300">•</span>
                  <span id="app-header-company" className="font-semibold text-slate-700">
                    {summary.companyName}
                  </span>
                  {onOpenCreateTenant && onOpenManageTenant && (
                    <TenantSwitcher
                      onOpenCreateTenant={onOpenCreateTenant}
                      onOpenManageTenant={onOpenManageTenant}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Right: Utility & Governance Controls */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {/* Financial Context: Currency Switcher (INR vs USD) */}
              <div 
                id="currency-toggle-wrapper"
                className="flex items-center bg-slate-100 p-0.5 rounded-full border border-slate-200 shadow-2xs"
                title={`Standard exchange rate multiplier: 1 USD = ₹${exchangeRate.toFixed(2)} INR`}
              >
                <button
                  id="currency-toggle-inr"
                  type="button"
                  onClick={() => setCurrency('INR')}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    currency === 'INR'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                  aria-label="Set currency to Indian Rupee (INR)"
                >
                  <span className="font-mono text-xs">₹</span>
                  <span>INR</span>
                </button>
                <button
                  id="currency-toggle-usd"
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    currency === 'USD'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                  aria-label="Set currency to US Dollar (USD)"
                >
                  <span className="font-mono text-xs">$</span>
                  <span>USD</span>
                </button>
              </div>

              {/* Pitch Script & Deck Walkthrough */}
              <button
                onClick={() => onSelectTab('demo_walkthrough')}
                className={`hidden items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-2xs transition-all cursor-pointer group ${
                  currentTab === 'demo_walkthrough'
                    ? 'bg-indigo-600 text-white border border-indigo-700'
                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200/80'
                }`}
                title="Open dedicated Demo Walkthrough & Pitch Deck Page"
              >
                <Presentation className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                <span>Demo Walkthrough</span>
              </button>

              {/* Interactive Product Tour */}
              {onOpenProductTour && (
                <button
                  id="product-tour-header-btn"
                  onClick={onOpenProductTour}
                  title="Start Interactive Product Tour & Onboarding Walkthrough"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-2xs transition-all cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 group"
                >
                  <Compass className="w-3.5 h-3.5 text-blue-600 group-hover:rotate-45 transition-transform" />
                  <span>Tour</span>
                </button>
              )}

              {/* Google Sign-in and Firebase Firestore User Auth Control */}
              <AuthControl />

              {/* Keyboard Shortcuts Trigger Button */}
              {onOpenShortcutsModal && (
                <button
                  onClick={onOpenShortcutsModal}
                  title="Open Global Keyboard Shortcuts Guide (Press '?')"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                >
                  <Keyboard className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden xl:inline">Shortcuts</span>
                  <kbd className="text-[10px] font-mono bg-white px-1 py-0.2 rounded border border-slate-300 text-slate-600 font-bold">?</kbd>
                </button>
              )}

              {/* AI Agent Status Pill */}
              <button
                onClick={onOpenAgentModal}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-xs transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>AI CFO Online</span>
              </button>

              {/* Refresh button */}
              <button
                onClick={onRefreshData}
                disabled={isRefreshing}
                title="Re-evaluate indicators"
                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Lower Shelf: Primary Navigation Deck */}
      <div className="bg-slate-50/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav 
            className="flex items-center space-x-1 sm:space-x-1.5 overflow-x-auto no-scrollbar py-2" 
            aria-label="Application Tabs"
          >
            {tabs.map((tab) => {
              const isActive = currentTab === tab.id;
              const Icon = tab.icon;

              // Distinct styling for AI CFO Studio tab vs regular tabs
              if (tab.highlight) {
                return (
                  <button
                    key={tab.id}
                    id={`nav-tab-${tab.id}`}
                    onClick={() => onSelectTab(tab.id)}
                    className={`flex items-center gap-2 py-2 px-3 text-xs sm:text-sm rounded-lg transition-all whitespace-nowrap cursor-pointer group shrink-0 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-700 to-indigo-700 text-white shadow-xs font-bold ring-1 ring-blue-700/80'
                        : 'bg-indigo-50/90 hover:bg-indigo-100 text-indigo-900 border border-indigo-200/80 font-semibold'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-indigo-600 group-hover:scale-110 transition-transform'}`} />
                    <span>{tab.label}</span>

                    {/* Keyboard Shortcut */}
                    {tab.shortcutKey && (
                      <kbd className={`hidden xl:inline-block text-[9px] font-mono font-bold px-1 rounded border transition-colors ${
                        isActive
                          ? 'bg-white/20 border-white/30 text-white'
                          : 'bg-indigo-100 border-indigo-300 text-indigo-800'
                      }`}>
                        {tab.shortcutKey}
                      </kbd>
                    )}

                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${
                      isActive ? 'bg-amber-400 text-slate-900' : 'bg-indigo-600 text-white'
                    }`}>
                      Agent
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex items-center gap-2 py-2 px-3 text-xs sm:text-sm rounded-lg transition-all whitespace-nowrap cursor-pointer group shrink-0 ${
                    isActive
                      ? 'bg-white text-blue-700 font-bold shadow-xs border border-slate-200/90 ring-1 ring-blue-500/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 font-semibold border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                  <span>{tab.label}</span>

                  {/* Keyboard Shortcut Key Hint */}
                  {tab.shortcutKey && (
                    <kbd className={`hidden xl:inline-block text-[9px] font-mono font-bold px-1 rounded border transition-colors ${
                      isActive
                        ? 'bg-blue-50 border-blue-200 text-blue-800'
                        : 'bg-slate-200/60 border-slate-300/70 text-slate-500 group-hover:text-slate-700'
                    }`}>
                      {tab.shortcutKey}
                    </kbd>
                  )}

                  {/* Health Indicators Mini Tri-Color Badge */}
                  {tab.badge && (
                    <div className="flex items-center gap-1 ml-0.5 font-mono text-[11px]">
                      <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full font-bold border border-emerald-200/60">
                        {tab.badge.green}
                      </span>
                      <span className="bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded-full font-bold border border-amber-200/60">
                        {tab.badge.orange}
                      </span>
                      <span className="bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded-full font-bold border border-rose-200/60">
                        {tab.badge.red}
                      </span>
                    </div>
                  )}

                  {/* Plain count badge */}
                  {tab.badgeCount && (
                    <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded-full ${
                      isActive 
                        ? 'bg-blue-50 text-blue-800 border border-blue-200/80 font-bold' 
                        : 'bg-slate-200/70 text-slate-700 font-medium'
                    }`}>
                      {tab.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};
