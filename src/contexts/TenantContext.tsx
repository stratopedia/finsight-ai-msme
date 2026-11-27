import React, { createContext, useContext, useState, useEffect } from 'react';
import { Tenant, TenantMember, CompanyFinancialSummary, GovernedAction, InvoiceItem, FinancialHealthIndicator, RiskSignal, AuditActivityItem } from '../types';
import { INITIAL_TENANTS, TENANT_NOVA } from '../data/mockTenants';
import { useAuth } from './AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, collection, onSnapshot } from 'firebase/firestore';
import { AppRole } from '../lib/rbac';

interface CreateTenantInput {
  name: string;
  cin: string;
  industry: string;
  tier: 'Growth MSME' | 'Mid-Market Enterprise' | 'Emerging Enterprise';
  currency: 'INR' | 'USD';
  initialCash: number;
  monthlyBurn: number;
  totalReceivables: number;
}

interface TenantContextType {
  tenants: Tenant[];
  currentTenant: Tenant;
  currentTenantId: string;
  switchTenant: (tenantId: string) => Promise<void>;
  createTenant: (input: CreateTenantInput) => Promise<Tenant>;
  updateCurrentTenant: (updates: Partial<Tenant>) => Promise<void>;
  updateTenantSummary: (summary: CompanyFinancialSummary) => Promise<void>;
  updateTenantActions: (actions: GovernedAction[]) => Promise<void>;
  executeTenantAction: (actionId: string, decision: 'approved' | 'rejected', notes?: string) => Promise<void>;
  recordActivityLog: (activity: Omit<AuditActivityItem, 'id' | 'timestamp'>) => void;
  inviteTenantMember: (email: string, displayName: string, role: AppRole) => Promise<void>;
  updateMemberRole: (memberId: string, newRole: AppRole) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  isSyncingTenant: boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

const STORAGE_KEY = 'finsight_active_tenant_id';
const LOCAL_TENANTS_KEY = 'finsight_custom_tenants_v1';

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, currentRole, switchRole } = useAuth();

  // Load custom stored tenants if any
  const [tenants, setTenants] = useState<Tenant[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_TENANTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge with initial presets
          const presetIds = new Set(INITIAL_TENANTS.map(t => t.id));
          const customOnes = parsed.filter((t: Tenant) => !presetIds.has(t.id));
          return [...INITIAL_TENANTS, ...customOnes];
        }
      }
    } catch (e) {
      console.warn("Could not load stored tenants:", e);
    }
    return INITIAL_TENANTS;
  });

  const [currentTenantId, setCurrentTenantId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY) || 'tenant_nova';
  });

  const [isSyncingTenant, setIsSyncingTenant] = useState<boolean>(false);

  const currentTenant = tenants.find(t => t.id === currentTenantId) || tenants[0] || TENANT_NOVA;

  // Persist tenant ID change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currentTenantId);
  }, [currentTenantId]);

  // Sync tenant's userRole with AuthContext's currentRole if they differ
  useEffect(() => {
    if (currentTenant && currentTenant.userRole && currentTenant.userRole !== currentRole) {
      switchRole(currentTenant.userRole);
    }
  }, [currentTenantId]);

  // Switch active tenant
  const switchTenant = async (tenantId: string) => {
    const target = tenants.find(t => t.id === tenantId);
    if (!target) return;

    setCurrentTenantId(tenantId);
    localStorage.setItem(STORAGE_KEY, tenantId);

    // If tenant has assigned userRole, adopt it
    if (target.userRole) {
      await switchRole(target.userRole);
    }

    // If user is authenticated, save active tenant preference to Firestore
    if (currentUser) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, { activeTenantId: tenantId }, { merge: true });
      } catch (err) {
        console.warn("Error saving active tenant to Firestore:", err);
      }
    }
  };

  // Create new tenant
  const createTenant = async (input: CreateTenantInput): Promise<Tenant> => {
    const id = `tenant_${Date.now()}`;
    const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const formattedCash = input.currency === 'USD' 
      ? `$${(input.initialCash / 1000).toFixed(1)}k`
      : `₹${(input.initialCash / 100000).toFixed(1)}L`;

    const formattedRec = input.currency === 'USD'
      ? `$${(input.totalReceivables / 1000).toFixed(1)}k`
      : `₹${(input.totalReceivables / 100000).toFixed(1)}L`;

    const initialSummary: CompanyFinancialSummary = {
      companyName: input.name,
      cin: input.cin || `U${Math.floor(10000 + Math.random() * 90000)}MH2024PTC${Math.floor(100000 + Math.random() * 900000)}`,
      industry: input.industry,
      healthScore: 78,
      previousHealthScore: 75,
      cashBalance: input.initialCash,
      formattedCashBalance: formattedCash,
      projected30DayCash: Math.round(input.initialCash * 1.15),
      formatted30DayCash: input.currency === 'USD' 
        ? `$${((input.initialCash * 1.15) / 1000).toFixed(1)}k`
        : `₹${((input.initialCash * 1.15) / 100000).toFixed(1)}L`,
      riskLevel: 'LOW',
      totalReceivables: input.totalReceivables,
      formattedTotalReceivables: formattedRec,
      overdueReceivables: Math.round(input.totalReceivables * 0.18),
      formattedOverdueReceivables: input.currency === 'USD'
        ? `$${((input.totalReceivables * 0.18) / 1000).toFixed(1)}k`
        : `₹${((input.totalReceivables * 0.18) / 100000).toFixed(1)}L`,
      monthlyBurnRate: input.monthlyBurn,
      runwayDays: Math.round(input.initialCash / (input.monthlyBurn / 30)) || 60,
      dso: 52,
      dpo: 40,
      workingCapital: Math.round(input.initialCash + input.totalReceivables * 0.8),
      aiCfoSummary: `${input.name} has been successfully onboarded with ${formattedCash} initial cash reserves and ${input.industry} sector benchmarks. Receivables collection tracking is active.`,
      lastUpdated: 'Just onboarded'
    };

    const newTenant: Tenant = {
      id,
      name: input.name,
      slug,
      cin: initialSummary.cin,
      industry: input.industry,
      tier: input.tier,
      currency: input.currency,
      createdAt: new Date().toISOString().split('T')[0],
      logoColor: 'emerald',
      userRole: 'cfo',
      isCustom: true,
      members: [
        {
          id: `mem-${Date.now()}`,
          userId: currentUser?.uid || 'user-admin-root',
          email: currentUser?.email || 'admin@entity.sim',
          displayName: currentUser?.displayName || 'Primary Administrator',
          role: 'cfo',
          joinedAt: new Date().toISOString(),
          status: 'active'
        }
      ],
      summary: initialSummary,
      healthIndicators: TENANT_NOVA.healthIndicators.map(ind => ({
        ...ind,
        id: `${id}-${ind.id}`
      })),
      invoices: [
        {
          id: `${id}-inv-1`,
          invoiceNumber: `INV-${new Date().getFullYear()}-001`,
          customerName: `${input.name} Anchor Client A`,
          customerTier: 'Key Account',
          amount: Math.round(input.totalReceivables * 0.45),
          formattedAmount: input.currency === 'USD'
            ? `$${((input.totalReceivables * 0.45) / 1000).toFixed(1)}k`
            : `₹${((input.totalReceivables * 0.45) / 100000).toFixed(1)}L`,
          issueDate: new Date(Date.now() - 20 * 86400000).toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
          overdueDays: 0,
          agingBucket: 'Not Due',
          status: 'current',
          riskStatus: 'green',
          predictedPaymentDate: new Date(Date.now() + 8 * 86400000).toISOString().split('T')[0],
          probabilityOfDefault: 5,
          suggestedRemedy: 'Standard milestone payment tracking with verified purchase order.',
          actionAvailable: 'offer_discount'
        }
      ],
      riskSignals: [
        {
          id: `${id}-risk-1`,
          title: 'Initial Onboarding Baseline Monitoring',
          category: 'Liquidity',
          status: 'green',
          exposureAmount: Math.round(input.initialCash * 0.3),
          formattedExposure: formattedCash,
          severityScore: 25,
          detectionDate: new Date().toISOString().split('T')[0],
          triggerCondition: 'Entity ledger initialized.',
          financialImpact: 'Baseline operational liquidity buffer established.',
          mitigationStrategy: 'Monitor initial cash inflows through 30-day forecast.',
          automatedWorkflowAvailable: true
        }
      ],
      governedActions: [
        {
          id: `${id}-act-1`,
          title: `Setup Automated Working Capital Sweep for ${input.name}`,
          description: 'Configure daily overnight yield sweep for balances exceeding operational threshold.',
          category: 'Liquidity',
          estimatedCashImpact: Math.round(input.initialCash * 0.04),
          formattedCashImpact: `+${input.currency === 'USD' ? '$' : '₹'} Annual Yield`,
          urgency: 'This Week',
          status: 'pending_approval',
          riskReduction: 'Optimizes treasury yield on liquid reserves.',
          timestamp: 'Just now'
        }
      ]
    };

    const updated = [...tenants, newTenant];
    setTenants(updated);
    setCurrentTenantId(id);

    // Save custom tenants in localStorage
    try {
      const customOnly = updated.filter(t => t.isCustom);
      localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(customOnly));
    } catch (e) {
      console.warn("Storage error:", e);
    }

    // Save to Firestore if authenticated
    if (currentUser) {
      try {
        const tenantDocRef = doc(db, 'tenants', id);
        await setDoc(tenantDocRef, {
          id: newTenant.id,
          name: newTenant.name,
          cin: newTenant.cin,
          industry: newTenant.industry,
          tier: newTenant.tier,
          currency: newTenant.currency,
          ownerUid: currentUser.uid,
          createdAt: newTenant.createdAt
        });

        const memberDocRef = doc(db, 'tenants', id, 'members', currentUser.uid);
        await setDoc(memberDocRef, {
          userId: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName,
          role: 'cfo',
          joinedAt: new Date().toISOString(),
          status: 'active'
        });

        const sumDocRef = doc(db, 'tenants', id, 'financial_summaries', 'primary_summary');
        await setDoc(sumDocRef, initialSummary);
      } catch (err) {
        console.warn("Error provisioning tenant in Firestore:", err);
      }
    }

    return newTenant;
  };

  // Update current tenant
  const updateCurrentTenant = async (updates: Partial<Tenant>) => {
    setTenants(prev => prev.map(t => {
      if (t.id === currentTenantId) {
        return { ...t, ...updates };
      }
      return t;
    }));

    if (currentUser) {
      try {
        const tenantDocRef = doc(db, 'tenants', currentTenantId);
        await setDoc(tenantDocRef, updates, { merge: true });
      } catch (err) {
        console.warn("Error updating tenant in Firestore:", err);
      }
    }
  };

  // Update tenant summary
  const updateTenantSummary = async (summary: CompanyFinancialSummary) => {
    setTenants(prev => prev.map(t => {
      if (t.id === currentTenantId) {
        return { ...t, summary };
      }
      return t;
    }));

    if (currentUser) {
      try {
        const sumDocRef = doc(db, 'tenants', currentTenantId, 'financial_summaries', 'primary_summary');
        await setDoc(sumDocRef, summary, { merge: true });
      } catch (err) {
        console.warn("Error updating summary in Firestore:", err);
      }
    }
  };

  // Update tenant actions
  const updateTenantActions = async (actions: GovernedAction[]) => {
    setTenants(prev => prev.map(t => {
      if (t.id === currentTenantId) {
        return { ...t, governedActions: actions };
      }
      return t;
    }));
  };

  // Execute tenant action
  const executeTenantAction = async (actionId: string, decision: 'approved' | 'rejected', notes?: string) => {
    setTenants(prev => prev.map(t => {
      if (t.id === currentTenantId) {
        const updatedActions = t.governedActions.map(act => {
          if (act.id === actionId) {
            return {
              ...act,
              status: (decision === 'approved' ? 'executed' : 'rejected') as GovernedAction['status'],
              auditNote: notes || (decision === 'approved' ? 'CFO Authorized' : 'Declined by User')
            };
          }
          return act;
        });

        // If approved, adjust cash balance
        let updatedSummary = t.summary;
        const targetAct = t.governedActions.find(a => a.id === actionId);
        if (decision === 'approved' && targetAct) {
          if (targetAct.estimatedCashImpact > 0) {
            const newCash = t.summary.cashBalance + targetAct.estimatedCashImpact;
            const newFormatted = t.currency === 'USD' 
              ? `$${(newCash / 1000).toFixed(1)}k`
              : `₹${(newCash / 100000).toFixed(1)}L`;
            updatedSummary = {
              ...t.summary,
              cashBalance: newCash,
              formattedCashBalance: newFormatted,
              runwayDays: Math.min(120, t.summary.runwayDays + 14),
              lastUpdated: 'Updated following execution'
            };
          }
        }

        // Add audit activity record
        const newActivity: AuditActivityItem = {
          id: `act-feed-${Date.now()}`,
          timestamp: 'Just now',
          actor: {
            name: currentUser?.displayName || (currentRole === 'cfo' ? 'Aditi Deshmukh (CFO)' : 'Executive User'),
            role: currentRole
          },
          type: decision === 'approved' ? 'approval' : 'rejection',
          title: decision === 'approved' 
            ? `Authorized: ${targetAct?.title || 'Governed Action'}`
            : `Declined: ${targetAct?.title || 'Governed Action'}`,
          description: notes || (decision === 'approved' ? 'CFO verified and executed with immutable audit stamp.' : 'Action rejected after strategic risk review.'),
          impact: targetAct ? (t.currency === 'USD' ? `+$${(targetAct.estimatedCashImpact / 1000).toFixed(1)}k` : `+₹${(targetAct.estimatedCashImpact / 100000).toFixed(2)}L`) : undefined,
          status: decision === 'approved' ? 'completed' : 'rejected',
          category: (targetAct?.category as AuditActivityItem['category']) || 'Governance',
          metadata: { actionId, decision, notes }
        };

        const existingLogs = t.activityLogs || [];

        return {
          ...t,
          governedActions: updatedActions,
          summary: updatedSummary,
          activityLogs: [newActivity, ...existingLogs]
        };
      }
      return t;
    }));

    if (currentUser) {
      try {
        const actDocRef = doc(db, 'tenants', currentTenantId, 'governed_actions', actionId);
        await setDoc(actDocRef, {
          status: decision === 'approved' ? 'executed' : 'rejected',
          auditNote: notes || (decision === 'approved' ? 'CFO Authorized' : 'Declined by User'),
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.warn("Error updating action in Firestore:", err);
      }
    }
  };

  // Invite member
  const inviteTenantMember = async (email: string, displayName: string, role: AppRole) => {
    const newMember: TenantMember = {
      id: `mem-${Date.now()}`,
      userId: `user-inv-${Date.now()}`,
      email,
      displayName: displayName || email.split('@')[0],
      role,
      joinedAt: new Date().toISOString(),
      status: 'invited'
    };

    setTenants(prev => prev.map(t => {
      if (t.id === currentTenantId) {
        return {
          ...t,
          members: [...t.members, newMember]
        };
      }
      return t;
    }));

    if (currentUser) {
      try {
        const memberDocRef = doc(db, 'tenants', currentTenantId, 'members', newMember.id);
        await setDoc(memberDocRef, newMember);
      } catch (err) {
        console.warn("Error inviting member in Firestore:", err);
      }
    }

    // Record invitation audit log
    recordActivityLog({
      actor: {
        name: currentUser?.displayName || 'Executive User',
        role: currentRole
      },
      type: 'member_invited',
      title: `Invited New Member: ${newMember.displayName}`,
      description: `Dispatched enterprise workspace access token as ${role.toUpperCase()} to ${email}.`,
      status: 'completed',
      category: 'Team',
      metadata: { email, role }
    });
  };

  // Record arbitrary audit activity item
  const recordActivityLog = (activity: Omit<AuditActivityItem, 'id' | 'timestamp'>) => {
    const fullItem: AuditActivityItem = {
      ...activity,
      id: `act-feed-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: 'Just now'
    };

    setTenants(prev => prev.map(t => {
      if (t.id === currentTenantId) {
        const existing = t.activityLogs || [];
        return {
          ...t,
          activityLogs: [fullItem, ...existing]
        };
      }
      return t;
    }));
  };

  // Update member role
  const updateMemberRole = async (memberId: string, newRole: AppRole) => {
    setTenants(prev => prev.map(t => {
      if (t.id === currentTenantId) {
        return {
          ...t,
          members: t.members.map(m => m.id === memberId ? { ...m, role: newRole } : m)
        };
      }
      return t;
    }));

    if (currentUser) {
      try {
        const memberDocRef = doc(db, 'tenants', currentTenantId, 'members', memberId);
        await setDoc(memberDocRef, { role: newRole }, { merge: true });
      } catch (err) {
        console.warn("Error updating member role in Firestore:", err);
      }
    }
  };

  // Remove member
  const removeMember = async (memberId: string) => {
    setTenants(prev => prev.map(t => {
      if (t.id === currentTenantId) {
        return {
          ...t,
          members: t.members.filter(m => m.id !== memberId)
        };
      }
      return t;
    }));
  };

  return (
    <TenantContext.Provider
      value={{
        tenants,
        currentTenant,
        currentTenantId,
        switchTenant,
        createTenant,
        updateCurrentTenant,
        updateTenantSummary,
        updateTenantActions,
        executeTenantAction,
        recordActivityLog,
        inviteTenantMember,
        updateMemberRole,
        removeMember,
        isSyncingTenant
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = () => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};
