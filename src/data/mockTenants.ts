import { Tenant, CompanyFinancialSummary, FinancialHealthIndicator, InvoiceItem, RiskSignal, GovernedAction } from '../types';
import { 
  INITIAL_COMPANY_SUMMARY, 
  INITIAL_HEALTH_INDICATORS, 
  INITIAL_INVOICES, 
  INITIAL_RISK_SIGNALS, 
  INITIAL_GOVERNED_ACTIONS 
} from './mockFinancialData';
import {
  INITIAL_NOVA_ACTIVITIES,
  INITIAL_ZENITH_ACTIVITIES,
  INITIAL_VANGUARD_ACTIVITIES,
  INITIAL_SOLARIS_ACTIVITIES
} from './mockActivityData';
import syntheticData from './syntheticDataset.json';
import { normalizeTenantDates } from '../utils/dateAnchor';

// ---------------------------------------------------------------------------
// TENANT 1: Nova Dynamics Industrial Components Pvt Ltd (Baseline MSME)
// ---------------------------------------------------------------------------
export const TENANT_NOVA: Tenant = normalizeTenantDates({
  id: 'tenant_nova',
  name: 'Nova Dynamics Industrial Components Pvt Ltd',
  slug: 'nova-dynamics',
  cin: 'U29253MH2018PTC304891 [SIMULATED]',
  industry: 'Light Industrial Engineering & Automotive Components',
  tier: 'Growth MSME',
  currency: 'INR',
  createdAt: '2024-03-15',
  logoColor: 'blue',
  userRole: 'cfo',
  members: [
    {
      id: 'mem-1',
      userId: 'user-cfo-1',
      email: 'cfo@novadynamics.sim',
      displayName: 'Aditi Deshmukh',
      role: 'cfo',
      joinedAt: '2024-03-15',
      status: 'active'
    },
    {
      id: 'mem-2',
      userId: 'user-analyst-1',
      email: 'analyst@novadynamics.sim',
      displayName: 'Karan Sharma',
      role: 'analyst',
      joinedAt: '2024-05-10',
      status: 'active'
    },
    {
      id: 'mem-3',
      userId: 'user-auditor-1',
      email: 'auditor@kpmg-sim.com',
      displayName: 'Statutory Auditor (External)',
      role: 'observer',
      joinedAt: '2024-08-01',
      status: 'active'
    }
  ],
  summary: INITIAL_COMPANY_SUMMARY,
  healthIndicators: INITIAL_HEALTH_INDICATORS,
  invoices: INITIAL_INVOICES,
  riskSignals: INITIAL_RISK_SIGNALS,
  governedActions: INITIAL_GOVERNED_ACTIONS,
  activityLogs: INITIAL_NOVA_ACTIVITIES
});

// ---------------------------------------------------------------------------
// TENANT 2: Zenith Precision Tech LLP (High-Growth Aerospace CNC & Robotics)
// ---------------------------------------------------------------------------
const FALLBACK_ZENITH_SUMMARY: CompanyFinancialSummary = {
  companyName: 'Zenith Precision Tech LLP',
  cin: 'AAQ-8492-MH2021 [SIMULATED]',
  industry: 'Aerospace Components, Robotics & CNC Tooling',
  healthScore: 92,
  previousHealthScore: 89,
  healthScoreTrendPercent: 3.4,
  cashBalance: 11500000, // ₹1.15 Cr
  formattedCashBalance: '₹1.15 Cr',
  cashTrendPercent: 5.8,
  projected30DayCash: 14800000,
  formatted30DayCash: '₹1.48 Cr',
  projectedCashTrendPercent: 28.7,
  riskLevel: 'LOW',
  riskTrendPercent: -18.0,
  totalReceivables: 4800000,
  formattedTotalReceivables: '₹48.0L',
  receivablesTrendPercent: 4.5,
  overdueReceivables: 320000,
  formattedOverdueReceivables: '₹3.2L',
  overdueTrendPercent: -14.2,
  monthlyBurnRate: 3200000,
  burnTrendPercent: 1.2,
  runwayDays: 108,
  runwayTrendDays: 12,
  dso: 38,
  dsoTrendDays: -3,
  dpo: 52,
  workingCapital: 16200000,
  workingCapitalTrendPercent: 8.5,
  aiCfoSummary: 'Zenith Precision Tech LLP demonstrates top-decile financial posture with 108 days liquid runway (₹1.15 Cr) and low overdue rate (6.6%). Priority focus is capex optimization for Swiss-lathe equipment lease versus direct reserve outflow.',
  lastUpdated: 'Simulated Ledger'
};

const ZENITH_SUMMARY: CompanyFinancialSummary = 
  (syntheticData?.zenith?.summary as unknown as CompanyFinancialSummary) || FALLBACK_ZENITH_SUMMARY;

const ZENITH_HEALTH_INDICATORS: FinancialHealthIndicator[] = [
  {
    id: 'z-ind-1',
    code: 'CR-01',
    title: 'Cash Runway & Liquidity Buffer',
    category: 'liquidity',
    status: 'green',
    currentValue: 108,
    formattedValue: '108 Days',
    benchmarkValue: 45,
    formattedBenchmark: 'Min 45 Days',
    unit: 'Days',
    description: 'Number of operational days sustainable without external financing.',
    statusSummary: 'Optimal cash runway exceeding manufacturing standards by 63 days.',
    rootCause: 'Retained earnings from aerospace tier-1 milestone deliverable completions.',
    suggestedAction: 'Explore high-yield institutional liquid funds for idle reserves above ₹80L.',
    impactScore: 96,
    formula: 'Cash Reserves ÷ (Monthly Outflows ÷ 30)',
    lastCalculated: '10 mins ago',
    trend: [
      { period: 'Apr', value: 85, status: 'green', benchmark: 45 },
      { period: 'May', value: 92, status: 'green', benchmark: 45 },
      { period: 'Jun', value: 98, status: 'green', benchmark: 45 },
      { period: 'Jul', value: 102, status: 'green', benchmark: 45 },
      { period: 'Aug', value: 105, status: 'green', benchmark: 45 },
      { period: 'Sep', value: 108, status: 'green', benchmark: 45 }
    ],
    guidelines: {
      green: '> 45 Days: Robust operational resilience',
      orange: '25 - 45 Days: Moderate buffer',
      red: '< 25 Days: Critical danger'
    }
  },
  {
    id: 'z-ind-2',
    code: 'DSO-05',
    title: 'Days Sales Outstanding (DSO)',
    category: 'receivables',
    status: 'green',
    currentValue: 38,
    formattedValue: '38 Days',
    benchmarkValue: 45,
    formattedBenchmark: 'Target ≤ 45 Days',
    unit: 'Days',
    description: 'Average collection velocity across aerospace contracts.',
    statusSummary: 'Superior collection speed beating MSME baseline by 7 days.',
    rootCause: 'Milestone billing with letter-of-credit backed government defense buyers.',
    suggestedAction: 'Maintain current milestone validation workflow and strict delivery sign-offs.',
    impactScore: 90,
    formula: '(Receivables ÷ Credit Sales) × 365',
    lastCalculated: '4 mins ago',
    trend: [
      { period: 'Apr', value: 44, status: 'green', benchmark: 45 },
      { period: 'May', value: 42, status: 'green', benchmark: 45 },
      { period: 'Jun', value: 40, status: 'green', benchmark: 45 },
      { period: 'Jul', value: 39, status: 'green', benchmark: 45 },
      { period: 'Aug', value: 38, status: 'green', benchmark: 45 },
      { period: 'Sep', value: 38, status: 'green', benchmark: 45 }
    ],
    guidelines: {
      green: '≤ 45 Days: Healthy credit turnaround',
      orange: '46 - 70 Days: Collection stretch',
      red: '> 70 Days: High default vulnerability'
    }
  },
  {
    id: 'z-ind-3',
    code: 'GM-04',
    title: 'Gross Margin Health',
    category: 'profitability',
    status: 'green',
    currentValue: 36.4,
    formattedValue: '36.4%',
    benchmarkValue: 25.0,
    formattedBenchmark: 'Min 25.0%',
    unit: '%',
    description: 'Gross profit percentage generated from high-precision CNC machining.',
    statusSummary: 'High-margin niche product mix delivering strong operating leverage.',
    rootCause: 'Proprietary titanium milling process with proprietary 5-axis fixture tooling.',
    suggestedAction: 'Lock in titanium billet supplier agreements for FY27 Q1-Q2.',
    impactScore: 88,
    formula: '((Revenue - COGS) ÷ Revenue) × 100',
    lastCalculated: '15 mins ago',
    trend: [
      { period: 'Apr', value: 32.1, status: 'green', benchmark: 25 },
      { period: 'May', value: 33.5, status: 'green', benchmark: 25 },
      { period: 'Jun', value: 34.2, status: 'green', benchmark: 25 },
      { period: 'Jul', value: 35.0, status: 'green', benchmark: 25 },
      { period: 'Aug', value: 35.8, status: 'green', benchmark: 25 },
      { period: 'Sep', value: 36.4, status: 'green', benchmark: 25 }
    ],
    guidelines: {
      green: '≥ 25.0%: High value-add margin profile',
      orange: '15.0% - 24.9%: Moderate pressure',
      red: '< 15.0%: Margin compression'
    }
  },
  {
    id: 'z-ind-4',
    code: 'CAP-08',
    title: 'Capacity Utilization & Tooling Load',
    category: 'working_capital',
    status: 'orange',
    currentValue: 89.2,
    formattedValue: '89.2%',
    benchmarkValue: 80.0,
    formattedBenchmark: 'Max 80.0%',
    unit: '%',
    description: 'CNC machine run-hours versus maximum rated weekly capacity.',
    statusSummary: 'Approaching capacity bottleneck; risk of delivery delays if maintenance hits.',
    rootCause: 'Surge in orders from defense avionics program without secondary shift expansion.',
    suggestedAction: 'Evaluate equipment lease for 2 additional CNC machining centers (₹45L).',
    impactScore: 78,
    formula: '(Operating Spindle Hours ÷ Available Machine Hours) × 100',
    lastCalculated: '30 mins ago',
    trend: [
      { period: 'Apr', value: 72, status: 'green', benchmark: 80 },
      { period: 'May', value: 76, status: 'green', benchmark: 80 },
      { period: 'Jun', value: 81, status: 'orange', benchmark: 80 },
      { period: 'Jul', value: 84, status: 'orange', benchmark: 80 },
      { period: 'Aug', value: 87, status: 'orange', benchmark: 80 },
      { period: 'Sep', value: 89.2, status: 'orange', benchmark: 80 }
    ],
    guidelines: {
      green: '< 80.0%: Balanced headroom for planned preventive maintenance',
      orange: '80.0% - 90.0%: Strain on maintenance cycle and overtime spend',
      red: '> 90.0%: Critical equipment breakdown vulnerability'
    }
  }
];

const FALLBACK_ZENITH_INVOICES: InvoiceItem[] = [
  {
    id: 'z-inv-201',
    invoiceNumber: 'ZPT-2026-104',
    customerName: 'AeroSpace Technologies Ltd (HAL Vendor)',
    customerTier: 'Strategic',
    amount: 2450000,
    formattedAmount: '₹24.50L',
    issueDate: '2026-08-10',
    dueDate: '2026-09-25',
    overdueDays: 0,
    agingBucket: 'Not Due',
    status: 'current',
    riskStatus: 'green',
    predictedPaymentDate: '2026-09-24',
    probabilityOfDefault: 2,
    suggestedRemedy: 'Standard milestone payment tracking with defense escrow account.'
  },
  {
    id: 'z-inv-202',
    invoiceNumber: 'ZPT-2026-091',
    customerName: 'Orbital Propulsion Dynamics Ltd',
    customerTier: 'Key Account',
    amount: 1200000,
    formattedAmount: '₹12.00L',
    issueDate: '2026-07-28',
    dueDate: '2026-08-28',
    overdueDays: 6,
    agingBucket: '<30d',
    status: 'overdue',
    riskStatus: 'orange',
    predictedPaymentDate: '2026-09-12',
    probabilityOfDefault: 7,
    suggestedRemedy: 'Dispatch courteous payment milestone reminder for stage-2 engine shroud.',
    actionAvailable: 'offer_discount'
  },
  {
    id: 'z-inv-203',
    invoiceNumber: 'ZPT-2026-077',
    customerName: 'Kavach Armored Robotics Corp',
    customerTier: 'Standard',
    amount: 320000,
    formattedAmount: '₹3.20L',
    issueDate: '2026-06-15',
    dueDate: '2026-07-30',
    overdueDays: 35,
    agingBucket: '31-60d',
    status: 'overdue',
    riskStatus: 'orange',
    predictedPaymentDate: '2026-09-16',
    probabilityOfDefault: 14,
    suggestedRemedy: 'Submit to TReDS exchange or follow up with procurement director.',
    actionAvailable: 'trede_discount'
  }
];

const ZENITH_INVOICES: InvoiceItem[] = 
  (syntheticData?.zenith?.invoices as unknown as InvoiceItem[]) || FALLBACK_ZENITH_INVOICES;

const ZENITH_RISKS: RiskSignal[] = [
  {
    id: 'z-risk-1',
    title: 'High Machine Run-Hour Utilization Strain',
    category: 'Operations',
    status: 'orange',
    exposureAmount: 4500000,
    formattedExposure: '₹45.0L Equipment Capex',
    severityScore: 68,
    detectionDate: '2026-09-02',
    triggerCondition: 'Spindle utilization exceeding 89% for 4 consecutive weeks.',
    financialImpact: 'Potential delivery penalty of ₹6.5L if unscheduled spindle bearing overhaul occurs.',
    mitigationStrategy: 'Lease additional 5-axis vertical machining center to balance load.',
    automatedWorkflowAvailable: true
  }
];

const ZENITH_ACTIONS: GovernedAction[] = [
  {
    id: 'z-act-1',
    title: 'Equipment Lease vs Buy Decision: 5-Axis CNC Tooling',
    description: 'Approve 36-month operating lease for Mazak CNC center (₹85k/month) to preserve liquid cash reserves.',
    category: 'Liquidity',
    estimatedCashImpact: 3500000,
    formattedCashImpact: '+₹35.0L Cash Preserved',
    urgency: 'This Week',
    status: 'pending_approval',
    riskReduction: 'Preserves balance sheet liquidity while expanding machining throughput by 30%.',
    timestamp: '1 hour ago'
  }
];

export const TENANT_ZENITH: Tenant = normalizeTenantDates({
  id: 'tenant_zenith',
  name: 'Zenith Precision Tech LLP',
  slug: 'zenith-precision',
  cin: 'AAQ-8492-MH2021 [SIMULATED]',
  industry: 'Aerospace Components, Robotics & CNC Tooling',
  tier: 'Mid-Market Enterprise',
  currency: 'INR',
  createdAt: '2024-06-20',
  logoColor: 'indigo',
  userRole: 'cfo',
  members: [
    {
      id: 'mem-z1',
      userId: 'user-cfo-2',
      email: 'rajesh.patel@zenithtech.sim',
      displayName: 'Rajesh Patel',
      role: 'cfo',
      joinedAt: '2024-06-20',
      status: 'active'
    },
    {
      id: 'mem-z2',
      userId: 'user-ops-1',
      email: 'operations@zenithtech.sim',
      displayName: 'Vikram Joshi',
      role: 'analyst',
      joinedAt: '2024-07-01',
      status: 'active'
    }
  ],
  summary: ZENITH_SUMMARY,
  healthIndicators: ZENITH_HEALTH_INDICATORS,
  invoices: ZENITH_INVOICES,
  riskSignals: ZENITH_RISKS,
  governedActions: ZENITH_ACTIONS,
  activityLogs: INITIAL_ZENITH_ACTIVITIES
});

// ---------------------------------------------------------------------------
// TENANT 3: Aegis Agro-Tech Solutions (Stressed Seasonal Working Capital)
// ---------------------------------------------------------------------------
const FALLBACK_AEGIS_SUMMARY: CompanyFinancialSummary = {
  companyName: 'Aegis Agro-Tech Solutions Pvt Ltd',
  cin: 'U15400PN2019PTC187422 [SIMULATED]',
  industry: 'Cold-Chain Logistics & Agricultural Food Processing',
  healthScore: 58,
  previousHealthScore: 66,
  healthScoreTrendPercent: -12.1,
  cashBalance: 1680000, // ₹16.8L
  formattedCashBalance: '₹16.8L',
  cashTrendPercent: -8.4,
  projected30DayCash: 2450000,
  formatted30DayCash: '₹24.5L',
  projectedCashTrendPercent: -15.6,
  riskLevel: 'HIGH',
  riskTrendPercent: 24.0,
  totalReceivables: 5400000,
  formattedTotalReceivables: '₹54.0L',
  receivablesTrendPercent: 11.2,
  overdueReceivables: 2850000,
  formattedOverdueReceivables: '₹28.5L',
  overdueTrendPercent: 32.5,
  monthlyBurnRate: 2100000,
  burnTrendPercent: 6.8,
  runwayDays: 24,
  runwayTrendDays: -9,
  dso: 89,
  dsoTrendDays: 14,
  dpo: 36,
  workingCapital: 3200000,
  workingCapitalTrendPercent: -18.2,
  aiCfoSummary: 'CRITICAL ALERT: Aegis Agro-Tech Solutions faces acute working capital compression with only 24 days runway (₹16.8L) against ₹28.5L overdue receivables (52.7% of total AR). Urgent recovery through MSMED statutory notices and TReDS discounting required before next payroll cycle.',
  lastUpdated: 'Simulated Ledger (High Risk)'
};

const AEGIS_SUMMARY: CompanyFinancialSummary = 
  (syntheticData?.aegis?.summary as unknown as CompanyFinancialSummary) || FALLBACK_AEGIS_SUMMARY;

const AEGIS_HEALTH_INDICATORS: FinancialHealthIndicator[] = [
  {
    id: 'a-ind-1',
    code: 'CR-01',
    title: 'Cash Runway & Liquidity Buffer',
    category: 'liquidity',
    status: 'red',
    currentValue: 24,
    formattedValue: '24 Days',
    benchmarkValue: 45,
    formattedBenchmark: 'Min 45 Days',
    unit: 'Days',
    description: 'Operational buffer remaining before payroll or cold-chain refrigeration default.',
    statusSummary: 'CRITICAL: Runway is 21 days below the safe manufacturing MSME buffer (45 days).',
    rootCause: 'Delays in wholesale retail chain payments following monsoon crop procurement.',
    suggestedAction: 'Immediate TReDS invoice discounting to inject minimum ₹18L into bank account within 48 hours.',
    impactScore: 98,
    formula: 'Cash Reserves ÷ (Monthly Outflows ÷ 30)',
    lastCalculated: 'Just now',
    trend: [
      { period: 'Apr', value: 48, status: 'green', benchmark: 45 },
      { period: 'May', value: 42, status: 'orange', benchmark: 45 },
      { period: 'Jun', value: 36, status: 'orange', benchmark: 45 },
      { period: 'Jul', value: 31, status: 'orange', benchmark: 45 },
      { period: 'Aug', value: 27, status: 'orange', benchmark: 45 },
      { period: 'Sep', value: 24, status: 'red', benchmark: 45 }
    ],
    guidelines: {
      green: '> 45 Days: Robust operational resilience',
      orange: '25 - 45 Days: Moderate buffer',
      red: '< 25 Days: CRITICAL danger of payroll/vendor default'
    }
  },
  {
    id: 'a-ind-2',
    code: 'DSO-05',
    title: 'Days Sales Outstanding (DSO)',
    category: 'receivables',
    status: 'red',
    currentValue: 89,
    formattedValue: '89 Days',
    benchmarkValue: 45,
    formattedBenchmark: 'Target ≤ 45 Days',
    unit: 'Days',
    description: 'Average collection cycle across FMCG distributors and institutional buyers.',
    statusSummary: 'Severe collection drag: 44 days over target, tying up ₹59.30L in overdue cash (72.7% of ₹81.60L total AR).',
    rootCause: 'Institutional buyer retail reconciliation disputes on returnable plastic crate pallets.',
    suggestedAction: 'Issue formal demand letters under Section 15 of MSMED Act (statutory 45-day rule).',
    impactScore: 94,
    formula: '(Accounts Receivable ÷ Credit Sales) × 365',
    lastCalculated: '3 mins ago',
    trend: [
      { period: 'Apr', value: 55, status: 'orange', benchmark: 45 },
      { period: 'May', value: 62, status: 'orange', benchmark: 45 },
      { period: 'Jun', value: 71, status: 'red', benchmark: 45 },
      { period: 'Jul', value: 79, status: 'red', benchmark: 45 },
      { period: 'Aug', value: 84, status: 'red', benchmark: 45 },
      { period: 'Sep', value: 89, status: 'red', benchmark: 45 }
    ],
    guidelines: {
      green: '≤ 45 Days: Healthy turnaround',
      orange: '46 - 70 Days: Collection drift',
      red: '> 70 Days: CRITICAL capital blockage'
    }
  },
  {
    id: 'a-ind-3',
    code: 'CCON-09',
    title: 'Overdue Concentration & Default Exposure',
    category: 'receivables',
    status: 'red',
    currentValue: 31.2,
    formattedValue: '31.2%',
    benchmarkValue: 20.0,
    formattedBenchmark: 'Target < 20.0%',
    unit: '%',
    description: 'Overdue receivables concentration in top distributor (Bharat MegaMart Retail Ltd).',
    statusSummary: 'Extreme default exposure: Bharat MegaMart owes ₹18.50L (31.2% of overdue AR) with 70-day aging.',
    rootCause: 'Single national retail distribution contract expanding without collateral or bank guarantees.',
    suggestedAction: 'Halt further credit dispatches until 50% overdue balance (₹9.25L) is settled.',
    impactScore: 95,
    formula: '(Overdue from Largest Client ÷ Total Overdue Receivables) × 100',
    lastCalculated: '5 mins ago',
    trend: [
      { period: 'Apr', value: 21, status: 'orange', benchmark: 20 },
      { period: 'May', value: 24, status: 'orange', benchmark: 20 },
      { period: 'Jun', value: 26, status: 'orange', benchmark: 20 },
      { period: 'Jul', value: 28, status: 'orange', benchmark: 20 },
      { period: 'Aug', value: 30, status: 'red', benchmark: 20 },
      { period: 'Sep', value: 31.2, status: 'red', benchmark: 20 }
    ],
    guidelines: {
      green: '< 20.0%: Balanced risk',
      orange: '20.0% - 30.0%: Moderate exposure',
      red: '> 30.0%: CRITICAL default vulnerability'
    }
  },
  {
    id: 'a-ind-4',
    code: 'DSCR-02',
    title: 'Debt Service Coverage Ratio (DSCR)',
    category: 'solvency',
    status: 'orange',
    currentValue: 1.28,
    formattedValue: '1.28x',
    benchmarkValue: 1.5,
    formattedBenchmark: 'Min 1.50x',
    unit: 'Multiple',
    description: 'Ability to service monthly cold-storage warehouse debt and interest.',
    statusSummary: 'Below bank covenant minimum (1.50x); breach alert triggered for next quarter.',
    rootCause: 'Depressed operating cash flow due to unpaid trade receivables.',
    suggestedAction: 'Restructure warehouse facility loan with 6-month moratorium on principal repayment.',
    impactScore: 82,
    formula: 'Net Operating Income ÷ Debt Service Obligations',
    lastCalculated: '18 mins ago',
    trend: [
      { period: 'Apr', value: 1.65, status: 'green', benchmark: 1.5 },
      { period: 'May', value: 1.52, status: 'green', benchmark: 1.5 },
      { period: 'Jun', value: 1.44, status: 'orange', benchmark: 1.5 },
      { period: 'Jul', value: 1.38, status: 'orange', benchmark: 1.5 },
      { period: 'Aug', value: 1.32, status: 'orange', benchmark: 1.5 },
      { period: 'Sep', value: 1.28, status: 'orange', benchmark: 1.5 }
    ],
    guidelines: {
      green: '≥ 1.50x: Safe debt service margin',
      orange: '1.20x - 1.49x: Covenants at risk',
      red: '< 1.20x: Default danger'
    }
  }
];

const FALLBACK_AEGIS_INVOICES: InvoiceItem[] = [
  {
    id: 'a-inv-301',
    invoiceNumber: 'AET-2026-088',
    customerName: 'Bharat MegaMart Retail Ltd',
    customerTier: 'High Risk',
    amount: 1850000,
    formattedAmount: '₹18.50L',
    issueDate: '2026-05-25',
    dueDate: '2026-06-25',
    overdueDays: 70,
    agingBucket: '61-90d',
    status: 'overdue',
    riskStatus: 'red',
    predictedPaymentDate: '2026-09-30',
    probabilityOfDefault: 45,
    suggestedRemedy: 'Dispatch statutory legal notice under MSMED Act with penal interest clause.',
    actionAvailable: 'draft_notice'
  },
  {
    id: 'a-inv-302',
    invoiceNumber: 'AET-2026-095',
    customerName: 'Kisan Fresh Organics Supply',
    customerTier: 'Standard',
    amount: 650000,
    formattedAmount: '₹6.50L',
    issueDate: '2026-06-18',
    dueDate: '2026-07-18',
    overdueDays: 47,
    agingBucket: '31-60d',
    status: 'overdue',
    riskStatus: 'red',
    predictedPaymentDate: '2026-09-18',
    probabilityOfDefault: 30,
    suggestedRemedy: 'Discount on TReDS at 9.0% p.a. to unlock ₹6.35L liquidity within 24 hours.',
    actionAvailable: 'trede_discount'
  },
  {
    id: 'a-inv-303',
    invoiceNumber: 'AET-2026-118',
    customerName: 'Sahyadri Food Processors Co-Op',
    customerTier: 'Key Account',
    amount: 900000,
    formattedAmount: '₹9.00L',
    issueDate: '2026-08-01',
    dueDate: '2026-08-31',
    overdueDays: 3,
    agingBucket: '<30d',
    status: 'overdue',
    riskStatus: 'orange',
    predictedPaymentDate: '2026-09-10',
    probabilityOfDefault: 12,
    suggestedRemedy: 'Offer 1.5% prompt settlement rebate for wire transfer in 48 hours.',
    actionAvailable: 'offer_discount'
  }
];

const AEGIS_INVOICES: InvoiceItem[] = 
  (syntheticData?.aegis?.invoices as unknown as InvoiceItem[]) || FALLBACK_AEGIS_INVOICES;

const AEGIS_RISKS: RiskSignal[] = [
  {
    id: 'a-risk-1',
    title: 'Severe Working Capital Depletion (24 Days Runway)',
    category: 'Liquidity',
    status: 'red',
    exposureAmount: 5930000,
    formattedExposure: '₹59.30L Overdue Receivables',
    severityScore: 96,
    detectionDate: '2026-09-03',
    triggerCondition: 'Operating cash reserves fallen below 30 days of payroll and refrigeration electricity.',
    financialImpact: 'Risk of facility power cut or payroll delay if ₹15L is not recovered by mid-month.',
    mitigationStrategy: 'Execute multi-invoice TReDS discounting and formal demand notice to Bharat MegaMart (₹18.50L).',
    automatedWorkflowAvailable: true
  }
];

const AEGIS_ACTIONS: GovernedAction[] = [
  {
    id: 'a-act-1',
    title: 'MSMED Statutory Legal Demand: Bharat MegaMart',
    description: 'Dispatch formal advocate notice claiming ₹18.50L overdue for 70 days with compound interest at 3x RBI bank rate under MSMED Act Section 16.',
    category: 'Receivables',
    estimatedCashImpact: 1850000,
    formattedCashImpact: '+₹18.5L Recoverable',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Enforces statutory compliance and prioritizes settlement before month-end.',
    timestamp: '15 mins ago'
  },
  {
    id: 'a-act-2',
    title: 'Emergency TReDS Liquidity Factor for Kisan Fresh',
    description: 'Discount ₹6.50L invoice (AET-2026-095) on RXIL/TReDS exchange to immediately deposit ₹6.35L liquid cash.',
    category: 'Liquidity',
    estimatedCashImpact: 635000,
    formattedCashImpact: '+₹6.35L Immediate Cash',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Provides critical liquidity to cover upcoming agricultural cooperative payables.',
    timestamp: '35 mins ago'
  }
];

export const TENANT_AEGIS: Tenant = normalizeTenantDates({
  id: 'tenant_aegis',
  name: 'Aegis Agro-Tech Solutions Pvt Ltd',
  slug: 'aegis-agrotech',
  cin: 'U15400PN2019PTC187422 [SIMULATED]',
  industry: 'Cold-Chain Logistics & Agricultural Food Processing',
  tier: 'Emerging Enterprise',
  currency: 'INR',
  createdAt: '2024-01-10',
  logoColor: 'amber',
  userRole: 'cfo',
  members: [
    {
      id: 'mem-a1',
      userId: 'user-cfo-3',
      email: 'finance@aegisagro.sim',
      displayName: 'Sanjay Kulkarni',
      role: 'cfo',
      joinedAt: '2024-01-10',
      status: 'active'
    },
    {
      id: 'mem-a2',
      userId: 'user-accountant-1',
      email: 'accounts@aegisagro.sim',
      displayName: 'Pooja Nair',
      role: 'analyst',
      joinedAt: '2024-02-15',
      status: 'active'
    }
  ],
  summary: AEGIS_SUMMARY,
  healthIndicators: AEGIS_HEALTH_INDICATORS,
  invoices: AEGIS_INVOICES,
  riskSignals: AEGIS_RISKS,
  governedActions: AEGIS_ACTIONS,
  activityLogs: []
});

// ---------------------------------------------------------------------------
// TENANT 4: Vanguard Forging & Castings Pvt Ltd (CRITICAL Risk - Covenant & Liquidity Crunch)
// ---------------------------------------------------------------------------
const VANGUARD_SUMMARY: CompanyFinancialSummary = {
  companyName: 'Vanguard Forging & Castings Pvt Ltd',
  cin: 'U27109GJ2017PTC098214 [SIMULATED]',
  industry: 'Heavy Automotive Forgings & Foundry Operations',
  healthScore: 39,
  previousHealthScore: 54,
  healthScoreTrendPercent: -27.8,
  cashBalance: 840000, // ₹8.4L
  formattedCashBalance: '₹8.4L',
  cashTrendPercent: -34.0,
  projected30DayCash: 320000, // ₹3.2L
  formatted30DayCash: '₹3.2L',
  projectedCashTrendPercent: -61.9,
  riskLevel: 'CRITICAL',
  riskTrendPercent: 42.5,
  totalReceivables: 7400000,
  formattedTotalReceivables: '₹74.0L',
  receivablesTrendPercent: 18.4,
  overdueReceivables: 4920000, // ₹49.2L
  formattedOverdueReceivables: '₹49.2L',
  overdueTrendPercent: 46.2,
  monthlyBurnRate: 2450000, // ₹24.5L
  burnTrendPercent: 11.4,
  runwayDays: 10,
  runwayTrendDays: -14,
  dso: 112,
  dsoTrendDays: 24,
  dpo: 22,
  workingCapital: 1250000,
  workingCapitalTrendPercent: -38.5,
  aiCfoSummary: 'CRITICAL EMERGENCY: Vanguard Forging & Castings holds only 10 days cash runway (₹8.4L) with ₹49.2L trapped in >60d overdue receivables and DSCR at 0.92x (covenant breach). Immediate TReDS factoring of Deccan Heavy Motors (₹26.4L) and MSMED legal demand execution required.',
  lastUpdated: 'Simulated Ledger (Critical Risk)'
};

const VANGUARD_HEALTH_INDICATORS: FinancialHealthIndicator[] = [
  {
    id: 'v-ind-1',
    code: 'CR-01',
    title: 'Cash Runway & Liquidity Buffer',
    category: 'liquidity',
    status: 'red',
    currentValue: 10,
    formattedValue: '10 Days',
    benchmarkValue: 45,
    formattedBenchmark: 'Min 45 Days',
    unit: 'Days',
    description: 'Operational runway remaining before induction furnace power & payroll default.',
    statusSummary: 'CRITICAL: Only 10 days of cash remaining; projected 30d cash drops to ₹3.2L without action.',
    rootCause: 'Simultaneous 92-day OEM payment freeze and 14% spike in industrial power & pig-iron costs.',
    suggestedAction: 'Execute immediate TReDS factoring on ₹26.40L Deccan Heavy Motors invoice within 24 hours.',
    impactScore: 99,
    formula: 'Cash Reserves ÷ (Monthly Outflows ÷ 30)',
    lastCalculated: 'Just now',
    trend: [
      { period: 'Apr', value: 38, status: 'orange', benchmark: 45 },
      { period: 'May', value: 32, status: 'orange', benchmark: 45 },
      { period: 'Jun', value: 24, status: 'red', benchmark: 45 },
      { period: 'Jul', value: 18, status: 'red', benchmark: 45 },
      { period: 'Aug', value: 14, status: 'red', benchmark: 45 },
      { period: 'Sep', value: 10, status: 'red', benchmark: 45 }
    ],
    guidelines: {
      green: '> 45 Days: Robust operational resilience',
      orange: '25 - 45 Days: Moderate buffer',
      red: '< 25 Days: CRITICAL imminent payroll/utility default hazard'
    }
  },
  {
    id: 'v-ind-2',
    code: 'DSCR-02',
    title: 'Debt Service Coverage Ratio (DSCR)',
    category: 'solvency',
    status: 'red',
    currentValue: 0.92,
    formattedValue: '0.92x',
    benchmarkValue: 1.5,
    formattedBenchmark: 'Min 1.50x',
    unit: 'Multiple',
    description: 'Operating cash coverage against monthly term-loan and working capital interest.',
    statusSummary: 'CRITICAL COVENANT BREACH: Below 1.00x; operating income no longer covers debt service.',
    rootCause: 'Margin compression from raw material inflation coupled with unpaid Tier-1 OEM receivables.',
    suggestedAction: 'File proactive temporary covenant waiver and draw ₹15.0L emergency working capital bridge.',
    impactScore: 97,
    formula: 'Net Operating Income ÷ Debt Service Obligations',
    lastCalculated: 'Just now',
    trend: [
      { period: 'Apr', value: 1.58, status: 'green', benchmark: 1.5 },
      { period: 'May', value: 1.42, status: 'orange', benchmark: 1.5 },
      { period: 'Jun', value: 1.26, status: 'orange', benchmark: 1.5 },
      { period: 'Jul', value: 1.12, status: 'red', benchmark: 1.5 },
      { period: 'Aug', value: 1.01, status: 'red', benchmark: 1.5 },
      { period: 'Sep', value: 0.92, status: 'red', benchmark: 1.5 }
    ],
    guidelines: {
      green: '≥ 1.50x: Safe debt service margin',
      orange: '1.20x - 1.49x: Covenants at risk',
      red: '< 1.20x: CRITICAL covenant breach and NPA risk'
    }
  },
  {
    id: 'v-ind-3',
    code: 'DSO-05',
    title: 'Days Sales Outstanding (DSO)',
    category: 'receivables',
    status: 'red',
    currentValue: 112,
    formattedValue: '112 Days',
    benchmarkValue: 45,
    formattedBenchmark: 'Target ≤ 45 Days',
    unit: 'Days',
    description: 'Average collection turnaround across commercial vehicle OEM accounts.',
    statusSummary: 'CRITICAL: Collection cycle stretched to 112 days (67 days past target).',
    rootCause: 'Unresolved quality-hold deductions and manual GST invoice mismatches with OEM portals.',
    suggestedAction: 'Dispatch statutory MSMED Act demand notice and halt non-LC dispatches immediately.',
    impactScore: 96,
    formula: '(Accounts Receivable ÷ Credit Sales) × 365',
    lastCalculated: '2 mins ago',
    trend: [
      { period: 'Apr', value: 64, status: 'orange', benchmark: 45 },
      { period: 'May', value: 74, status: 'red', benchmark: 45 },
      { period: 'Jun', value: 85, status: 'red', benchmark: 45 },
      { period: 'Jul', value: 94, status: 'red', benchmark: 45 },
      { period: 'Aug', value: 103, status: 'red', benchmark: 45 },
      { period: 'Sep', value: 112, status: 'red', benchmark: 45 }
    ],
    guidelines: {
      green: '≤ 45 Days: Healthy turnaround',
      orange: '46 - 70 Days: Collection drift',
      red: '> 70 Days: CRITICAL working capital freeze'
    }
  },
  {
    id: 'v-ind-4',
    code: 'REC-08',
    title: 'Overdue Receivables (> 60 Days)',
    category: 'receivables',
    status: 'red',
    currentValue: 4920000,
    formattedValue: '₹49.2L',
    benchmarkValue: 500000,
    formattedBenchmark: 'Max ₹5.0L',
    unit: 'INR',
    description: 'Gross invoice value aged beyond 60 days past contractual due date.',
    statusSummary: 'CRITICAL: 66.5% of total receivables (₹49.2L of ₹74.0L) are severely overdue.',
    rootCause: 'Three aged OEM invoices (Deccan Heavy Motors ₹26.4L, Meridian Axles ₹14.8L, TorqueForge ₹8.0L).',
    suggestedAction: 'Split recovery: TReDS discount ₹26.4L and issue legal demand on ₹14.8L.',
    impactScore: 98,
    formula: 'Sum(Invoices where OverdueDays > 60)',
    lastCalculated: 'Just now',
    trend: [
      { period: 'Apr', value: 1400000, status: 'orange', benchmark: 500000 },
      { period: 'May', value: 2100000, status: 'red', benchmark: 500000 },
      { period: 'Jun', value: 2850000, status: 'red', benchmark: 500000 },
      { period: 'Jul', value: 3600000, status: 'red', benchmark: 500000 },
      { period: 'Aug', value: 4250000, status: 'red', benchmark: 500000 },
      { period: 'Sep', value: 4920000, status: 'red', benchmark: 500000 }
    ],
    guidelines: {
      green: '≤ ₹5.0L: Controlled aging',
      orange: '₹5.0L - ₹12.0L: Elevated risk',
      red: '> ₹12.0L: CRITICAL liquidity hazard'
    }
  },
  {
    id: 'v-ind-5',
    code: 'CCON-09',
    title: 'Single Client Concentration Risk',
    category: 'receivables',
    status: 'red',
    currentValue: 54.1,
    formattedValue: '54.1%',
    benchmarkValue: 20.0,
    formattedBenchmark: 'Target < 20.0%',
    unit: '%',
    description: 'Share of total open receivables tied to Deccan Heavy Motors Ltd.',
    statusSummary: 'CRITICAL: Single OEM holds 54.1% of open AR with 92-day delinquency.',
    rootCause: 'Excessive credit extension on axle-housing supply contract without letter of credit.',
    suggestedAction: 'Freeze fresh credit dispatches until 50% overdue balance is cleared.',
    impactScore: 93,
    formula: '(Largest Customer AR ÷ Total AR) × 100',
    lastCalculated: '5 mins ago',
    trend: [
      { period: 'Apr', value: 35, status: 'red', benchmark: 20 },
      { period: 'May', value: 40, status: 'red', benchmark: 20 },
      { period: 'Jun', value: 44, status: 'red', benchmark: 20 },
      { period: 'Jul', value: 48, status: 'red', benchmark: 20 },
      { period: 'Aug', value: 51, status: 'red', benchmark: 20 },
      { period: 'Sep', value: 54.1, status: 'red', benchmark: 20 }
    ],
    guidelines: {
      green: '< 20.0%: Diversified ledger',
      orange: '20.0% - 30.0%: Elevated concentration',
      red: '> 30.0%: CRITICAL default contagion risk'
    }
  },
  {
    id: 'v-ind-6',
    code: 'GM-04',
    title: 'Gross Margin Health',
    category: 'profitability',
    status: 'orange',
    currentValue: 16.8,
    formattedValue: '16.8%',
    benchmarkValue: 25.0,
    formattedBenchmark: 'Min 25.0%',
    unit: '%',
    description: 'Gross margin after steel billet, foundry coke, and electricity costs.',
    statusSummary: 'Compressed margin due to unpassed pig-iron price hikes.',
    rootCause: 'Fixed-price annual OEM rate contracts lacking raw material indexation clauses.',
    suggestedAction: 'Invoke commodity surcharge clause in Q4 OEM pricing renewals.',
    impactScore: 79,
    formula: '((Revenue - COGS) ÷ Revenue) × 100',
    lastCalculated: '15 mins ago',
    trend: [
      { period: 'Apr', value: 23.2, status: 'orange', benchmark: 25 },
      { period: 'May', value: 21.8, status: 'orange', benchmark: 25 },
      { period: 'Jun', value: 20.1, status: 'orange', benchmark: 25 },
      { period: 'Jul', value: 18.9, status: 'orange', benchmark: 25 },
      { period: 'Aug', value: 17.5, status: 'orange', benchmark: 25 },
      { period: 'Sep', value: 16.8, status: 'orange', benchmark: 25 }
    ],
    guidelines: {
      green: '≥ 25.0%: Strong margin cushion',
      orange: '15.0% - 24.9%: Margin pressure',
      red: '< 15.0%: Operating loss hazard'
    }
  },
  {
    id: 'v-ind-7',
    code: 'QR-03',
    title: 'Order Backlog Coverage',
    category: 'working_capital',
    status: 'green',
    currentValue: 3.4,
    formattedValue: '3.4x',
    benchmarkValue: 1.5,
    formattedBenchmark: 'Min 1.5x',
    unit: 'Multiple',
    description: 'Confirmed 6-month manufacturing order book relative to quarterly revenue.',
    statusSummary: 'Strong demand book (3.4x); crisis is purely liquidity timing, not order demand.',
    rootCause: 'Healthy export & domestic heavy-axle demand pipeline.',
    suggestedAction: 'Use confirmed order book to secure short-term bank bridge facility.',
    impactScore: 84,
    formula: 'Confirmed Order Backlog ÷ Quarterly Run-Rate Revenue',
    lastCalculated: '20 mins ago',
    trend: [
      { period: 'Apr', value: 2.8, status: 'green', benchmark: 1.5 },
      { period: 'May', value: 2.9, status: 'green', benchmark: 1.5 },
      { period: 'Jun', value: 3.1, status: 'green', benchmark: 1.5 },
      { period: 'Jul', value: 3.2, status: 'green', benchmark: 1.5 },
      { period: 'Aug', value: 3.3, status: 'green', benchmark: 1.5 },
      { period: 'Sep', value: 3.4, status: 'green', benchmark: 1.5 }
    ],
    guidelines: {
      green: '≥ 1.5x: Strong forward revenue visibility',
      orange: '1.0x - 1.49x: Moderate backlog',
      red: '< 1.0x: Demand contraction'
    }
  }
];

const VANGUARD_INVOICES: InvoiceItem[] = [
  {
    id: 'v-inv-401',
    invoiceNumber: 'VFC-2026-041',
    customerName: 'Deccan Heavy Motors Ltd',
    customerTier: 'High Risk',
    amount: 2640000,
    formattedAmount: '₹26.40L',
    issueDate: '2026-05-02',
    dueDate: '2026-06-02',
    overdueDays: 92,
    agingBucket: '>90d',
    status: 'overdue',
    riskStatus: 'red',
    predictedPaymentDate: '2026-10-18',
    probabilityOfDefault: 62,
    suggestedRemedy: 'Immediate TReDS institutional auction or credit freeze + legal demand.',
    actionAvailable: 'trede_discount'
  },
  {
    id: 'v-inv-402',
    invoiceNumber: 'VFC-2026-058',
    customerName: 'Meridian Axles & Drivetrain Co',
    customerTier: 'High Risk',
    amount: 1480000,
    formattedAmount: '₹14.80L',
    issueDate: '2026-05-24',
    dueDate: '2026-06-24',
    overdueDays: 71,
    agingBucket: '61-90d',
    status: 'overdue',
    riskStatus: 'red',
    predictedPaymentDate: '2026-10-05',
    probabilityOfDefault: 44,
    suggestedRemedy: 'Issue statutory MSMED Act Section 16 demand notice with 3x RBI interest clause.',
    actionAvailable: 'draft_notice'
  },
  {
    id: 'v-inv-403',
    invoiceNumber: 'VFC-2026-067',
    customerName: 'TorqueForge Industrial OEM',
    customerTier: 'Standard',
    amount: 800000,
    formattedAmount: '₹8.00L',
    issueDate: '2026-06-01',
    dueDate: '2026-07-02',
    overdueDays: 63,
    agingBucket: '61-90d',
    status: 'disputed',
    riskStatus: 'red',
    predictedPaymentDate: '2026-09-29',
    probabilityOfDefault: 38,
    suggestedRemedy: 'Resolve metallurgical QA sign-off and offer 2.0% prompt settlement discount.',
    actionAvailable: 'offer_discount'
  },
  {
    id: 'v-inv-404',
    invoiceNumber: 'VFC-2026-119',
    customerName: 'Bharat Earthmovers Ancillary',
    customerTier: 'Strategic',
    amount: 2480000,
    formattedAmount: '₹24.80L',
    issueDate: '2026-08-18',
    dueDate: '2026-09-18',
    overdueDays: 0,
    agingBucket: 'Not Due',
    status: 'current',
    riskStatus: 'orange',
    predictedPaymentDate: '2026-09-17',
    probabilityOfDefault: 9,
    suggestedRemedy: 'Offer 2.0% early payment incentive for wire settlement within 48 hours.',
    actionAvailable: 'offer_discount'
  }
];

const VANGUARD_RISKS: RiskSignal[] = [
  {
    id: 'v-risk-1',
    title: 'Imminent 10-Day Payroll & Induction Furnace Power Crunch',
    category: 'Liquidity Emergency',
    status: 'red',
    exposureAmount: 2450000,
    formattedExposure: '₹24.5L Monthly Burn',
    severityScore: 98,
    detectionDate: '2026-09-05',
    triggerCondition: 'Operating cash (₹8.4L) covers only 10 days against ₹24.5L monthly obligations.',
    financialImpact: 'Risk of factory utility disconnection and salary delay within 10 days if ₹20L+ is not unlocked.',
    mitigationStrategy: 'Immediate TReDS discounting of Deccan Heavy Motors (₹26.4L) + 48h rebate on current invoice.',
    automatedWorkflowAvailable: true
  },
  {
    id: 'v-risk-2',
    title: 'Term Loan DSCR Covenant Breach (0.92x vs 1.50x)',
    category: 'Solvency & Debt Covenants',
    status: 'red',
    exposureAmount: 1850000,
    formattedExposure: '₹18.5L Debt Service',
    severityScore: 94,
    detectionDate: '2026-09-04',
    triggerCondition: 'DSCR fell below 1.00x threshold due to 66.5% receivables delinquency.',
    financialImpact: 'Potential credit rating downgrade, 200 bps penal interest, and frozen overdraft limit.',
    mitigationStrategy: 'Submit temporary covenant waiver request alongside signed TReDS settlement schedule.',
    automatedWorkflowAvailable: true
  },
  {
    id: 'v-risk-3',
    title: '92-Day OEM Delinquency Contagion (Deccan Heavy Motors)',
    category: 'Receivables Default Risk',
    status: 'red',
    exposureAmount: 4000000,
    formattedExposure: '₹40.0L Concentration',
    severityScore: 92,
    detectionDate: '2026-09-03',
    triggerCondition: 'Top OEM customer overdue > 90 days representing 54.1% of total ledger.',
    financialImpact: '62% probability of prolonged dispute or partial write-off without statutory escalation.',
    mitigationStrategy: 'Halt further uncollateralized dispatches and execute TReDS/MSMED Section 16 recovery.',
    automatedWorkflowAvailable: true
  }
];

const VANGUARD_ACTIONS: GovernedAction[] = [
  {
    id: 'v-act-1',
    title: 'Emergency TReDS Factoring: Deccan Heavy Motors (VFC-2026-041)',
    description: 'Immediately auction ₹26.40L 92-day overdue invoice on RXIL/TReDS at 9.4% p.a. to unlock ₹25.35L liquid cash within 24 hours.',
    category: 'Liquidity',
    estimatedCashImpact: 2535000,
    formattedCashImpact: '+₹25.35L Immediate Cash',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Extends cash runway from 10 days to 41 days and prevents payroll default.',
    timestamp: '10 mins ago'
  },
  {
    id: 'v-act-2',
    title: 'MSMED Section 16 Statutory Demand: Meridian Axles (₹14.80L)',
    description: 'Dispatch formal statutory recovery notice claiming ₹14.80L overdue 71 days with mandatory 3x RBI bank rate compound interest.',
    category: 'Receivables',
    estimatedCashImpact: 1480000,
    formattedCashImpact: '+₹14.80L Recoverable',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Forces priority buyer settlement and eliminates >60d aging exposure.',
    timestamp: '22 mins ago'
  },
  {
    id: 'v-act-3',
    title: 'Emergency Working Capital Bridge & DSCR Covenant Waiver',
    description: 'Transmit CFO-signed liquidity recovery plan to Lead Consortium Bank to activate ₹15.0L emergency CC bridge and 90-day DSCR waiver.',
    category: 'Liquidity',
    estimatedCashImpact: 1500000,
    formattedCashImpact: '+₹15.00L Credit Buffer',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Neutralizes 0.92x DSCR covenant breach penalty and secures furnace utility cover.',
    timestamp: '38 mins ago'
  },
  {
    id: 'v-act-4',
    title: 'Offer 2.0% Early Settlement Rebate: Bharat Earthmovers',
    description: 'Send 48-hour prompt settlement link on ₹24.80L current invoice (₹49,600 rebate) for immediate RTGS inflow.',
    category: 'Working Capital',
    estimatedCashImpact: 2430400,
    formattedCashImpact: '+₹24.30L Within 48h',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Pulls forward ₹24.30L before mid-month supplier payment deadline.',
    timestamp: '50 mins ago'
  }
];

export const TENANT_VANGUARD: Tenant = normalizeTenantDates({
  id: 'tenant_vanguard',
  name: 'Vanguard Forging & Castings Pvt Ltd',
  slug: 'vanguard-forging',
  cin: 'U27109GJ2017PTC098214 [SIMULATED]',
  industry: 'Heavy Automotive Forgings & Foundry Operations',
  tier: 'Growth MSME',
  currency: 'INR',
  createdAt: '2024-02-05',
  logoColor: 'rose',
  userRole: 'cfo',
  members: [
    {
      id: 'mem-v1',
      userId: 'user-cfo-4',
      email: 'meera.shah@vanguardforging.sim',
      displayName: 'Meera Shah',
      role: 'cfo',
      joinedAt: '2024-02-05',
      status: 'active'
    },
    {
      id: 'mem-v2',
      userId: 'user-analyst-4',
      email: 'treasury@vanguardforging.sim',
      displayName: 'Rohan Desai',
      role: 'analyst',
      joinedAt: '2024-04-12',
      status: 'active'
    }
  ],
  summary: VANGUARD_SUMMARY,
  healthIndicators: VANGUARD_HEALTH_INDICATORS,
  invoices: VANGUARD_INVOICES,
  riskSignals: VANGUARD_RISKS,
  governedActions: VANGUARD_ACTIONS,
  activityLogs: INITIAL_VANGUARD_ACTIVITIES
});

// ---------------------------------------------------------------------------
// TENANT 5: Solaris MedTech Devices Pvt Ltd (CRITICAL Risk - Tender Freeze & FX Squeeze)
// ---------------------------------------------------------------------------
const SOLARIS_SUMMARY: CompanyFinancialSummary = {
  companyName: 'Solaris MedTech Devices Pvt Ltd',
  cin: 'U33110KA2020PTC134905 [SIMULATED]',
  industry: 'Hospital Diagnostics Equipment & Sterile Consumables',
  healthScore: 44,
  previousHealthScore: 59,
  healthScoreTrendPercent: -25.4,
  cashBalance: 1120000, // ₹11.2L
  formattedCashBalance: '₹11.2L',
  cashTrendPercent: -28.5,
  projected30DayCash: 650000, // ₹6.5L
  formatted30DayCash: '₹6.5L',
  projectedCashTrendPercent: -42.0,
  riskLevel: 'CRITICAL',
  riskTrendPercent: 36.8,
  totalReceivables: 8250000,
  formattedTotalReceivables: '₹82.5L',
  receivablesTrendPercent: 21.0,
  overdueReceivables: 4400000, // ₹44.0L
  formattedOverdueReceivables: '₹44.0L',
  overdueTrendPercent: 39.4,
  monthlyBurnRate: 2600000, // ₹26.0L
  burnTrendPercent: 8.9,
  runwayDays: 13,
  runwayTrendDays: -11,
  dso: 104,
  dsoTrendDays: 19,
  dpo: 28,
  workingCapital: 1840000,
  workingCapitalTrendPercent: -29.6,
  aiCfoSummary: 'CRITICAL ALERT: Solaris MedTech faces a 13-day cash runway (₹11.2L) ahead of ₹18.4L unhedged USD sensor import payables due in 12 days, while ₹44.0L remains locked in >60d hospital tender receivables. Immediate MedCare invoice discounting and State Health demand escalation required.',
  lastUpdated: 'Simulated Ledger (Critical Risk)'
};

const SOLARIS_HEALTH_INDICATORS: FinancialHealthIndicator[] = [
  {
    id: 's-ind-1',
    code: 'CR-01',
    title: 'Cash Runway & Liquidity Buffer',
    category: 'liquidity',
    status: 'red',
    currentValue: 13,
    formattedValue: '13 Days',
    benchmarkValue: 45,
    formattedBenchmark: 'Min 45 Days',
    unit: 'Days',
    description: 'Remaining operational cash buffer prior to customs duty & R&D payroll obligations.',
    statusSummary: 'CRITICAL: 13-day runway leaves zero buffer against 12-day USD import LC maturity.',
    rootCause: '₹44.0L trapped in state hospital tender audits while cleanroom operating burn rose to ₹26.0L/mo.',
    suggestedAction: 'Discount MedCare Hospital ₹13.50L invoice immediately via TReDS and defer discretionary capex.',
    impactScore: 97,
    formula: 'Cash Reserves ÷ (Monthly Outflows ÷ 30)',
    lastCalculated: 'Just now',
    trend: [
      { period: 'Apr', value: 41, status: 'orange', benchmark: 45 },
      { period: 'May', value: 35, status: 'orange', benchmark: 45 },
      { period: 'Jun', value: 28, status: 'orange', benchmark: 45 },
      { period: 'Jul', value: 22, status: 'red', benchmark: 45 },
      { period: 'Aug', value: 17, status: 'red', benchmark: 45 },
      { period: 'Sep', value: 13, status: 'red', benchmark: 45 }
    ],
    guidelines: {
      green: '> 45 Days: Robust operational resilience',
      orange: '25 - 45 Days: Moderate buffer',
      red: '< 25 Days: CRITICAL liquidity squeeze'
    }
  },
  {
    id: 's-ind-2',
    code: 'REC-08',
    title: 'Overdue Receivables (> 60 Days)',
    category: 'receivables',
    status: 'red',
    currentValue: 4400000,
    formattedValue: '₹44.0L',
    benchmarkValue: 500000,
    formattedBenchmark: 'Max ₹5.0L',
    unit: 'INR',
    description: 'Hospital & institutional invoices aged past 60 days.',
    statusSummary: 'CRITICAL: ₹44.0L (53.3% of total receivables) stalled across public & private hospital tenders.',
    rootCause: 'State Health Procurement Corp 98-day inspection hold and MedCare administrative backlog.',
    suggestedAction: 'Serve MSMED Act Section 16 notice on State Health tender and factor MedCare on TReDS.',
    impactScore: 95,
    formula: 'Sum(Invoices where OverdueDays > 60)',
    lastCalculated: 'Just now',
    trend: [
      { period: 'Apr', value: 1200000, status: 'orange', benchmark: 500000 },
      { period: 'May', value: 1850000, status: 'red', benchmark: 500000 },
      { period: 'Jun', value: 2450000, status: 'red', benchmark: 500000 },
      { period: 'Jul', value: 3100000, status: 'red', benchmark: 500000 },
      { period: 'Aug', value: 3800000, status: 'red', benchmark: 500000 },
      { period: 'Sep', value: 4400000, status: 'red', benchmark: 500000 }
    ],
    guidelines: {
      green: '≤ ₹5.0L: Healthy collection discipline',
      orange: '₹5.0L - ₹12.0L: Needs attention',
      red: '> ₹12.0L: CRITICAL capital freeze'
    }
  },
  {
    id: 's-ind-3',
    code: 'DSO-05',
    title: 'Days Sales Outstanding (DSO)',
    category: 'receivables',
    status: 'red',
    currentValue: 104,
    formattedValue: '104 Days',
    benchmarkValue: 45,
    formattedBenchmark: 'Target ≤ 45 Days',
    unit: 'Days',
    description: 'Average collection turnaround across hospital procurement contracts.',
    statusSummary: 'CRITICAL: DSO deteriorated to 104 days, creating severe working capital drag.',
    rootCause: 'Long-dated public healthcare billing cycles without milestone mobilization advances.',
    suggestedAction: 'Mandate 30% upfront advance + milestone billing on all new diagnostic unit orders.',
    impactScore: 92,
    formula: '(Accounts Receivable ÷ Credit Sales) × 365',
    lastCalculated: '4 mins ago',
    trend: [
      { period: 'Apr', value: 62, status: 'orange', benchmark: 45 },
      { period: 'May', value: 70, status: 'orange', benchmark: 45 },
      { period: 'Jun', value: 79, status: 'red', benchmark: 45 },
      { period: 'Jul', value: 88, status: 'red', benchmark: 45 },
      { period: 'Aug', value: 96, status: 'red', benchmark: 45 },
      { period: 'Sep', value: 104, status: 'red', benchmark: 45 }
    ],
    guidelines: {
      green: '≤ 45 Days: Healthy turnaround',
      orange: '46 - 70 Days: Collection drift',
      red: '> 70 Days: CRITICAL cash conversion stall'
    }
  },
  {
    id: 's-ind-4',
    code: 'FX-07',
    title: 'Unhedged Import Payable Exposure',
    category: 'supplier_risk',
    status: 'red',
    currentValue: 71.4,
    formattedValue: '71.4%',
    benchmarkValue: 25.0,
    formattedBenchmark: 'Max 25.0%',
    unit: '%',
    description: 'Percentage of USD-denominated optical sensor payables lacking forward FX cover.',
    statusSummary: 'CRITICAL: 71.4% of ₹18.4L USD supplier bill due in 12 days is unhedged.',
    rootCause: 'Rapid expansion of imported ICU monitor assemblies without treasury forward contracts.',
    suggestedAction: 'Execute immediate 30-day USD/INR forward hedge and request 21-day supplier credit extension.',
    impactScore: 91,
    formula: '(Unhedged Foreign Payables ÷ Total Foreign Payables) × 100',
    lastCalculated: '6 mins ago',
    trend: [
      { period: 'Apr', value: 38, status: 'orange', benchmark: 25 },
      { period: 'May', value: 45, status: 'orange', benchmark: 25 },
      { period: 'Jun', value: 52, status: 'red', benchmark: 25 },
      { period: 'Jul', value: 59, status: 'red', benchmark: 25 },
      { period: 'Aug', value: 66, status: 'red', benchmark: 25 },
      { period: 'Sep', value: 71.4, status: 'red', benchmark: 25 }
    ],
    guidelines: {
      green: '≤ 25.0%: Controlled FX exposure',
      orange: '25.1% - 45.0%: Moderate volatility risk',
      red: '> 45.0%: CRITICAL currency shock vulnerability'
    }
  },
  {
    id: 's-ind-5',
    code: 'DSCR-02',
    title: 'Debt Service Coverage Ratio (DSCR)',
    category: 'solvency',
    status: 'orange',
    currentValue: 1.14,
    formattedValue: '1.14x',
    benchmarkValue: 1.5,
    formattedBenchmark: 'Min 1.50x',
    unit: 'Multiple',
    description: 'Operating coverage of cleanroom equipment term-loan obligations.',
    statusSummary: 'Warning: Approaching 1.0x danger floor; covenant review scheduled in 15 days.',
    rootCause: 'Delayed collections reducing realized monthly cash EBITDA.',
    suggestedAction: 'Accelerate ₹18.7L Apollo Diagnostics collection via 1.5% rebate prior to bank review.',
    impactScore: 85,
    formula: 'Net Operating Income ÷ Debt Service Obligations',
    lastCalculated: '12 mins ago',
    trend: [
      { period: 'Apr', value: 1.62, status: 'green', benchmark: 1.5 },
      { period: 'May', value: 1.51, status: 'green', benchmark: 1.5 },
      { period: 'Jun', value: 1.40, status: 'orange', benchmark: 1.5 },
      { period: 'Jul', value: 1.31, status: 'orange', benchmark: 1.5 },
      { period: 'Aug', value: 1.22, status: 'orange', benchmark: 1.5 },
      { period: 'Sep', value: 1.14, status: 'orange', benchmark: 1.5 }
    ],
    guidelines: {
      green: '≥ 1.50x: Safe covenant margin',
      orange: '1.10x - 1.49x: Covenants strained',
      red: '< 1.10x: Default risk'
    }
  },
  {
    id: 's-ind-6',
    code: 'QR-03',
    title: 'Quick Ratio (Acid-Test Liquidity)',
    category: 'liquidity',
    status: 'orange',
    currentValue: 0.94,
    formattedValue: '0.94x',
    benchmarkValue: 1.15,
    formattedBenchmark: 'Min 1.15x',
    unit: 'Multiple',
    description: 'Near-term liquid assets excluding medical inventory divided by current liabilities.',
    statusSummary: 'Sub-1.0x quick liquidity due to heavy imported component inventory hold.',
    rootCause: 'Slow customs clearance and hospital tender installation deferrals.',
    suggestedAction: 'Convert finished ventilator kits into billed dispatches before month end.',
    impactScore: 80,
    formula: '(Cash + Current Receivables) ÷ Current Liabilities',
    lastCalculated: '18 mins ago',
    trend: [
      { period: 'Apr', value: 1.24, status: 'green', benchmark: 1.15 },
      { period: 'May', value: 1.18, status: 'green', benchmark: 1.15 },
      { period: 'Jun', value: 1.11, status: 'orange', benchmark: 1.15 },
      { period: 'Jul', value: 1.05, status: 'orange', benchmark: 1.15 },
      { period: 'Aug', value: 0.99, status: 'orange', benchmark: 1.15 },
      { period: 'Sep', value: 0.94, status: 'orange', benchmark: 1.15 }
    ],
    guidelines: {
      green: '≥ 1.15x: Strong short-term coverage',
      orange: '0.90x - 1.14x: Tight liquidity',
      red: '< 0.90x: Severe short-term deficit'
    }
  },
  {
    id: 's-ind-7',
    code: 'GM-04',
    title: 'Gross Margin Health',
    category: 'profitability',
    status: 'green',
    currentValue: 34.2,
    formattedValue: '34.2%',
    benchmarkValue: 25.0,
    formattedBenchmark: 'Min 25.0%',
    unit: '%',
    description: 'Unit gross margin across diagnostic analyzers and sterile cartridges.',
    statusSummary: 'Strong 34.2% product margin; underlying unit economics remain highly profitable.',
    rootCause: 'High-margin recurring sterile consumable cartridge attach rate.',
    suggestedAction: 'Prioritize recurring consumable accounts with 15-day credit terms.',
    impactScore: 86,
    formula: '((Revenue - COGS) ÷ Revenue) × 100',
    lastCalculated: '25 mins ago',
    trend: [
      { period: 'Apr', value: 32.0, status: 'green', benchmark: 25 },
      { period: 'May', value: 32.5, status: 'green', benchmark: 25 },
      { period: 'Jun', value: 33.1, status: 'green', benchmark: 25 },
      { period: 'Jul', value: 33.4, status: 'green', benchmark: 25 },
      { period: 'Aug', value: 33.9, status: 'green', benchmark: 25 },
      { period: 'Sep', value: 34.2, status: 'green', benchmark: 25 }
    ],
    guidelines: {
      green: '≥ 25.0%: High-margin medtech profile',
      orange: '15.0% - 24.9%: Margin compression',
      red: '< 15.0%: Unsustainable margin'
    }
  }
];

const SOLARIS_INVOICES: InvoiceItem[] = [
  {
    id: 's-inv-501',
    invoiceNumber: 'SMD-2026-033',
    customerName: 'State Health Procurement Corp',
    customerTier: 'High Risk',
    amount: 2250000,
    formattedAmount: '₹22.50L',
    issueDate: '2026-04-26',
    dueDate: '2026-05-26',
    overdueDays: 98,
    agingBucket: '>90d',
    status: 'overdue',
    riskStatus: 'red',
    predictedPaymentDate: '2026-10-20',
    probabilityOfDefault: 58,
    suggestedRemedy: 'Serve formal MSMED Section 16 statutory recovery notice with interest claim.',
    actionAvailable: 'draft_notice'
  },
  {
    id: 's-inv-502',
    invoiceNumber: 'SMD-2026-051',
    customerName: 'MedCare Hospital Network',
    customerTier: 'High Risk',
    amount: 1350000,
    formattedAmount: '₹13.50L',
    issueDate: '2026-05-19',
    dueDate: '2026-06-19',
    overdueDays: 76,
    agingBucket: '61-90d',
    status: 'overdue',
    riskStatus: 'red',
    predictedPaymentDate: '2026-10-02',
    probabilityOfDefault: 41,
    suggestedRemedy: 'Discount immediately on TReDS exchange at 8.9% p.a. to unlock ₹13.10L cash.',
    actionAvailable: 'trede_discount'
  },
  {
    id: 's-inv-503',
    invoiceNumber: 'SMD-2026-062',
    customerName: 'LifeLine Trauma Centers Pvt Ltd',
    customerTier: 'Standard',
    amount: 800000,
    formattedAmount: '₹8.00L',
    issueDate: '2026-05-31',
    dueDate: '2026-06-30',
    overdueDays: 64,
    agingBucket: '61-90d',
    status: 'overdue',
    riskStatus: 'red',
    predictedPaymentDate: '2026-09-28',
    probabilityOfDefault: 32,
    suggestedRemedy: 'Escalate collection or discount via TReDS before USD import LC maturity.',
    actionAvailable: 'trede_discount'
  },
  {
    id: 's-inv-504',
    invoiceNumber: 'SMD-2026-114',
    customerName: 'Apollo Diagnostics Chain',
    customerTier: 'Strategic',
    amount: 1900000,
    formattedAmount: '₹19.00L',
    issueDate: '2026-08-14',
    dueDate: '2026-09-14',
    overdueDays: 0,
    agingBucket: 'Not Due',
    status: 'current',
    riskStatus: 'orange',
    predictedPaymentDate: '2026-09-14',
    probabilityOfDefault: 6,
    suggestedRemedy: 'Offer 1.5% early payment incentive for wire transfer within 72 hours.',
    actionAvailable: 'offer_discount'
  },
  {
    id: 's-inv-505',
    invoiceNumber: 'SMD-2026-122',
    customerName: 'Fortis Clinical Labs Ltd',
    customerTier: 'Strategic',
    amount: 1950000,
    formattedAmount: '₹19.50L',
    issueDate: '2026-08-22',
    dueDate: '2026-09-22',
    overdueDays: 0,
    agingBucket: 'Not Due',
    status: 'current',
    riskStatus: 'green',
    predictedPaymentDate: '2026-09-21',
    probabilityOfDefault: 3,
    suggestedRemedy: 'Standard schedule monitoring; cleanroom consumable supply contract in good standing.'
  }
];

const SOLARIS_RISKS: RiskSignal[] = [
  {
    id: 's-risk-1',
    title: '13-Day Cash Runway vs ₹18.4L USD Import LC Maturity',
    category: 'Liquidity & FX Crisis',
    status: 'red',
    exposureAmount: 1840000,
    formattedExposure: '₹18.4L Import LC Due',
    severityScore: 96,
    detectionDate: '2026-09-05',
    triggerCondition: 'Cash balance (₹11.2L) insufficient to settle ₹18.4L German optical sensor LC due in 12 days.',
    financialImpact: 'Risk of LC devolvement, customs demurrage, and halt of ICU analyzer assembly line.',
    mitigationStrategy: 'Immediate TReDS discounting of MedCare (₹13.1L) + 1.5% prompt rebate to Apollo Diagnostics.',
    automatedWorkflowAvailable: true
  },
  {
    id: 's-risk-2',
    title: '98-Day Public Tender Freeze (State Health Procurement Corp)',
    category: 'Receivables Delinquency',
    status: 'red',
    exposureAmount: 2250000,
    formattedExposure: '₹22.5L Overdue > 90d',
    severityScore: 93,
    detectionDate: '2026-09-04',
    triggerCondition: 'Public hospital tender invoice unpaid for 98 days pending departmental sign-off.',
    financialImpact: 'Locks 27.3% of total AR and threatens 1.14x DSCR bank covenant threshold.',
    mitigationStrategy: 'Issue MSMED Section 16 statutory notice and escalate to State Nodal Grievance Cell.',
    automatedWorkflowAvailable: true
  },
  {
    id: 's-risk-3',
    title: '71.4% Unhedged USD Supplier Payable Volatility',
    category: 'Foreign Exchange Risk',
    status: 'red',
    exposureAmount: 1310000,
    formattedExposure: '₹13.1L Unhedged FX',
    severityScore: 89,
    detectionDate: '2026-09-03',
    triggerCondition: 'Unhedged USD/INR payables exceeding 45% policy cap.',
    financialImpact: 'A 2.5% INR depreciation adds ₹46k+ unbudgeted import cost directly to COGS.',
    mitigationStrategy: 'Book 30-day forward cover and defer non-critical R&D lab capex.',
    automatedWorkflowAvailable: true
  }
];

const SOLARIS_ACTIONS: GovernedAction[] = [
  {
    id: 's-act-1',
    title: 'Emergency TReDS Discounting: MedCare Hospital Network (₹13.50L)',
    description: 'Submit 76-day overdue invoice SMD-2026-051 on TReDS exchange at 8.9% p.a. to receive ₹13.10L cash within 24 hours.',
    category: 'Liquidity',
    estimatedCashImpact: 1310000,
    formattedCashImpact: '+₹13.10L Immediate Cash',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Covers USD sensor customs & LC maturity due in 12 days.',
    timestamp: '8 mins ago'
  },
  {
    id: 's-act-2',
    title: 'Statutory Recovery Notice: State Health Procurement Corp (₹22.50L)',
    description: 'Dispatch formal MSMED Act Section 16 demand notice claiming ₹22.50L overdue 98 days plus statutory penal interest.',
    category: 'Receivables',
    estimatedCashImpact: 2250000,
    formattedCashImpact: '+₹22.50L Recoverable',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Triggers mandatory 45-day public sector payment audit clearance.',
    timestamp: '18 mins ago'
  },
  {
    id: 's-act-3',
    title: 'Offer 1.5% Prompt Payment Rebate: Apollo Diagnostics Chain',
    description: 'Transmit 72-hour early settlement link on ₹19.00L current invoice (₹28,500 rebate) for immediate liquidity injection.',
    category: 'Working Capital',
    estimatedCashImpact: 1871500,
    formattedCashImpact: '+₹18.71L Within 72h',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Doubles operating cash runway from 13 to 35 days and protects 1.14x DSCR.',
    timestamp: '30 mins ago'
  },
  {
    id: 's-act-4',
    title: 'Book 30-Day USD/INR Forward Hedge & Freeze Non-Essential Capex',
    description: 'Lock FX forward contract on $22,000 sensor import payable and defer ₹12.0L cleanroom lab expansion.',
    category: 'Payables',
    estimatedCashImpact: 1200000,
    formattedCashImpact: '+₹12.00L Buffer Protected',
    urgency: 'Immediate',
    status: 'pending_approval',
    riskReduction: 'Eliminates unhedged currency shock ahead of import settlement.',
    timestamp: '45 mins ago'
  }
];

export const TENANT_SOLARIS: Tenant = normalizeTenantDates({
  id: 'tenant_solaris',
  name: 'Solaris MedTech Devices Pvt Ltd',
  slug: 'solaris-medtech',
  cin: 'U33110KA2020PTC134905 [SIMULATED]',
  industry: 'Hospital Diagnostics Equipment & Sterile Consumables',
  tier: 'Emerging Enterprise',
  currency: 'INR',
  createdAt: '2024-04-18',
  logoColor: 'purple',
  userRole: 'cfo',
  members: [
    {
      id: 'mem-s1',
      userId: 'user-cfo-5',
      email: 'ananya.rao@solarismedtech.sim',
      displayName: 'Ananya Rao',
      role: 'cfo',
      joinedAt: '2024-04-18',
      status: 'active'
    },
    {
      id: 'mem-s2',
      userId: 'user-analyst-5',
      email: 'treasury@solarismedtech.sim',
      displayName: 'Siddharth Menon',
      role: 'analyst',
      joinedAt: '2024-05-02',
      status: 'active'
    }
  ],
  summary: SOLARIS_SUMMARY,
  healthIndicators: SOLARIS_HEALTH_INDICATORS,
  invoices: SOLARIS_INVOICES,
  riskSignals: SOLARIS_RISKS,
  governedActions: SOLARIS_ACTIONS,
  activityLogs: INITIAL_SOLARIS_ACTIVITIES
});

export const INITIAL_TENANTS: Tenant[] = [
  TENANT_NOVA,
  TENANT_ZENITH,
  TENANT_AEGIS,
  TENANT_VANGUARD,
  TENANT_SOLARIS
];
