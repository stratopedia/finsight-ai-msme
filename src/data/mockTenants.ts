import { Tenant, CompanyFinancialSummary, FinancialHealthIndicator, InvoiceItem, RiskSignal, GovernedAction } from '../types';
import { 
  INITIAL_COMPANY_SUMMARY, 
  INITIAL_HEALTH_INDICATORS, 
  INITIAL_INVOICES, 
  INITIAL_RISK_SIGNALS, 
  INITIAL_GOVERNED_ACTIONS 
} from './mockFinancialData';
import { INITIAL_NOVA_ACTIVITIES, INITIAL_ZENITH_ACTIVITIES } from './mockActivityData';
import syntheticData from './syntheticDataset.json';

// ---------------------------------------------------------------------------
// TENANT 1: Nova Dynamics Industrial Components Pvt Ltd (Baseline MSME)
// ---------------------------------------------------------------------------
export const TENANT_NOVA: Tenant = {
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
};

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

export const TENANT_ZENITH: Tenant = {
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
};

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
    statusSummary: 'Severe collection drag: 44 days over target, tying up ₹28.5L in overdue cash.',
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
    title: 'Client Concentration & Default Exposure',
    category: 'receivables',
    status: 'red',
    currentValue: 46.2,
    formattedValue: '46.2%',
    benchmarkValue: 20.0,
    formattedBenchmark: 'Target < 20.0%',
    unit: '%',
    description: 'Receivables concentration in top distributor (Bharat MegaMart Retail Ltd).',
    statusSummary: 'Extreme default exposure: Bharat MegaMart owes ₹25.0L with 68-day aging.',
    rootCause: 'Single national retail distribution contract expanding without collateral or bank guarantees.',
    suggestedAction: 'Halt further credit dispatches until 50% overdue balance (₹12.5L) is settled.',
    impactScore: 95,
    formula: '(Receivables from Largest Client ÷ Total Receivables) × 100',
    lastCalculated: '5 mins ago',
    trend: [
      { period: 'Apr', value: 31, status: 'orange', benchmark: 20 },
      { period: 'May', value: 36, status: 'orange', benchmark: 20 },
      { period: 'Jun', value: 40, status: 'red', benchmark: 20 },
      { period: 'Jul', value: 43, status: 'red', benchmark: 20 },
      { period: 'Aug', value: 45, status: 'red', benchmark: 20 },
      { period: 'Sep', value: 46.2, status: 'red', benchmark: 20 }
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
    exposureAmount: 2850000,
    formattedExposure: '₹28.5L Overdue Receivables',
    severityScore: 96,
    detectionDate: '2026-09-03',
    triggerCondition: 'Operating cash reserves fallen below 30 days of payroll and refrigeration electricity.',
    financialImpact: 'Risk of facility power cut or payroll delay if ₹15L is not recovered by mid-month.',
    mitigationStrategy: 'Execute multi-invoice TReDS discounting and formal demand notice to Bharat MegaMart.',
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

export const TENANT_AEGIS: Tenant = {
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
};

export const INITIAL_TENANTS: Tenant[] = [
  TENANT_NOVA,
  TENANT_ZENITH,
  TENANT_AEGIS
];
