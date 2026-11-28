/**
 * FinSight AI - Deterministic Financial Dataset & Indicators
 * Nova Dynamics Industrial Components Pvt Ltd (Strictly Synthetic Demo Entity)
 * 
 * DISCLAIMER: All company names, customer accounts, and financial figures in this file 
 * are entirely fictitious and synthetic. This is not real-time or live production financial data.
 */

import { 
  CompanyFinancialSummary, 
  FinancialHealthIndicator, 
  InvoiceItem, 
  CashForecastPoint, 
  RiskSignal, 
  GovernedAction 
} from '../types';
import syntheticData from './syntheticDataset.json';
import {
  getForecastDateStr,
  getNextMonthName,
  normalizeForecastDates,
  normalizeIndicatorDates,
  normalizeInvoiceDates,
  normalizeRiskSignalDates
} from '../utils/dateAnchor';

const FALLBACK_COMPANY_SUMMARY: CompanyFinancialSummary = {
  companyName: "Nova Dynamics Industrial Components Pvt Ltd",
  cin: "U29253MH2018PTC304891 [SIMULATED]",
  industry: "Light Industrial Engineering & Components (Simulated)",
  healthScore: 86,
  previousHealthScore: 82,
  healthScoreTrendPercent: 4.9,
  cashBalance: 4250000,
  formattedCashBalance: "₹42.5L",
  cashTrendPercent: 2.4,
  projected30DayCash: 7010000,
  formatted30DayCash: "₹70.1L",
  projectedCashTrendPercent: 14.2,
  riskLevel: "LOW",
  riskTrendPercent: -12.5,
  totalReceivables: 6200000,
  formattedTotalReceivables: "₹62.0L",
  receivablesTrendPercent: 3.1,
  overdueReceivables: 1450000,
  formattedOverdueReceivables: "₹14.5L",
  overdueTrendPercent: -6.8,
  monthlyBurnRate: 1850000,
  burnTrendPercent: -1.5,
  runwayDays: 69,
  runwayTrendDays: 8,
  dso: 68,
  dsoTrendDays: -4,
  dpo: 44,
  workingCapital: 8850000,
  workingCapitalTrendPercent: 4.2,
  aiCfoSummary: "Overdue receivables of ₹14.5L out of total outstanding ₹62.0L are currently the main drivers in Nova Dynamics Industrial Components Pvt Ltd's synthetic profile. Operating cash reserves remain healthy at ₹42.5L with strong debt coverage.",
  lastUpdated: "Simulated Ledger (Non-Live Data)"
};

export const INITIAL_COMPANY_SUMMARY: CompanyFinancialSummary = 
  (syntheticData?.nova?.summary as unknown as CompanyFinancialSummary) || FALLBACK_COMPANY_SUMMARY;

const RAW_HEALTH_INDICATORS: FinancialHealthIndicator[] = [
  // GREEN (GOOD)
  {
    id: "ind-1",
    code: "CR-01",
    title: "Cash Runway & Liquidity Buffer",
    category: "liquidity",
    status: "green",
    currentValue: 69,
    formattedValue: "69 Days",
    benchmarkValue: 45,
    formattedBenchmark: "Min 45 Days",
    unit: "Days",
    description: "Number of operational days the enterprise can sustain without additional incoming revenue.",
    statusSummary: "Strong liquid cushion above standard manufacturing MSME threshold (45 days).",
    rootCause: "Healthy current reserves of ₹42.5L paired with steady dispatch order completions.",
    suggestedAction: "Maintain minimum ₹30L liquid cash reserve while channeling excess into short-term liquid yield.",
    impactScore: 92,
    formula: "Current Cash Reserves ÷ (Monthly Operating Outflows ÷ 30)",
    lastCalculated: "2 mins ago",
    trend: [
      { period: "Apr", value: 52, status: "green", benchmark: 45 },
      { period: "May", value: 58, status: "green", benchmark: 45 },
      { period: "Jun", value: 61, status: "green", benchmark: 45 },
      { period: "Jul", value: 64, status: "green", benchmark: 45 },
      { period: "Aug", value: 67, status: "green", benchmark: 45 },
      { period: "Sep", value: 69, status: "green", benchmark: 45 }
    ],
    guidelines: {
      green: "> 45 Days: Robust operational resilience against payment delays",
      orange: "25 - 45 Days: Moderate buffer, vulnerable to single large client delay",
      red: "< 25 Days: Critical danger of payroll or vendor payment default"
    }
  },
  {
    id: "ind-2",
    code: "DSCR-02",
    title: "Debt Service Coverage Ratio (DSCR)",
    category: "solvency",
    status: "green",
    currentValue: 2.85,
    formattedValue: "2.85x",
    benchmarkValue: 1.5,
    formattedBenchmark: "Min 1.50x",
    unit: "Multiple",
    description: "Measures ability to use operating income to repay all debt obligations including term loans and interest.",
    statusSummary: "Exceptional debt coverage capability; bank covenants comfortably met.",
    rootCause: "Disciplined equipment capex financing with low floating interest exposure.",
    suggestedAction: "Pre-approved working capital credit line (₹25L) available for drawdown if receivables stretch.",
    impactScore: 95,
    formula: "Net Operating Income ÷ Total Debt Service Obligations",
    lastCalculated: "15 mins ago",
    trend: [
      { period: "Apr", value: 2.40, status: "green", benchmark: 1.5 },
      { period: "May", value: 2.55, status: "green", benchmark: 1.5 },
      { period: "Jun", value: 2.65, status: "green", benchmark: 1.5 },
      { period: "Jul", value: 2.72, status: "green", benchmark: 1.5 },
      { period: "Aug", value: 2.80, status: "green", benchmark: 1.5 },
      { period: "Sep", value: 2.85, status: "green", benchmark: 1.5 }
    ],
    guidelines: {
      green: "> 1.75x: Excellent solvency, strong credit rating profile",
      orange: "1.20x - 1.75x: Acceptable but requires close cash-flow monitoring",
      red: "< 1.20x: Immediate covenant violation and default hazard"
    }
  },
  {
    id: "ind-3",
    code: "QR-03",
    title: "Quick Acid-Test Ratio",
    category: "liquidity",
    status: "green",
    currentValue: 1.62,
    formattedValue: "1.62",
    benchmarkValue: 1.10,
    formattedBenchmark: "Target 1.10",
    unit: "Ratio",
    description: "Evaluates immediate short-term liquidity excluding illiquid raw inventory.",
    statusSummary: "High ability to settle short-term obligations without liquidating physical stock.",
    rootCause: "High proportion of liquid bank deposits relative to immediate 30-day payables.",
    suggestedAction: "Maintain current supplier settlement cadence to capture 1.5% early payment cash rebates.",
    impactScore: 88,
    formula: "(Cash + Marketable Securities + Current Receivables) ÷ Current Liabilities",
    lastCalculated: "10 mins ago",
    trend: [
      { period: "Apr", value: 1.35, status: "green", benchmark: 1.1 },
      { period: "May", value: 1.42, status: "green", benchmark: 1.1 },
      { period: "Jun", value: 1.50, status: "green", benchmark: 1.1 },
      { period: "Jul", value: 1.55, status: "green", benchmark: 1.1 },
      { period: "Aug", value: 1.58, status: "green", benchmark: 1.1 },
      { period: "Sep", value: 1.62, status: "green", benchmark: 1.1 }
    ],
    guidelines: {
      green: "> 1.20: Fully covered instant liquidity",
      orange: "0.90 - 1.20: Tight liquidity; dependent on daily receivables collection",
      red: "< 0.90: Insolvency warning on immediate liabilities"
    }
  },
  {
    id: "ind-4",
    code: "GPM-04",
    title: "Gross Profit Margin Stability",
    category: "profitability",
    status: "green",
    currentValue: 29.4,
    formattedValue: "29.4%",
    benchmarkValue: 25.0,
    formattedBenchmark: "Target 25.0%",
    unit: "%",
    description: "Profit retention after direct cost of goods sold (COGS) and manufacturing labor.",
    statusSummary: "Healthy margin retention driven by high-precision CNC component batches.",
    rootCause: "Optimized tool wear cycles and selective batch pricing for precision aerospace brackets.",
    suggestedAction: "Hedge aluminum and alloy billet contracts ahead of Q4 procurement cycle.",
    impactScore: 84,
    formula: "((Total Revenue - COGS) ÷ Total Revenue) × 100",
    lastCalculated: "1 hour ago",
    trend: [
      { period: "Apr", value: 27.8, status: "green", benchmark: 25 },
      { period: "May", value: 28.2, status: "green", benchmark: 25 },
      { period: "Jun", value: 28.6, status: "green", benchmark: 25 },
      { period: "Jul", value: 28.9, status: "green", benchmark: 25 },
      { period: "Aug", value: 29.1, status: "green", benchmark: 25 },
      { period: "Sep", value: 29.4, status: "green", benchmark: 25 }
    ],
    guidelines: {
      green: "> 26.0%: Healthy manufacturing margin spread",
      orange: "18.0% - 26.0%: Margin compression from raw material inflation",
      red: "< 18.0%: Operating below sustainable unit economics"
    }
  },

  // ORANGE (NEEDS ATTENTION)
  {
    id: "ind-5",
    code: "DSO-05",
    title: "Days Sales Outstanding (DSO)",
    category: "receivables",
    status: "orange",
    currentValue: 68,
    formattedValue: "68 Days",
    benchmarkValue: 45,
    formattedBenchmark: "Target ≤ 45 Days",
    unit: "Days",
    description: "Average number of days taken to collect payment after an invoice is issued.",
    statusSummary: "Extended collection cycle exceeding targeted 45-day MSME industry norm by 23 days.",
    rootCause: "Delayed approvals in Tier-1 automotive client purchase verification workflows.",
    suggestedAction: "Trigger automated AI reminder letters with 1.25% early settlement discount incentive.",
    impactScore: 72,
    formula: "(Total Accounts Receivable ÷ Total Credit Sales) × Number of Days",
    lastCalculated: "5 mins ago",
    trend: [
      { period: "Apr", value: 48, status: "green", benchmark: 45 },
      { period: "May", value: 52, status: "orange", benchmark: 45 },
      { period: "Jun", value: 57, status: "orange", benchmark: 45 },
      { period: "Jul", value: 62, status: "orange", benchmark: 45 },
      { period: "Aug", value: 65, status: "orange", benchmark: 45 },
      { period: "Sep", value: 68, status: "orange", benchmark: 45 }
    ],
    guidelines: {
      green: "≤ 45 Days: Efficient credit collection cycle",
      orange: "46 - 70 Days: Collection drift leading to working capital friction",
      red: "> 70 Days: Dangerous capital blockage and high bad-debt writeoff risk"
    }
  },
  {
    id: "ind-6",
    code: "SC-06",
    title: "Supplier Dependency Concentration",
    category: "supplier_risk",
    status: "orange",
    currentValue: 48.5,
    formattedValue: "48.5%",
    benchmarkValue: 30.0,
    formattedBenchmark: "Target < 30.0%",
    unit: "%",
    description: "Share of total raw material procurement concentrated in top 2 primary vendors.",
    statusSummary: "Moderate supply chain vulnerability; high leverage held by single metal alloy supplier.",
    rootCause: "Exclusive procurement of high-grade EN24 alloy from ForgeTech Metal Syndicate (synthetic vendor).",
    suggestedAction: "Onboard secondary certified foundry in Western cluster to diversify delivery commitments.",
    impactScore: 68,
    formula: "(Top 2 Vendors Spend ÷ Total Vendor Spend) × 100",
    lastCalculated: "20 mins ago",
    trend: [
      { period: "Apr", value: 34.0, status: "orange", benchmark: 30 },
      { period: "May", value: 38.2, status: "orange", benchmark: 30 },
      { period: "Jun", value: 42.1, status: "orange", benchmark: 30 },
      { period: "Jul", value: 45.0, status: "orange", benchmark: 30 },
      { period: "Aug", value: 47.2, status: "orange", benchmark: 30 },
      { period: "Sep", value: 48.5, status: "orange", benchmark: 30 }
    ],
    guidelines: {
      green: "< 30.0%: Well-diversified vendor ecosystem",
      orange: "30.0% - 50.0%: Moderate pricing & delivery disruption exposure",
      red: "> 50.0%: Severe supply chain single-point-of-failure risk"
    }
  },
  {
    id: "ind-7",
    code: "CCC-07",
    title: "Cash Conversion Cycle (CCC)",
    category: "working_capital",
    status: "orange",
    currentValue: 56,
    formattedValue: "56 Days",
    benchmarkValue: 35,
    formattedBenchmark: "Target ≤ 35 Days",
    unit: "Days",
    description: "Time required to convert raw materials investments back into cash from sales.",
    statusSummary: "21 days slower than ideal due to combination of DSO stretch and inventory holding.",
    rootCause: "Buffer stock holding in semi-finished CNC valve bodies awaiting client batch release.",
    suggestedAction: "Implement Just-In-Time (JIT) dispatch scheduling with tier-1 OEM clients.",
    impactScore: 70,
    formula: "DIO (Days Inventory) + DSO (Days Sales) - DPO (Days Payable)",
    lastCalculated: "12 mins ago",
    trend: [
      { period: "Apr", value: 41, status: "orange", benchmark: 35 },
      { period: "May", value: 44, status: "orange", benchmark: 35 },
      { period: "Jun", value: 48, status: "orange", benchmark: 35 },
      { period: "Jul", value: 51, status: "orange", benchmark: 35 },
      { period: "Aug", value: 54, status: "orange", benchmark: 35 },
      { period: "Sep", value: 56, status: "orange", benchmark: 35 }
    ],
    guidelines: {
      green: "≤ 35 Days: High working capital velocity",
      orange: "36 - 60 Days: Elevated working capital financing requirements",
      red: "> 60 Days: Severe cash trap in operational cycle"
    }
  },

  // RED (CRITICAL - NEEDS IMMEDIATE ATTENTION)
  {
    id: "ind-8",
    code: "REC-08",
    title: "Overdue Receivables & > 60 Days Aging",
    category: "receivables",
    status: "red",
    currentValue: 7390000,
    formattedValue: "₹73.90L",
    benchmarkValue: 1500000,
    formattedBenchmark: "Threshold < ₹15.0L",
    unit: "INR",
    description: "Total value of unpaid overdue invoices across all aging buckets, including >60d delinquent accounts.",
    statusSummary: "CRITICAL: ₹73.90L overdue across 13 invoices (46.0% of ₹1.61 Cr total AR), including ₹10.90L aged >60 days.",
    rootCause: "Synthetic accounts (Vortex Dynamics ₹24.00L, Titan Heavy ₹6.20L, AeroFluidics ₹7.80L) delaying scheduled settlements.",
    suggestedAction: "Execute TReDS invoice discounting for Vortex Dynamics (₹9.80L) and issue statutory notices for >60d accounts.",
    impactScore: 98,
    formula: "Sum of all unpaid overdue invoices past contractual due date",
    lastCalculated: "Just now",
    trend: [
      { period: "Apr", value: 2420000, status: "orange", benchmark: 1500000 },
      { period: "May", value: 3680000, status: "orange", benchmark: 1500000 },
      { period: "Jun", value: 4920000, status: "red", benchmark: 1500000 },
      { period: "Jul", value: 5850000, status: "red", benchmark: 1500000 },
      { period: "Aug", value: 6620000, status: "red", benchmark: 1500000 },
      { period: "Sep", value: 7390000, status: "red", benchmark: 1500000 }
    ],
    guidelines: {
      green: "< ₹15.0L: Normal operational friction (<10% of AR)",
      orange: "₹15.0L - ₹35.0L: Elevated liquidity drag (10% - 22% of AR)",
      red: "> ₹35.0L: CRITICAL working capital blockage (>22% of AR)"
    }
  },
  {
    id: "ind-9",
    code: "CCON-09",
    title: "Overdue Concentration & Default Exposure",
    category: "receivables",
    status: "red",
    currentValue: 32.5,
    formattedValue: "32.5%",
    benchmarkValue: 20.0,
    formattedBenchmark: "Target < 20.0%",
    unit: "%",
    description: "Share of overdue receivables concentrated in single anchor customer (Vortex Dynamics Automotive Ltd).",
    statusSummary: "CRITICAL: Vortex Dynamics holds ₹24.00L across 3 overdue invoices (32.5% of overdue AR).",
    rootCause: "High dependence on single synthetic automotive assembly line contract.",
    suggestedAction: "Institute credit insurance protection on Vortex orders and cap forward open credit at ₹15L.",
    impactScore: 94,
    formula: "(Overdue Receivables from Largest Client ÷ Total Overdue Receivables) × 100",
    lastCalculated: "Just now",
    trend: [
      { period: "Apr", value: 21.5, status: "orange", benchmark: 20 },
      { period: "May", value: 24.8, status: "orange", benchmark: 20 },
      { period: "Jun", value: 27.2, status: "orange", benchmark: 20 },
      { period: "Jul", value: 29.5, status: "orange", benchmark: 20 },
      { period: "Aug", value: 31.1, status: "red", benchmark: 20 },
      { period: "Sep", value: 32.5, status: "red", benchmark: 20 }
    ],
    guidelines: {
      green: "< 20.0%: Balanced customer portfolio risk",
      orange: "20.0% - 30.0%: Moderate single-account dependency",
      red: "> 30.0%: CRITICAL default exposure if anchor client faces distress"
    }
  }
];

export const INITIAL_HEALTH_INDICATORS: FinancialHealthIndicator[] = normalizeIndicatorDates(RAW_HEALTH_INDICATORS);

const FALLBACK_INVOICES: InvoiceItem[] = [
  {
    id: "inv-101",
    invoiceNumber: "INV-2026-089",
    customerName: "Vortex Dynamics Automotive Ltd",
    customerTier: "High Risk",
    amount: 980000,
    formattedAmount: "₹9.80L",
    issueDate: "2026-06-15",
    dueDate: "2026-07-15",
    overdueDays: 49,
    agingBucket: "31-60d",
    status: "overdue",
    riskStatus: "red",
    predictedPaymentDate: "2026-09-24",
    probabilityOfDefault: 32,
    suggestedRemedy: "Discount via TReDS platform at 8.5% p.a. to release ₹9.52L instantly.",
    actionAvailable: "trede_discount"
  },
  {
    id: "inv-102",
    invoiceNumber: "INV-2026-074",
    customerName: "AeroFluidics Motion Systems Ltd",
    customerTier: "Standard",
    amount: 470000,
    formattedAmount: "₹4.70L",
    issueDate: "2026-05-20",
    dueDate: "2026-06-20",
    overdueDays: 74,
    agingBucket: "61-90d",
    status: "overdue",
    riskStatus: "red",
    predictedPaymentDate: "2026-09-18",
    probabilityOfDefault: 28,
    suggestedRemedy: "Send CFO-level formal legal notice & offer 1.5% prompt settlement rebate.",
    actionAvailable: "draft_notice"
  },
  {
    id: "inv-103",
    invoiceNumber: "INV-2026-112",
    customerName: "PulseDrive Transmissions Ltd",
    customerTier: "Key Account",
    amount: 1420000,
    formattedAmount: "₹14.20L",
    issueDate: "2026-08-01",
    dueDate: "2026-08-31",
    overdueDays: 2,
    agingBucket: "<30d",
    status: "overdue",
    riskStatus: "orange",
    predictedPaymentDate: "2026-09-08",
    probabilityOfDefault: 8,
    suggestedRemedy: "Dispatch polite automated WhatsApp & email payment verification.",
    actionAvailable: "offer_discount"
  },
  {
    id: "inv-104",
    invoiceNumber: "INV-2026-128",
    customerName: "Orion Aero Systems Ltd",
    customerTier: "Strategic",
    amount: 1850000,
    formattedAmount: "₹18.50L",
    issueDate: "2026-08-15",
    dueDate: "2026-09-15",
    overdueDays: 0,
    agingBucket: "Not Due",
    status: "current",
    riskStatus: "green",
    predictedPaymentDate: "2026-09-14",
    probabilityOfDefault: 2,
    suggestedRemedy: "Standard processing; excellent 100% on-time payment track record."
  },
  {
    id: "inv-105",
    invoiceNumber: "INV-2026-135",
    customerName: "Crestline Gear Works Ltd",
    customerTier: "Standard",
    amount: 780000,
    formattedAmount: "₹7.80L",
    issueDate: "2026-08-22",
    dueDate: "2026-09-22",
    overdueDays: 0,
    agingBucket: "Not Due",
    status: "current",
    riskStatus: "green",
    predictedPaymentDate: "2026-09-20",
    probabilityOfDefault: 4,
    suggestedRemedy: "Standard monitoring."
  },
  {
    id: "inv-106",
    invoiceNumber: "INV-2026-140",
    customerName: "Sterling Tooling Technologies Ltd",
    customerTier: "Standard",
    amount: 700000,
    formattedAmount: "₹7.00L",
    issueDate: "2026-08-28",
    dueDate: "2026-09-28",
    overdueDays: 0,
    agingBucket: "Not Due",
    status: "current",
    riskStatus: "green",
    predictedPaymentDate: "2026-09-27",
    probabilityOfDefault: 5,
    suggestedRemedy: "Standard monitoring."
  }
];

export const INITIAL_INVOICES: InvoiceItem[] = normalizeInvoiceDates(
  (syntheticData?.nova?.invoices as unknown as InvoiceItem[]) || FALLBACK_INVOICES
);

const RAW_RISK_SIGNALS: RiskSignal[] = [
  {
    id: "risk-1",
    title: "Overdue Receivables Working Capital Trap",
    category: "Receivables & Liquidity",
    status: "red",
    exposureAmount: 7390000,
    formattedExposure: "₹73.90L",
    severityScore: 92,
    detectionDate: "2026-09-02",
    triggerCondition: "Total overdue invoices (₹73.90L, including ₹10.90L >60d) exceed threshold",
    financialImpact: "Stretches cash conversion cycle by 21 days, tying up 46.0% of total ₹1.61 Cr receivables.",
    mitigationStrategy: "Execute TReDS invoice discounting for Vortex Dynamics (₹9.80L) and issue statutory notices for >60d accounts.",
    automatedWorkflowAvailable: true
  },
  {
    id: "risk-2",
    title: "Customer Concentration Default Exposure",
    category: "Customer Portfolio",
    status: "red",
    exposureAmount: 2400000,
    formattedExposure: "₹24.0L",
    severityScore: 88,
    detectionDate: "2026-09-01",
    triggerCondition: "Single client represents 32.5% of overdue receivables across 3 delayed invoices",
    financialImpact: "Single point of failure: Further delay in Vortex Dynamics ₹24.0L overdue balance compresses liquid runway.",
    mitigationStrategy: `Cap open credit to ₹15L and mandate 30% advance on upcoming ${getNextMonthName()} production runs.`,
    automatedWorkflowAvailable: true
  },
  {
    id: "risk-3",
    title: "Vendor Single-Source Price Volatility",
    category: "Supplier & COGS",
    status: "orange",
    exposureAmount: 850000,
    formattedExposure: "₹8.5L",
    severityScore: 64,
    detectionDate: "2026-08-28",
    triggerCondition: "48.5% of raw alloy spend concentrated with ForgeTech Metal Syndicate",
    financialImpact: "Projected 5% metal surcharge would erode gross margin from 29.4% down to 26.8%.",
    mitigationStrategy: "Issue dual-sourcing RFQ to Western cluster to secure competitive quarterly rate lock.",
    automatedWorkflowAvailable: true
  },
  {
    id: "risk-4",
    title: "Inventory Holding & Work-in-Progress Buildup",
    category: "Working Capital",
    status: "orange",
    exposureAmount: 1120000,
    formattedExposure: "₹11.2L",
    severityScore: 58,
    detectionDate: "2026-08-25",
    triggerCondition: "CNC finished parts stock aging beyond 35 days",
    financialImpact: "Ties up ₹11.2L in warehouse storage and insurance carrying costs.",
    mitigationStrategy: "Accelerate OEM dispatch inspection and adopt Pull-based production triggers.",
    automatedWorkflowAvailable: false
  },
  {
    id: "risk-5",
    title: "Debt Service & Interest Coverage Safety Margin",
    category: "Solvency & Bank Covenants",
    status: "green",
    exposureAmount: 0,
    formattedExposure: "₹0 (Safe)",
    severityScore: 12,
    detectionDate: "2026-09-01",
    triggerCondition: "DSCR remains well above 1.75x covenant (Currently 2.85x)",
    financialImpact: "No breach hazard; positive credit rating allows negotiating 25 bps lower interest on term loan.",
    mitigationStrategy: "Maintain debt schedule; consider retiring high-cost vehicle loans early.",
    automatedWorkflowAvailable: false
  }
];

export const INITIAL_RISK_SIGNALS: RiskSignal[] = normalizeRiskSignalDates(RAW_RISK_SIGNALS);

export const INITIAL_GOVERNED_ACTIONS: GovernedAction[] = [
  {
    id: "act-1",
    title: "TReDS Invoice Discounting for Vortex Dynamics Invoices",
    description: "Submit ₹9.80L Vortex Dynamics invoice (INV-2026-089) for instant auction on TReDS at competitive 8.2% p.a. rate.",
    category: "Liquidity",
    estimatedCashImpact: 955000,
    formattedCashImpact: "+₹9.55L Liquid Cash",
    urgency: "Immediate",
    status: "pending_approval",
    riskReduction: "Reduces overdue receivables by 67.5% and prevents cash runway drop.",
    timestamp: "10 mins ago"
  },
  {
    id: "act-2",
    title: "CFO Formal Demand Notice to AeroFluidics Motion Systems",
    description: "Issue AI-drafted statutory demand letter citing MSME Development Act (45-day payment statutory clause + 1.5% interest).",
    category: "Receivables",
    estimatedCashImpact: 470000,
    formattedCashImpact: "+₹4.70L Recoverable",
    urgency: "Immediate",
    status: "pending_approval",
    riskReduction: "Accelerates recovery of 74-day overdue balance before Q3 closing.",
    timestamp: "25 mins ago"
  },
  {
    id: "act-3",
    title: "Dynamic Early Settlement 1.25% Rebate Offer to PulseDrive Transmissions",
    description: "Send automated incentive portal link offering ₹17,750 rebate if payment of ₹14.20L is executed within 72 hours.",
    category: "Working Capital",
    estimatedCashImpact: 1402250,
    formattedCashImpact: "+₹14.02L within 72h",
    urgency: "Within 48h",
    status: "approved",
    riskReduction: "Shortens DSO from 68 to 59 days.",
    timestamp: "2 hours ago"
  }
];

export const GENERATE_CASH_FORECAST = (delayFactor = 0, priceHike = 0, capex = 0): CashForecastPoint[] => {
  const points: CashForecastPoint[] = [];
  const baseStartCash = INITIAL_COMPANY_SUMMARY.cashBalance;
  let currentCash = baseStartCash;
  let simCash = baseStartCash - (capex * 100000);

  const rawForecast = syntheticData?.nova?.cashForecast;
  if (rawForecast && Array.isArray(rawForecast) && rawForecast.length > 0) {
    let runningSimCash = simCash;
    return normalizeForecastDates(
      rawForecast.map((pt) => {
        let simInflow = pt.inflow;
        if (pt.day >= 15 && delayFactor > 0) {
          simInflow = simInflow * (1 - (delayFactor / 100));
        }
        const simOutflow = pt.outflow * (1 + (priceHike / 100));
        const simNet = simInflow - simOutflow;
        runningSimCash += simNet;

        let status: 'green' | 'orange' | 'red' = 'green';
        if (pt.projectedCash < 2500000) status = 'red';
        else if (pt.projectedCash < 4000000) status = 'orange';

        return {
          day: pt.day,
          dateStr: pt.dateStr,
          label: pt.label,
          projectedCash: pt.projectedCash,
          baselineCash: pt.baselineCash,
          simulatedCash: Math.round(runningSimCash),
          inflow: pt.inflow,
          outflow: pt.outflow,
          netFlow: pt.netFlow,
          eventTitle: pt.eventTitle || undefined,
          riskStatus: status
        };
      })
    );
  }

  const dates = [
    { day: 1, dateStr: getForecastDateStr(1), label: "Day 1", inflow: 150000, outflow: 80000, event: "Simulated Daily Operations" },
    { day: 5, dateStr: getForecastDateStr(5), label: "Day 5", inflow: 420000, outflow: 310000, event: "Orion Partial Release" },
    { day: 10, dateStr: getForecastDateStr(10), label: "Day 10", inflow: 1420000, outflow: 950000, event: "PulseDrive Settlement & Payroll Advance" },
    { day: 15, dateStr: getForecastDateStr(15), label: "Day 15", inflow: 1850000, outflow: 1200000, event: "Orion Main Settlement" },
    { day: 20, dateStr: getForecastDateStr(20), label: "Day 20", inflow: 780000, outflow: 650000, event: "Crestline Gear Settlement" },
    { day: 25, dateStr: getForecastDateStr(25), label: "Day 25", inflow: 980000, outflow: 890000, event: "Vortex Expected Settlement" },
    { day: 30, dateStr: getForecastDateStr(30), label: "Day 30", inflow: 1100000, outflow: 750000, event: "Simulated Month End Cycle" }
  ];

  dates.forEach((d) => {
    const net = d.inflow - d.outflow;
    currentCash += net;

    // Simulation adjustments
    let simInflow = d.inflow;
    if (d.day >= 20 && delayFactor > 0) {
      simInflow = simInflow * (1 - (delayFactor / 100));
    }
    let simOutflow = d.outflow * (1 + (priceHike / 100));
    const simNet = simInflow - simOutflow;
    simCash += simNet;

    let status: 'green' | 'orange' | 'red' = 'green';
    if (currentCash < 2500000) status = 'red';
    else if (currentCash < 4000000) status = 'orange';

    points.push({
      day: d.day,
      dateStr: d.dateStr,
      label: d.label,
      projectedCash: currentCash,
      baselineCash: currentCash,
      simulatedCash: simCash,
      inflow: d.inflow,
      outflow: d.outflow,
      netFlow: net,
      eventTitle: d.event,
      riskStatus: status
    });
  });

  return points;
};

export const GENERATE_TENANT_CASH_FORECAST = (
  summary: CompanyFinancialSummary
): CashForecastPoint[] => {
  if (summary.companyName.includes('Nova Dynamics')) {
    return GENERATE_CASH_FORECAST();
  }

  const startCash = summary.cashBalance;
  const endCash = summary.projected30DayCash;
  const netDelta30d = endCash - startCash;
  const milestones = [
    { day: 1, dateStr: getForecastDateStr(1), label: 'Day 1', share: 0.0, event: 'Opening Operating Balance' },
    { day: 5, dateStr: getForecastDateStr(5), label: 'Day 5', share: 0.14, event: 'Vendor Raw Material Outflow' },
    { day: 10, dateStr: getForecastDateStr(10), label: 'Day 10', share: 0.28, event: 'Payroll & Statutory Deductions' },
    { day: 15, dateStr: getForecastDateStr(15), label: 'Day 15', share: 0.48, event: 'Mid-Month Receivables Settlement' },
    { day: 20, dateStr: getForecastDateStr(20), label: 'Day 20', share: 0.65, event: 'Utility, Logistics & Debt Service' },
    { day: 25, dateStr: getForecastDateStr(25), label: 'Day 25', share: 0.84, event: 'Key Account Collection Milestone' },
    { day: 30, dateStr: getForecastDateStr(30), label: 'Day 30', share: 1.0, event: '30-Day Ending Cash Position' }
  ];

  let prevCash = startCash;
  return milestones.map((m, idx) => {
    const projectedCash = Math.round(
      startCash + netDelta30d * m.share + (idx === 2 || idx === 4 ? -Math.round(summary.monthlyBurnRate * 0.08) : 0)
    );
    const clampedCash = Math.max(0, idx === milestones.length - 1 ? endCash : projectedCash);
    const netFlow = idx === 0 ? 0 : clampedCash - prevCash;
    const baseOutflow = Math.round(summary.monthlyBurnRate / 6);
    const inflow = netFlow >= 0 ? baseOutflow + netFlow : Math.max(0, baseOutflow + netFlow);
    const outflow = inflow - netFlow;
    prevCash = clampedCash;

    let riskStatus: 'green' | 'orange' | 'red' = 'green';
    if (clampedCash < 1500000 || summary.riskLevel === 'CRITICAL') riskStatus = 'red';
    else if (clampedCash < 2800000 || summary.riskLevel === 'HIGH') riskStatus = 'orange';

    return {
      day: m.day,
      dateStr: m.dateStr,
      label: m.label,
      projectedCash: clampedCash,
      baselineCash: clampedCash,
      simulatedCash: clampedCash,
      inflow,
      outflow,
      netFlow,
      eventTitle: m.event,
      riskStatus
    };
  });
};

