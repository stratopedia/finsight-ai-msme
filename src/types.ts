/**
 * FinSight AI - Domain Types & Data Models
 * Financial Decision Intelligence for MSMEs
 */

export type HealthStatus = 'green' | 'orange' | 'red';

export type Currency = 'INR' | 'USD';

export type MetricCategory = 
  | 'liquidity'
  | 'receivables'
  | 'working_capital'
  | 'solvency'
  | 'profitability'
  | 'supplier_risk';

export interface TrendPoint {
  period: string;
  value: number;
  status: HealthStatus;
  benchmark: number;
}

export interface FinancialHealthIndicator {
  id: string;
  tenantId?: string;
  code: string;
  title: string;
  category: MetricCategory;
  status: HealthStatus;
  currentValue: number;
  formattedValue: string;
  benchmarkValue: number;
  formattedBenchmark: string;
  unit: string;
  description: string;
  statusSummary: string;
  rootCause: string;
  suggestedAction: string;
  impactScore: number; // 1-100
  trend: TrendPoint[];
  lastCalculated: string;
  formula: string;
  guidelines: {
    green: string;
    orange: string;
    red: string;
  };
}

export interface CompanyFinancialSummary {
  tenantId?: string;
  companyName: string;
  cin: string;
  industry: string;
  healthScore: number; // 0-100
  previousHealthScore: number;
  healthScoreTrendPercent?: number; // e.g. +4.9%
  cashBalance: number; // in INR
  formattedCashBalance: string;
  cashTrendPercent?: number; // e.g. +2.4%
  projected30DayCash: number;
  formatted30DayCash: string;
  projectedCashTrendPercent?: number; // e.g. +14.2%
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskTrendPercent?: number; // e.g. -12.5%
  totalReceivables: number;
  formattedTotalReceivables: string;
  receivablesTrendPercent?: number; // e.g. +3.1%
  overdueReceivables: number;
  formattedOverdueReceivables: string;
  overdueTrendPercent?: number; // e.g. -6.8%
  monthlyBurnRate: number;
  burnTrendPercent?: number; // e.g. -1.5%
  runwayDays: number;
  runwayTrendDays?: number; // e.g. +8 days
  dso: number; // Days Sales Outstanding
  dsoTrendDays?: number; // e.g. -4 days
  dpo: number; // Days Payable Outstanding
  workingCapital: number;
  workingCapitalTrendPercent?: number; // e.g. +4.2%
  aiCfoSummary: string;
  lastUpdated: string;
}

export interface InvoiceItem {
  id: string;
  tenantId?: string;
  invoiceNumber: string;
  customerName: string;
  customerTier: 'Strategic' | 'Key Account' | 'Standard' | 'High Risk';
  amount: number;
  formattedAmount: string;
  issueDate: string;
  dueDate: string;
  overdueDays: number;
  agingBucket: '<30d' | '31-60d' | '61-90d' | '>90d' | 'Not Due';
  status: 'current' | 'overdue' | 'disputed' | 'factored' | 'paid';
  riskStatus: HealthStatus;
  predictedPaymentDate: string;
  probabilityOfDefault: number; // 0 - 100%
  suggestedRemedy: string;
  actionAvailable?: 'draft_notice' | 'offer_discount' | 'trede_discount' | 'escalate';
}

export interface CashForecastPoint {
  day: number;
  dateStr: string;
  label: string;
  projectedCash: number;
  baselineCash: number;
  simulatedCash?: number;
  inflow: number;
  outflow: number;
  netFlow: number;
  eventTitle?: string;
  riskStatus: HealthStatus;
}

export interface RiskSignal {
  id: string;
  tenantId?: string;
  title: string;
  category: string;
  status: HealthStatus;
  exposureAmount: number;
  formattedExposure: string;
  severityScore: number; // 1-100
  detectionDate: string;
  triggerCondition: string;
  financialImpact: string;
  mitigationStrategy: string;
  automatedWorkflowAvailable: boolean;
}

export interface GovernedAction {
  id: string;
  tenantId?: string;
  title: string;
  description: string;
  category: 'Receivables' | 'Payables' | 'Liquidity' | 'Working Capital';
  estimatedCashImpact: number;
  formattedCashImpact: string;
  urgency: 'Immediate' | 'Within 48h' | 'This Week';
  status: 'pending_approval' | 'approved' | 'executed' | 'rejected';
  riskReduction: string;
  timestamp: string;
  auditNote?: string;
}

export interface WhatIfScenarioInput {
  customerDelayDays: number;
  delayAmountLakhs: number;
  supplierPriceHikePercent: number;
  revenueShockPercent: number;
  emergencyCapexLakhs: number;
  earlySettlementDiscountPercent: number;
}

export interface WhatIfScenarioResult {
  scenarioName: string;
  baselineMinCash: number;
  simulatedMinCash: number;
  cashDelta: number;
  baselineHealthScore: number;
  simulatedHealthScore: number;
  resultingRiskTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  runwayImpactDays: number;
  criticalAlertMessage?: string;
  keyRecommendations: string[];
}

export interface AgentChatMessage {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  timestamp: string;
  reasoningSteps?: string[];
  toolInvocations?: Array<{
    toolName: string;
    description: string;
    resultSummary: string;
  }>;
  proposedAction?: GovernedAction;
  highlightIndicators?: string[]; // IDs of indicators
}

export interface AgentFeedback {
  id: string;
  messageId: string;
  userId: string;
  userEmail?: string | null;
  tenantId?: string;
  rating: 'helpful' | 'unhelpful';
  feedbackTag?: string;
  feedbackNote?: string;
  agentSuggestionSnippet: string;
  proposedActionId?: string;
  model: string;
  createdAt: string;
}

export interface TenantMember {
  id: string;
  userId: string;
  email: string;
  displayName: string;
  role: 'cfo' | 'analyst' | 'observer' | 'admin';
  joinedAt: string;
  status: 'active' | 'invited';
}

export interface AuditActivityItem {
  id: string;
  timestamp: string;
  actor: {
    name: string;
    role: 'cfo' | 'analyst' | 'observer' | 'admin' | 'agent' | 'system';
  };
  type: 'approval' | 'proposal' | 'execution' | 'rejection' | 'scenario_run' | 'member_invited' | 'system_alert';
  title: string;
  description: string;
  impact?: string;
  status: 'completed' | 'pending' | 'rejected' | 'simulated' | 'logged';
  category: 'Receivables' | 'Liquidity' | 'Governance' | 'Simulation' | 'Payables' | 'Team';
  metadata?: Record<string, unknown>;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  cin: string;
  industry: string;
  tier: 'Growth MSME' | 'Mid-Market Enterprise' | 'Emerging Enterprise';
  currency: Currency;
  createdAt: string;
  logoColor: 'blue' | 'indigo' | 'emerald' | 'amber' | 'purple' | 'rose';
  userRole: 'cfo' | 'analyst' | 'observer' | 'admin';
  members: TenantMember[];
  summary: CompanyFinancialSummary;
  healthIndicators: FinancialHealthIndicator[];
  invoices: InvoiceItem[];
  riskSignals: RiskSignal[];
  governedActions: GovernedAction[];
  activityLogs?: AuditActivityItem[];
  isCustom?: boolean;
}
