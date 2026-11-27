/**
 * FinSight AI - Financial Decision Intelligence for MSMEs
 * Full-stack React Application Entry
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ExecutiveOverview } from './components/ExecutiveOverview';
import { FinancialHealthView } from './components/FinancialHealthView';
import { InvoicesReceivablesView } from './components/InvoicesReceivablesView';
import { CashFlowForecastView } from './components/CashFlowForecastView';
import { RiskSignalsView } from './components/RiskSignalsView';
import { WhatIfSimulatorView } from './components/WhatIfSimulatorView';
import { AgentStudioView } from './components/AgentStudioView';
import { IndicatorDetailModal } from './components/IndicatorDetailModal';
import { ActionApprovalModal } from './components/ActionApprovalModal';
import { DemoSlideDecksModal } from './components/DemoSlideDecksModal';
import { DemoWalkthroughPage } from './components/DemoWalkthroughPage';
import { CreateTenantModal } from './components/CreateTenantModal';
import { TenantManagementModal } from './components/TenantManagementModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { ExportReportModal } from './components/ExportReportModal';
import { ProductTourModal } from './components/ProductTourModal';
import { FinSightLogo } from './components/FinSightLogo';
import { useAuth } from './contexts/AuthContext';
import { useTenant } from './contexts/TenantContext';

import { 
  INITIAL_COMPANY_SUMMARY, 
  INITIAL_HEALTH_INDICATORS, 
  INITIAL_INVOICES, 
  INITIAL_RISK_SIGNALS, 
  INITIAL_GOVERNED_ACTIONS, 
  GENERATE_CASH_FORECAST,
  GENERATE_TENANT_CASH_FORECAST
} from './data/mockFinancialData';

import { 
  CompanyFinancialSummary, 
  FinancialHealthIndicator, 
  InvoiceItem, 
  CashForecastPoint, 
  RiskSignal, 
  GovernedAction 
} from './types';

export default function App() {
  const { 
    currentUser, 
    userFinancialSummary, 
    updateUserSummary, 
    userActions, 
    updateActionStatus, 
    saveGovernedAction,
    isTourOpen,
    startTour,
    completeTour
  } = useAuth();

  const {
    currentTenant,
    currentTenantId,
    executeTenantAction,
    updateTenantSummary
  } = useTenant();

  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [summary, setSummary] = useState<CompanyFinancialSummary>(currentTenant.summary || INITIAL_COMPANY_SUMMARY);
  const [indicators, setIndicators] = useState<FinancialHealthIndicator[]>(currentTenant.healthIndicators || INITIAL_HEALTH_INDICATORS);
  const [invoices, setInvoices] = useState<InvoiceItem[]>(currentTenant.invoices || INITIAL_INVOICES);
  const [riskSignals, setRiskSignals] = useState<RiskSignal[]>(currentTenant.riskSignals || INITIAL_RISK_SIGNALS);
  const [governedActions, setGovernedActions] = useState<GovernedAction[]>(currentTenant.governedActions || INITIAL_GOVERNED_ACTIONS);
  const [cashForecast, setCashForecast] = useState<CashForecastPoint[]>(() =>
    GENERATE_TENANT_CASH_FORECAST(currentTenant.summary || INITIAL_COMPANY_SUMMARY)
  );

  const [selectedIndicator, setSelectedIndicator] = useState<FinancialHealthIndicator | null>(null);
  const [selectedAction, setSelectedAction] = useState<GovernedAction | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isPitchDeckOpen, setIsPitchDeckOpen] = useState<boolean>(false);
  const [isCreateTenantOpen, setIsCreateTenantOpen] = useState<boolean>(false);
  const [isManageTenantOpen, setIsManageTenantOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isExportReportOpen, setIsExportReportOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Global Keyboard Shortcuts for rapid navigation & modal control
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger navigation shortcuts when typing into input, textarea, or contentEditable
      const target = e.target as HTMLElement | null;
      const activeTag = target?.tagName?.toLowerCase();
      const isInputActive = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || target?.isContentEditable;
      
      // Escape key dismisses modals
      if (e.key === 'Escape') {
        if (isShortcutsOpen) setIsShortcutsOpen(false);
        if (isExportReportOpen) setIsExportReportOpen(false);
        if (selectedIndicator) setSelectedIndicator(null);
        if (selectedAction) setSelectedAction(null);
        if (isPitchDeckOpen) setIsPitchDeckOpen(false);
        if (isCreateTenantOpen) setIsCreateTenantOpen(false);
        if (isManageTenantOpen) setIsManageTenantOpen(false);
        return;
      }

      if (isInputActive) return;

      // Question mark ('?' or Shift + '/') toggles keyboard shortcuts guide
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setIsShortcutsOpen(prev => !prev);
        return;
      }

      // Quick export shortcut ('e' or 'E')
      if (e.key === 'e' || e.key === 'E') {
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          setIsExportReportOpen(true);
          return;
        }
      }

      // Single-key navigation shortcuts (ignoring meta/ctrl modifiers)
      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        const key = e.key.toLowerCase();
        switch (key) {
          case 'g':
          case 'o':
            e.preventDefault();
            setCurrentTab('overview');
            break;
          case 'h':
            e.preventDefault();
            setCurrentTab('health_indicators');
            break;
          case 'r':
            e.preventDefault();
            setCurrentTab('receivables');
            break;
          case 'c':
            e.preventDefault();
            setCurrentTab('cashflow');
            break;
          case 's':
          case 'k':
            e.preventDefault();
            setCurrentTab('risks');
            break;
          case 'w':
          case 'm':
            e.preventDefault();
            setCurrentTab('simulator');
            break;
          case 'a':
            e.preventDefault();
            setCurrentTab('agent_studio');
            break;
          case 'd':
            e.preventDefault();
            setCurrentTab('demo_walkthrough');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isShortcutsOpen, isExportReportOpen, selectedIndicator, selectedAction, isPitchDeckOpen, isCreateTenantOpen, isManageTenantOpen]);

  // Sync state dynamically when currentTenant changes (switching workspaces)
  useEffect(() => {
    if (currentTenant) {
      setSummary(currentTenant.summary);
      setIndicators(currentTenant.healthIndicators);
      setInvoices(currentTenant.invoices);
      setRiskSignals(currentTenant.riskSignals);
      setGovernedActions(currentTenant.governedActions);
      setCashForecast(GENERATE_TENANT_CASH_FORECAST(currentTenant.summary));
    }
  }, [currentTenant.id, currentTenant.summary.healthScore, currentTenant.summary.cashBalance]);

  // Fetch live state from backend API if running (only applies to primary Nova backend ledger)
  const refreshData = async () => {
    if (currentTenantId !== 'tenant_nova') {
      setIsRefreshing(true);
      setSummary(currentTenant.summary);
      setIndicators(currentTenant.healthIndicators);
      setInvoices(currentTenant.invoices);
      setRiskSignals(currentTenant.riskSignals);
      setGovernedActions(currentTenant.governedActions);
      setCashForecast(GENERATE_TENANT_CASH_FORECAST(currentTenant.summary));
      setTimeout(() => setIsRefreshing(false), 250);
      return;
    }

    setIsRefreshing(true);
    try {
      const [sumRes, indRes, invRes, cashRes, riskRes, auditRes] = await Promise.all([
        fetch('/api/financial-summary'),
        fetch('/api/indicators'),
        fetch('/api/invoices'),
        fetch('/api/cashflow-forecast'),
        fetch('/api/risk-matrix'),
        fetch('/api/agent/audit-log')
      ]);

      const safeJson = async (res: Response) => {
        const ct = res.headers.get('content-type');
        if (res.ok && ct && ct.includes('application/json')) {
          try {
            return await res.json();
          } catch {
            return null;
          }
        }
        return null;
      };

      const [sumData, indData, invData, cashData, riskData, auditData] = await Promise.all([
        sumRes.ok ? safeJson(sumRes) : null,
        indRes.ok ? safeJson(indRes) : null,
        invRes.ok ? safeJson(invRes) : null,
        cashRes.ok ? safeJson(cashRes) : null,
        riskRes.ok ? safeJson(riskRes) : null,
        auditRes.ok ? safeJson(auditRes) : null
      ]);

      if (sumData?.summary) {
        setSummary(sumData.summary);
        if (currentUser) updateUserSummary(sumData.summary);
      }
      if (indData?.indicators) setIndicators(indData.indicators);
      if (invData?.invoices) setInvoices(invData.invoices);
      if (cashData?.points) setCashForecast(cashData.points);
      if (riskData?.signals) setRiskSignals(riskData.signals);
      if (auditData?.actions) setGovernedActions(auditData.actions);
    } catch (err) {
      console.warn("Backend sync note (using Firestore/in-memory deterministic fallback):", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (currentTenantId === 'tenant_nova') {
      refreshData();
    }
  }, [currentTenantId]);

  const showNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Agent query redirect helper
  const handleAskAgent = (query: string) => {
    setCurrentTab('agent_studio');
  };

  // Authorize Governed Decision
  const handleAuthorizeAction = async (actionId: string, decision: 'approved' | 'rejected', notes?: string) => {
    try {
      const res = await fetch('/api/agent/action-execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionId, decision, notes })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.updatedSummary) {
          setSummary(data.updatedSummary);
          if (currentUser) updateUserSummary(data.updatedSummary);
        }
      }
    } catch (e) {
      console.warn("Action execution fallback:", e);
    }

    // Persist in tenant context and Firestore
    await executeTenantAction(actionId, decision, notes);

    if (currentUser) {
      await updateActionStatus(actionId, decision, notes);
    }

    if (decision === 'approved') {
      showNotification(`Governed Decision Authorized for ${currentTenant.name}!`, "success");
    } else {
      showNotification("Action dismissed.", "info");
    }
  };

  // Direct Invoice Action
  const handleExecuteInvoiceAction = (invoice: InvoiceItem, actionType: string) => {
    if (actionType === 'trede_discount') {
      const tredeAction: GovernedAction = {
        id: `act-${Date.now()}`,
        title: `TReDS Invoice Discounting for ${invoice.customerName}`,
        description: `Submit ${invoice.formattedAmount} invoice (${invoice.invoiceNumber}) to TReDS auction exchange for 8.2% p.a. cash acceleration.`,
        category: 'Liquidity',
        estimatedCashImpact: Math.round(invoice.amount * 0.975),
        formattedCashImpact: `+₹${((invoice.amount * 0.975) / 100000).toFixed(2)}L Liquid Cash`,
        urgency: 'Immediate',
        status: 'pending_approval',
        riskReduction: `Eliminates default risk and accelerates collection by ${invoice.overdueDays} days.`,
        timestamp: 'Just now'
      };
      setSelectedAction(tredeAction);
    } else if (actionType === 'draft_notice') {
      const noticeAction: GovernedAction = {
        id: `act-${Date.now()}`,
        title: `Statutory MSME Demand Notice: ${invoice.customerName}`,
        description: `Dispatch formal notice claiming ${invoice.formattedAmount} overdue for ${invoice.overdueDays} days with 1.5% penal clause under MSMED Act.`,
        category: 'Receivables',
        estimatedCashImpact: invoice.amount,
        formattedCashImpact: `+${invoice.formattedAmount} Recoverable`,
        urgency: 'Immediate',
        status: 'pending_approval',
        riskReduction: 'Formal legal escalation for aged unpaid invoice.',
        timestamp: 'Just now'
      };
      setSelectedAction(noticeAction);
    } else if (actionType === 'offer_discount') {
      const rebateAction: GovernedAction = {
        id: `act-${Date.now()}`,
        title: `Early Payment Incentive to ${invoice.customerName}`,
        description: `Transmit dynamic 1.25% prompt settlement link for ${invoice.formattedAmount} payable within 72 hours.`,
        category: 'Working Capital',
        estimatedCashImpact: Math.round(invoice.amount * 0.9875),
        formattedCashImpact: `+₹${((invoice.amount * 0.9875) / 100000).toFixed(2)}L within 72h`,
        urgency: 'Within 48h',
        status: 'pending_approval',
        riskReduction: 'Accelerates receivables velocity and reduces DSO.',
        timestamp: 'Just now'
      };
      setSelectedAction(rebateAction);
    }
  };

  const indicatorCounts = {
    total: indicators.length,
    green: indicators.filter(i => i.status === 'green').length,
    orange: indicators.filter(i => i.status === 'orange').length,
    red: indicators.filter(i => i.status === 'red').length
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-blue-100 selection:text-blue-900">
      
      {/* Top Banner & Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        summary={summary}
        indicatorCounts={indicatorCounts}
        onRefreshData={refreshData}
        isRefreshing={isRefreshing}
        onOpenAgentModal={() => setCurrentTab('agent_studio')}
        onOpenPitchDeck={() => setCurrentTab('demo_walkthrough')}
        onOpenCreateTenant={() => setIsCreateTenantOpen(true)}
        onOpenManageTenant={() => setIsManageTenantOpen(true)}
        onOpenShortcutsModal={() => setIsShortcutsOpen(true)}
        onOpenProductTour={startTour}
      />

      {/* Notification Toast */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{notification.message}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentTab === 'overview' && (
          <ExecutiveOverview
            summary={summary}
            indicators={indicators}
            governedActions={governedActions}
            invoices={invoices}
            onNavigateTab={setCurrentTab}
            onAskAgent={handleAskAgent}
            onSelectIndicator={setSelectedIndicator}
            onOpenActionModal={setSelectedAction}
            onOpenPitchDeck={() => setCurrentTab('demo_walkthrough')}
            onOpenExportModal={() => setIsExportReportOpen(true)}
          />
        )}

        {currentTab === 'health_indicators' && (
          <FinancialHealthView
            indicators={indicators}
            onSelectIndicator={setSelectedIndicator}
            onAskAgent={handleAskAgent}
          />
        )}

        {currentTab === 'receivables' && (
          <InvoicesReceivablesView
            invoices={invoices}
            onAskAgent={handleAskAgent}
            onExecuteInvoiceAction={handleExecuteInvoiceAction}
          />
        )}

        {currentTab === 'cashflow' && (
          <CashFlowForecastView
            forecastPoints={cashForecast}
            onAskAgent={handleAskAgent}
          />
        )}

        {currentTab === 'risks' && (
          <RiskSignalsView
            riskSignals={riskSignals}
            onAskAgent={handleAskAgent}
            onMitigateRisk={(risk) => {
              const act: GovernedAction = {
                id: `act-${Date.now()}`,
                title: `Mitigate: ${risk.title}`,
                description: risk.mitigationStrategy,
                category: 'Liquidity',
                estimatedCashImpact: risk.exposureAmount,
                formattedCashImpact: `+${risk.formattedExposure} Protected`,
                urgency: risk.status === 'red' ? 'Immediate' : 'Within 48h',
                status: 'pending_approval',
                riskReduction: `Addresses ${risk.financialImpact}`,
                timestamp: 'Just now'
              };
              setSelectedAction(act);
            }}
          />
        )}

        {currentTab === 'simulator' && (
          <WhatIfSimulatorView
            onAskAgent={handleAskAgent}
            onApplyPrescription={(prescription) => {
              const act: GovernedAction = {
                id: `act-${Date.now()}`,
                title: 'What-If Simulation Counter-Measure',
                description: prescription,
                category: 'Working Capital',
                estimatedCashImpact: 950000,
                formattedCashImpact: '+₹9.50L Buffer',
                urgency: 'Immediate',
                status: 'pending_approval',
                riskReduction: 'Preserves liquidity against simulated stress scenario.',
                timestamp: 'Just now'
              };
              setSelectedAction(act);
            }}
          />
        )}

        {currentTab === 'agent_studio' && (
          <AgentStudioView
            summary={summary}
            governedActions={governedActions}
            onAuthorizeAction={handleAuthorizeAction}
            onNavigateTab={setCurrentTab}
          />
        )}

        {currentTab === 'demo_walkthrough' && (
          <DemoWalkthroughPage
            onNavigateTab={setCurrentTab}
          />
        )}
      </main>

      {/* Indicator Detail Modal */}
      <IndicatorDetailModal
        indicator={selectedIndicator}
        onClose={() => setSelectedIndicator(null)}
        onAskAgent={handleAskAgent}
      />

      {/* Action Approval Modal */}
      <ActionApprovalModal
        action={selectedAction}
        onClose={() => setSelectedAction(null)}
        onAuthorize={handleAuthorizeAction}
      />

      {/* Demo Slide Decks & Pitch Script Modal (available if triggered) */}
      <DemoSlideDecksModal
        isOpen={isPitchDeckOpen}
        onClose={() => setIsPitchDeckOpen(false)}
        onNavigateTab={setCurrentTab}
      />

      {/* Multi-Tenant: Create / Onboard Company Modal */}
      <CreateTenantModal
        isOpen={isCreateTenantOpen}
        onClose={() => setIsCreateTenantOpen(false)}
        onSuccessNotification={(msg) => showNotification(msg, 'success')}
      />

      {/* Multi-Tenant: Organization & Team Role Management Modal */}
      <TenantManagementModal
        isOpen={isManageTenantOpen}
        onClose={() => setIsManageTenantOpen(false)}
        onSuccessNotification={(msg) => showNotification(msg, 'success')}
      />

      {/* Global Keyboard Shortcuts Help Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
        onNavigateTab={(tabId) => {
          setCurrentTab(tabId);
          setIsShortcutsOpen(false);
        }}
        onOpenExportModal={() => {
          setIsShortcutsOpen(false);
          setIsExportReportOpen(true);
        }}
      />

      {/* Global Quarterly Reports & Financial Audit Export Modal */}
      <ExportReportModal
        isOpen={isExportReportOpen}
        onClose={() => setIsExportReportOpen(false)}
        summary={summary}
        indicators={indicators}
        invoices={invoices}
        governedActions={governedActions}
        tenant={currentTenant}
      />

      {/* Interactive First-Time Onboarding & Product Tour Modal */}
      <ProductTourModal
        isOpen={isTourOpen}
        onClose={completeTour}
        onComplete={completeTour}
        currentTab={currentTab}
        onNavigateTab={(tabId) => setCurrentTab(tabId)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FinSightLogo size="xs" />
            <span>
              <strong className="text-slate-900 font-bold">FinSight AI</strong> • <span className="font-semibold text-slate-700">See the risk. Simulate the future. Make the decision.</span> • Financial Decision Intelligence for MSMEs
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Active Tenant: <strong className="text-slate-800">{currentTenant.name}</strong> ({currentTenant.id}) • Multi-Tenant Isolated Ledger
          </span>
        </div>
      </footer>
    </div>
  );
}

