/**
 * FinSight AI - Financial Decision Intelligence for MSMEs
 * Full-stack React Application Entry
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
import { LoginPage } from './components/LoginPage';
import { FAQView } from './components/FAQView';
import { useAuth } from './contexts/AuthContext';
import { useTenant } from './contexts/TenantContext';

import { GENERATE_TENANT_CASH_FORECAST } from './data/mockFinancialData';

import {
  CompanyFinancialSummary,
  FinancialHealthIndicator,
  InvoiceItem,
  CashForecastPoint,
  RiskSignal,
  GovernedAction,
  Tenant
} from './types';

interface TenantLedgerState {
  tenantId: string;
  summary: CompanyFinancialSummary;
  indicators: FinancialHealthIndicator[];
  invoices: InvoiceItem[];
  riskSignals: RiskSignal[];
  governedActions: GovernedAction[];
  cashForecast: CashForecastPoint[];
  lastSyncedAt: number;
}

const collectForeignIds = <T extends { id: string }>(
  allTenants: Tenant[],
  targetTenantId: string,
  ownedIds: Set<string>,
  getter: (tenant: Tenant) => T[]
): Set<string> => {
  const foreignIds = new Set<string>();
  for (const tenant of allTenants) {
    if (tenant.id === targetTenantId) continue;
    for (const item of getter(tenant)) {
      if (item?.id && !ownedIds.has(item.id)) {
        foreignIds.add(item.id);
      }
    }
  }
  return foreignIds;
};

const filterSummaryForTenant = (
  candidate: CompanyFinancialSummary | null | undefined,
  targetTenant: Tenant,
  responseTenantId?: string
): CompanyFinancialSummary => {
  const baseline: CompanyFinancialSummary = {
    ...targetTenant.summary,
    tenantId: targetTenant.id
  };

  if (!candidate) return baseline;
  if (responseTenantId && responseTenantId !== targetTenant.id) return baseline;
  if (candidate.tenantId && candidate.tenantId !== targetTenant.id) return baseline;
  if (
    candidate.companyName !== targetTenant.summary.companyName ||
    candidate.cin !== targetTenant.summary.cin
  ) {
    return baseline;
  }

  return {
    ...candidate,
    tenantId: targetTenant.id
  };
};

const filterIndicatorsForTenant = (
  candidates: FinancialHealthIndicator[] | null | undefined,
  targetTenant: Tenant,
  allTenants: Tenant[],
  responseTenantId?: string
): FinancialHealthIndicator[] => {
  const baseline = targetTenant.healthIndicators.map(item => ({
    ...item,
    tenantId: targetTenant.id
  }));

  if (responseTenantId && responseTenantId !== targetTenant.id) return baseline;
  if (!Array.isArray(candidates)) return baseline;

  const ownedIds = new Set(targetTenant.healthIndicators.map(item => item.id));
  const foreignIds = collectForeignIds(allTenants, targetTenant.id, ownedIds, t => t.healthIndicators);

  const filtered = candidates
    .filter(item => {
      if (!item || typeof item.id !== 'string') return false;
      if (item.tenantId && item.tenantId !== targetTenant.id) return false;
      if (foreignIds.has(item.id)) return false;
      return (
        ownedIds.has(item.id) ||
        item.id.startsWith(`${targetTenant.id}-`) ||
        item.tenantId === targetTenant.id
      );
    })
    .map(item => ({ ...item, tenantId: targetTenant.id }));

  return filtered.length > 0 ? filtered : baseline;
};

const filterInvoicesForTenant = (
  candidates: InvoiceItem[] | null | undefined,
  targetTenant: Tenant,
  allTenants: Tenant[],
  responseTenantId?: string
): InvoiceItem[] => {
  const baseline = targetTenant.invoices.map(item => ({
    ...item,
    tenantId: targetTenant.id
  }));

  if (responseTenantId && responseTenantId !== targetTenant.id) return baseline;
  if (!Array.isArray(candidates)) return baseline;

  const ownedIds = new Set(targetTenant.invoices.map(item => item.id));
  const foreignIds = collectForeignIds(allTenants, targetTenant.id, ownedIds, t => t.invoices);

  const filtered = candidates
    .filter(item => {
      if (!item || typeof item.id !== 'string') return false;
      if (item.tenantId && item.tenantId !== targetTenant.id) return false;
      if (foreignIds.has(item.id)) return false;
      return (
        ownedIds.has(item.id) ||
        item.id.startsWith(`${targetTenant.id}-`) ||
        item.tenantId === targetTenant.id
      );
    })
    .map(item => ({ ...item, tenantId: targetTenant.id }));

  return filtered.length > 0 || candidates.length === 0 ? filtered : baseline;
};

const filterRiskSignalsForTenant = (
  candidates: RiskSignal[] | null | undefined,
  targetTenant: Tenant,
  allTenants: Tenant[],
  responseTenantId?: string
): RiskSignal[] => {
  const baseline = targetTenant.riskSignals.map(item => ({
    ...item,
    tenantId: targetTenant.id
  }));

  if (responseTenantId && responseTenantId !== targetTenant.id) return baseline;
  if (!Array.isArray(candidates)) return baseline;

  const ownedIds = new Set(targetTenant.riskSignals.map(item => item.id));
  const foreignIds = collectForeignIds(allTenants, targetTenant.id, ownedIds, t => t.riskSignals);

  const filtered = candidates
    .filter(item => {
      if (!item || typeof item.id !== 'string') return false;
      if (item.tenantId && item.tenantId !== targetTenant.id) return false;
      if (foreignIds.has(item.id)) return false;
      return (
        ownedIds.has(item.id) ||
        item.id.startsWith(`${targetTenant.id}-`) ||
        item.tenantId === targetTenant.id
      );
    })
    .map(item => ({ ...item, tenantId: targetTenant.id }));

  return filtered.length > 0 || candidates.length === 0 ? filtered : baseline;
};

const filterActionsForTenant = (
  candidates: GovernedAction[] | null | undefined,
  targetTenant: Tenant,
  allTenants: Tenant[],
  responseTenantId?: string
): GovernedAction[] => {
  const baseline = targetTenant.governedActions.map(item => ({
    ...item,
    tenantId: targetTenant.id
  }));

  if (responseTenantId && responseTenantId !== targetTenant.id) return baseline;
  if (!Array.isArray(candidates)) return baseline;

  const ownedIds = new Set(targetTenant.governedActions.map(item => item.id));
  const foreignIds = collectForeignIds(allTenants, targetTenant.id, ownedIds, t => t.governedActions);

  const filtered = candidates
    .filter(item => {
      if (!item || typeof item.id !== 'string') return false;
      if (item.tenantId && item.tenantId !== targetTenant.id) return false;
      if (foreignIds.has(item.id)) return false;
      return (
        ownedIds.has(item.id) ||
        item.id.startsWith(`${targetTenant.id}-`) ||
        item.tenantId === targetTenant.id
      );
    })
    .map(item => ({ ...item, tenantId: targetTenant.id }));

  return filtered.length > 0 || candidates.length === 0 ? filtered : baseline;
};

const buildTenantLedgerSnapshot = (
  targetTenant: Tenant,
  allTenants: Tenant[]
): TenantLedgerState => {
  const summary = filterSummaryForTenant(targetTenant.summary, targetTenant, targetTenant.id);
  return {
    tenantId: targetTenant.id,
    summary,
    indicators: filterIndicatorsForTenant(targetTenant.healthIndicators, targetTenant, allTenants, targetTenant.id),
    invoices: filterInvoicesForTenant(targetTenant.invoices, targetTenant, allTenants, targetTenant.id),
    riskSignals: filterRiskSignalsForTenant(targetTenant.riskSignals, targetTenant, allTenants, targetTenant.id),
    governedActions: filterActionsForTenant(targetTenant.governedActions, targetTenant, allTenants, targetTenant.id),
    cashForecast: GENERATE_TENANT_CASH_FORECAST(summary),
    lastSyncedAt: Date.now()
  };
};

const enforceTenantLedger = (
  ledger: TenantLedgerState | undefined,
  targetTenant: Tenant,
  allTenants: Tenant[]
): TenantLedgerState => {
  if (!ledger || ledger.tenantId !== targetTenant.id) {
    return buildTenantLedgerSnapshot(targetTenant, allTenants);
  }

  const summary = filterSummaryForTenant(ledger.summary, targetTenant, ledger.tenantId);
  return {
    tenantId: targetTenant.id,
    summary,
    indicators: filterIndicatorsForTenant(ledger.indicators, targetTenant, allTenants, ledger.tenantId),
    invoices: filterInvoicesForTenant(ledger.invoices, targetTenant, allTenants, ledger.tenantId),
    riskSignals: filterRiskSignalsForTenant(ledger.riskSignals, targetTenant, allTenants, ledger.tenantId),
    governedActions: filterActionsForTenant(ledger.governedActions, targetTenant, allTenants, ledger.tenantId),
    cashForecast:
      Array.isArray(ledger.cashForecast) && ledger.cashForecast.length > 0
        ? ledger.cashForecast
        : GENERATE_TENANT_CASH_FORECAST(summary),
    lastSyncedAt: ledger.lastSyncedAt
  };
};

export default function App() {
  const {
    currentUser,
    loading: authLoading,
    updateUserSummary,
    updateActionStatus,
    isTourOpen,
    startTour,
    completeTour
  } = useAuth();

  const {
    tenants,
    currentTenant,
    currentTenantId,
    executeTenantAction
  } = useTenant();

  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [tenantLedgers, setTenantLedgers] = useState<Record<string, TenantLedgerState>>(() => ({
    [currentTenant.id]: buildTenantLedgerSnapshot(currentTenant, tenants)
  }));

  const activeTenantIdRef = useRef<string>(currentTenantId);
  activeTenantIdRef.current = currentTenantId;
  const previousTenantIdRef = useRef<string>(currentTenant.id);
  const fetchSeqRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeLedger = useMemo(
    () => enforceTenantLedger(tenantLedgers[currentTenant.id], currentTenant, tenants),
    [tenantLedgers, currentTenant, tenants]
  );

  const effectiveSummary = activeLedger.summary;
  const effectiveIndicators = activeLedger.indicators;
  const effectiveInvoices = activeLedger.invoices;
  const effectiveRiskSignals = activeLedger.riskSignals;
  const effectiveGovernedActions = activeLedger.governedActions;
  const effectiveCashForecast = activeLedger.cashForecast;

  const [selectedIndicator, setSelectedIndicator] = useState<FinancialHealthIndicator | null>(null);
  const [selectedAction, setSelectedAction] = useState<GovernedAction | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isPitchDeckOpen, setIsPitchDeckOpen] = useState<boolean>(false);
  const [isCreateTenantOpen, setIsCreateTenantOpen] = useState<boolean>(false);
  const [isManageTenantOpen, setIsManageTenantOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isExportReportOpen, setIsExportReportOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [pendingAgentQuery, setPendingAgentQuery] = useState<string | null>(null);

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
          case 'f':
            e.preventDefault();
            setCurrentTab('faq');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isShortcutsOpen, isExportReportOpen, selectedIndicator, selectedAction, isPitchDeckOpen, isCreateTenantOpen, isManageTenantOpen]);

  // Isolate tenant ledger & cancel stale modals/requests whenever currentTenant changes
  useEffect(() => {
    const isSwitchingTenant = previousTenantIdRef.current !== currentTenant.id;
    previousTenantIdRef.current = currentTenant.id;

    if (isSwitchingTenant) {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      fetchSeqRef.current += 1;
      setSelectedIndicator(null);
      setSelectedAction(null);
      setIsRefreshing(false);
    }

    const snapshot = buildTenantLedgerSnapshot(currentTenant, tenants);
    setTenantLedgers(prev => ({
      ...prev,
      [currentTenant.id]: snapshot
    }));
  }, [
    currentTenant.id,
    currentTenant.summary,
    currentTenant.healthIndicators,
    currentTenant.invoices,
    currentTenant.riskSignals,
    currentTenant.governedActions,
    tenants
  ]);

  // Fetch live state from backend API with AbortController, monotonic sequence token, and strict tenant-bound filtering
  const refreshData = useCallback(async (explicitTenantId?: string | unknown) => {
    const requestedTenantId =
      typeof explicitTenantId === 'string' && explicitTenantId.length > 0
        ? explicitTenantId
        : activeTenantIdRef.current;

    const targetTenant = tenants.find(t => t.id === requestedTenantId);
    if (!targetTenant) return;

    // Abort any earlier in-flight refresh before starting a new cycle
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const requestSeq = ++fetchSeqRef.current;

    if (requestedTenantId !== 'tenant_nova') {
      setIsRefreshing(true);
      const isolatedSnapshot = buildTenantLedgerSnapshot(targetTenant, tenants);
      setTenantLedgers(prev => ({
        ...prev,
        [requestedTenantId]: isolatedSnapshot
      }));
      setTimeout(() => {
        if (fetchSeqRef.current === requestSeq && activeTenantIdRef.current === requestedTenantId) {
          setIsRefreshing(false);
        }
      }, 200);
      return;
    }

    const isStaleRequest = () =>
      controller.signal.aborted ||
      activeTenantIdRef.current !== requestedTenantId ||
      fetchSeqRef.current !== requestSeq;

    setIsRefreshing(true);
    try {
      const tenantQuery = `?tenantId=${encodeURIComponent(requestedTenantId)}`;
      const fetchOpts: RequestInit = { signal: controller.signal };
      const [sumRes, indRes, invRes, cashRes, riskRes, auditRes] = await Promise.all([
        fetch(`/api/financial-summary${tenantQuery}`, fetchOpts),
        fetch(`/api/indicators${tenantQuery}`, fetchOpts),
        fetch(`/api/invoices${tenantQuery}`, fetchOpts),
        fetch(`/api/cashflow-forecast${tenantQuery}`, fetchOpts),
        fetch(`/api/risk-matrix${tenantQuery}`, fetchOpts),
        fetch(`/api/agent/audit-log${tenantQuery}`, fetchOpts)
      ]);

      if (isStaleRequest()) return;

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

      if (isStaleRequest()) return;

      const filteredSummary = filterSummaryForTenant(
        sumData?.summary,
        targetTenant,
        sumData?.tenantId
      );
      const filteredIndicators = filterIndicatorsForTenant(
        indData?.indicators,
        targetTenant,
        tenants,
        indData?.tenantId
      );
      const filteredInvoices = filterInvoicesForTenant(
        invData?.invoices,
        targetTenant,
        tenants,
        invData?.tenantId
      );
      const filteredSignals = filterRiskSignalsForTenant(
        riskData?.signals,
        targetTenant,
        tenants,
        riskData?.tenantId
      );
      const filteredActions = filterActionsForTenant(
        auditData?.actions,
        targetTenant,
        tenants,
        auditData?.tenantId
      );
      const filteredCashForecast =
        cashData &&
        (!cashData.tenantId || cashData.tenantId === requestedTenantId) &&
        Array.isArray(cashData.points) &&
        cashData.points.length > 0
          ? (cashData.points as CashForecastPoint[])
          : GENERATE_TENANT_CASH_FORECAST(filteredSummary);

      const nextLedger: TenantLedgerState = {
        tenantId: requestedTenantId,
        summary: filteredSummary,
        indicators: filteredIndicators,
        invoices: filteredInvoices,
        riskSignals: filteredSignals,
        governedActions: filteredActions,
        cashForecast: filteredCashForecast,
        lastSyncedAt: Date.now()
      };

      setTenantLedgers(prev => ({
        ...prev,
        [requestedTenantId]: nextLedger
      }));

      if (
        currentUser &&
        requestedTenantId === 'tenant_nova' &&
        filteredSummary.companyName === targetTenant.summary.companyName &&
        !isStaleRequest()
      ) {
        updateUserSummary(filteredSummary);
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      console.warn("Backend sync note (using Firestore/in-memory deterministic fallback):", err);
    } finally {
      if (fetchSeqRef.current === requestSeq) {
        setIsRefreshing(false);
      }
    }
  }, [tenants, currentUser, updateUserSummary]);

  useEffect(() => {
    if (currentTenantId === 'tenant_nova') {
      void refreshData('tenant_nova');
    }
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [currentTenantId, refreshData]);

  const showNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Agent query redirect helper
  const handleAskAgent = (query: string) => {
    const clean = query.trim();
    if (clean) {
      setPendingAgentQuery(clean);
    }
    setCurrentTab('agent_studio');
  };

  // Authorize Governed Decision
  const handleAuthorizeAction = async (actionId: string, decision: 'approved' | 'rejected', notes?: string) => {
    const requestedTenantId = currentTenantId;
    const targetTenant = tenants.find(t => t.id === requestedTenantId);
    const seqAtStart = fetchSeqRef.current;

    if (requestedTenantId === 'tenant_nova' && targetTenant) {
      const actionAbort = new AbortController();
      try {
        const res = await fetch(`/api/agent/action-execute?tenantId=${encodeURIComponent(requestedTenantId)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tenantId: requestedTenantId, actionId, decision, notes }),
          signal: actionAbort.signal
        });

        if (
          res.ok &&
          activeTenantIdRef.current === requestedTenantId &&
          fetchSeqRef.current === seqAtStart
        ) {
          const data = await res.json();
          if (data.updatedSummary && (!data.tenantId || data.tenantId === requestedTenantId)) {
            const safeSummary = filterSummaryForTenant(
              data.updatedSummary,
              targetTenant,
              data.tenantId
            );
            setTenantLedgers(prev => {
              const existing = enforceTenantLedger(prev[requestedTenantId], targetTenant, tenants);
              return {
                ...prev,
                [requestedTenantId]: {
                  ...existing,
                  summary: safeSummary,
                  lastSyncedAt: Date.now()
                }
              };
            });
            if (currentUser && safeSummary.companyName === targetTenant.summary.companyName) {
              updateUserSummary(safeSummary);
            }
          }
        }
      } catch (e) {
        if ((e as Error)?.name !== 'AbortError') {
          console.warn("Action execution fallback:", e);
        }
      }
    }

    // Persist in tenant context and Firestore only if still on the same tenant context
    if (activeTenantIdRef.current === requestedTenantId) {
      await executeTenantAction(actionId, decision, notes);

      if (currentUser) {
        await updateActionStatus(actionId, decision, notes);
      }

      if (decision === 'approved') {
        showNotification(`Governed Decision Authorized for ${targetTenant?.name || currentTenant.name}!`, "success");
      } else {
        showNotification("Action dismissed.", "info");
      }
    }
  };

  // Direct Invoice Action
  const handleExecuteInvoiceAction = (invoice: InvoiceItem, actionType: string) => {
    if (invoice.tenantId && invoice.tenantId !== currentTenant.id) return;

    if (actionType === 'trede_discount') {
      const tredeAction: GovernedAction = {
        id: `act-${Date.now()}`,
        tenantId: currentTenant.id,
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
        tenantId: currentTenant.id,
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
        tenantId: currentTenant.id,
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
    total: effectiveIndicators.length,
    green: effectiveIndicators.filter(i => i.status === 'green').length,
    orange: effectiveIndicators.filter(i => i.status === 'orange').length,
    red: effectiveIndicators.filter(i => i.status === 'red').length
  };

  const scopedSelectedIndicator =
    selectedIndicator && (!selectedIndicator.tenantId || selectedIndicator.tenantId === currentTenant.id)
      ? selectedIndicator
      : null;

  const scopedSelectedAction =
    selectedAction && (!selectedAction.tenantId || selectedAction.tenantId === currentTenant.id)
      ? selectedAction
      : null;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-600">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        <p className="text-sm font-medium text-slate-600">Verifying session and RBAC permissions...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-blue-100 selection:text-blue-900">
      
      {/* Top Banner & Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        summary={effectiveSummary}
        indicatorCounts={indicatorCounts}
        onRefreshData={() => refreshData()}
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
            summary={effectiveSummary}
            indicators={effectiveIndicators}
            governedActions={effectiveGovernedActions}
            invoices={effectiveInvoices}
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
            indicators={effectiveIndicators}
            onSelectIndicator={setSelectedIndicator}
            onAskAgent={handleAskAgent}
          />
        )}

        {currentTab === 'receivables' && (
          <InvoicesReceivablesView
            invoices={effectiveInvoices}
            onAskAgent={handleAskAgent}
            onExecuteInvoiceAction={handleExecuteInvoiceAction}
          />
        )}

        {currentTab === 'cashflow' && (
          <CashFlowForecastView
            forecastPoints={effectiveCashForecast}
            onAskAgent={handleAskAgent}
          />
        )}

        {currentTab === 'risks' && (
          <RiskSignalsView
            riskSignals={effectiveRiskSignals}
            onAskAgent={handleAskAgent}
            onMitigateRisk={(risk) => {
              if (risk.tenantId && risk.tenantId !== currentTenant.id) return;
              const act: GovernedAction = {
                id: `act-${Date.now()}`,
                tenantId: currentTenant.id,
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
                tenantId: currentTenant.id,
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
            summary={effectiveSummary}
            governedActions={effectiveGovernedActions}
            onAuthorizeAction={handleAuthorizeAction}
            onNavigateTab={setCurrentTab}
            initialQuery={pendingAgentQuery}
            onConsumeInitialQuery={() => setPendingAgentQuery(null)}
          />
        )}

        {currentTab === 'demo_walkthrough' && (
          <DemoWalkthroughPage
            onNavigateTab={setCurrentTab}
          />
        )}

        {currentTab === 'faq' && (
          <FAQView
            onNavigateTab={setCurrentTab}
            onStartTour={startTour}
            onOpenShortcutsModal={() => setIsShortcutsOpen(true)}
          />
        )}
      </main>

      {/* Indicator Detail Modal */}
      <IndicatorDetailModal
        indicator={scopedSelectedIndicator}
        onClose={() => setSelectedIndicator(null)}
        onAskAgent={handleAskAgent}
      />

      {/* Action Approval Modal */}
      <ActionApprovalModal
        action={scopedSelectedAction}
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
        summary={effectiveSummary}
        indicators={effectiveIndicators}
        invoices={effectiveInvoices}
        governedActions={effectiveGovernedActions}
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
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <button
              type="button"
              onClick={() => {
                setCurrentTab('faq');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
            >
              FAQ & Help
            </button>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono text-[11px] text-slate-500">
              Active Tenant: <strong className="text-slate-800">{currentTenant.name}</strong> ({currentTenant.id}) · Multi-Tenant Isolated Ledger
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

