import { AuditActivityItem } from '../types';

export const INITIAL_NOVA_ACTIVITIES: AuditActivityItem[] = [
  {
    id: 'act-feed-1',
    timestamp: '10 mins ago',
    actor: {
      name: 'Aditi Deshmukh',
      role: 'cfo'
    },
    type: 'approval',
    title: 'CFO Authorized TReDS Invoice Discounting (Vortex Dynamics)',
    description: 'Authorized instant auction of invoice INV-2026-089 (₹9.80L) on RXIL TReDS portal at 8.2% p.a. discount rate.',
    impact: '+₹9.55L Liquid Cash',
    status: 'completed',
    category: 'Liquidity',
    metadata: { invoiceId: 'INV-2026-089', actionId: 'act-1' }
  },
  {
    id: 'act-feed-2',
    timestamp: '25 mins ago',
    actor: {
      name: 'FinSight AI CFO Agent',
      role: 'agent'
    },
    type: 'proposal',
    title: 'Proposed Statutory Demand Notice under MSME Dev Act',
    description: 'Generated formal 45-day statutory payment recovery notice with 1.5% statutory monthly interest for AeroFluidics Motion Systems.',
    impact: '+₹4.70L Recoverable',
    status: 'pending',
    category: 'Receivables',
    metadata: { customer: 'AeroFluidics Motion Systems', overdueDays: 74 }
  },
  {
    id: 'act-feed-3',
    timestamp: '1 hour ago',
    actor: {
      name: 'Karan Sharma',
      role: 'analyst'
    },
    type: 'scenario_run',
    title: 'Executed Stress Test: 30-Day Customer Delay Shock',
    description: 'Simulated 30-day payment deferral on ₹14.5L overdue invoices. Resulting minimum cash buffer remains above ₹25.0L safety covenant.',
    impact: 'Runway: 54 Days (Safe)',
    status: 'simulated',
    category: 'Simulation',
    metadata: { scenario: '30-Day Delay', cashFloor: '₹28.0L' }
  },
  {
    id: 'act-feed-4',
    timestamp: '2 hours ago',
    actor: {
      name: 'Aditi Deshmukh',
      role: 'cfo'
    },
    type: 'approval',
    title: 'Authorized 1.25% Early Rebate Offer to PulseDrive',
    description: 'Dispatched dynamic rebate portal link for invoice INV-2026-064 (₹14.20L) offering ₹17,750 discount for payment within 72 hours.',
    impact: '+₹14.02L within 72h',
    status: 'completed',
    category: 'Receivables',
    metadata: { invoiceId: 'INV-2026-064', actionId: 'act-3' }
  },
  {
    id: 'act-feed-5',
    timestamp: '4 hours ago',
    actor: {
      name: 'FinSight Automated Monitor',
      role: 'system'
    },
    type: 'system_alert',
    title: 'Triggered Critical Alert: Vortex Customer Concentration Exceeded 35%',
    description: 'Vortex Dynamics account exposure reached 38.7% (₹24.0L) of gross open accounts receivable, breaching concentration risk threshold.',
    impact: 'Severity: 88/100',
    status: 'logged',
    category: 'Governance',
    metadata: { threshold: '35%', currentExposure: '38.7%' }
  },
  {
    id: 'act-feed-6',
    timestamp: 'Yesterday at 5:30 PM',
    actor: {
      name: 'Statutory Auditor (External)',
      role: 'observer'
    },
    type: 'execution',
    title: 'Verified Bank Covenant & DSCR Compliance',
    description: 'Verified Debt Service Coverage Ratio at 2.85x against ICICI Term Loan minimum threshold covenant of 1.75x.',
    impact: 'Covenant Cleared',
    status: 'completed',
    category: 'Governance',
    metadata: { dscr: 2.85, covenant: 1.75 }
  },
  {
    id: 'act-feed-7',
    timestamp: 'Yesterday at 11:20 AM',
    actor: {
      name: 'FinSight Treasury Daemon',
      role: 'system'
    },
    type: 'execution',
    title: 'Executed Automated Overnight Liquidity Sweep',
    description: 'Transferred ₹12.0L idle operational balance into overnight mutual fund yield sweep account.',
    impact: '+6.25% Liquid Yield',
    status: 'completed',
    category: 'Liquidity',
    metadata: { sweepAmount: '₹12.0L' }
  }
];

export const INITIAL_ZENITH_ACTIVITIES: AuditActivityItem[] = [
  {
    id: 'act-zen-1',
    timestamp: '35 mins ago',
    actor: {
      name: 'Rajesh Patel',
      role: 'cfo'
    },
    type: 'approval',
    title: 'Authorized ₹45.0L 5-Axis CNC Capex Financing Allocation',
    description: 'Approved vendor advance disbursement under SIDBI concessional green-machining credit line.',
    impact: 'Utilization Watch (89.2%)',
    status: 'completed',
    category: 'Liquidity'
  },
  {
    id: 'act-zen-2',
    timestamp: '3 hours ago',
    actor: {
      name: 'FinSight AI CFO Agent',
      role: 'agent'
    },
    type: 'proposal',
    title: 'Strategic Hedging Recommendation: USD/INR Forward Contract',
    description: 'Advised booking 60-day forward contract on $120k export receivables against currency volatility.',
    impact: '+₹1.85L Hedged',
    status: 'pending',
    category: 'Receivables'
  }
];

export const INITIAL_VANGUARD_ACTIVITIES: AuditActivityItem[] = [
  {
    id: 'act-van-1',
    timestamp: '5 mins ago',
    actor: {
      name: 'FinSight Automated Monitor',
      role: 'system'
    },
    type: 'system_alert',
    title: 'CRITICAL ALERT: Cash Runway Dropped to 10 Days (₹8.4L)',
    description: 'Operating reserves breached the 15-day critical payroll and furnace power threshold ahead of ₹24.5L monthly burn.',
    impact: 'Severity: 98/100',
    status: 'logged',
    category: 'Liquidity'
  },
  {
    id: 'act-van-2',
    timestamp: '12 mins ago',
    actor: {
      name: 'FinSight AI CFO Agent',
      role: 'agent'
    },
    type: 'proposal',
    title: 'Staged Emergency TReDS Bundle for Deccan Heavy Motors (₹26.40L)',
    description: 'Prepared instant institutional factoring package for 92-day overdue invoice VFC-2026-041 to unlock ₹25.35L within 24 hours.',
    impact: '+₹25.35L Liquid Cash',
    status: 'pending',
    category: 'Receivables'
  },
  {
    id: 'act-van-3',
    timestamp: '40 mins ago',
    actor: {
      name: 'FinSight Automated Monitor',
      role: 'system'
    },
    type: 'system_alert',
    title: 'Bank Covenant Breach Warning: DSCR Fell to 0.92x',
    description: 'Debt Service Coverage Ratio slipped below 1.50x term-loan covenant due to ₹49.2L trapped in >60d overdue receivables.',
    impact: 'Covenant Breach Risk',
    status: 'logged',
    category: 'Governance'
  }
];

export const INITIAL_SOLARIS_ACTIVITIES: AuditActivityItem[] = [
  {
    id: 'act-sol-1',
    timestamp: '8 mins ago',
    actor: {
      name: 'FinSight Automated Monitor',
      role: 'system'
    },
    type: 'system_alert',
    title: 'CRITICAL ALERT: 13-Day Cash Runway & Unhedged USD Import Payable',
    description: 'Liquid cash (₹11.2L) faces acute compression from ₹18.4L imported diagnostic sensor customs payable due in 12 days.',
    impact: 'Severity: 95/100',
    status: 'logged',
    category: 'Liquidity'
  },
  {
    id: 'act-sol-2',
    timestamp: '18 mins ago',
    actor: {
      name: 'FinSight AI CFO Agent',
      role: 'agent'
    },
    type: 'proposal',
    title: 'Staged Statutory Recovery Notice: State Health Procurement Corp',
    description: 'Drafted MSMED Section 16 legal demand for ₹22.50L overdue 98 days alongside immediate TReDS factoring for MedCare Network.',
    impact: '+₹22.50L Recoverable',
    status: 'pending',
    category: 'Receivables'
  }
];

