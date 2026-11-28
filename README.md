# FinSight AI — Product Documentation

> **See the risk. Simulate the future. Make the decision.**  
> Financial Decision Intelligence for MSMEs

---

## 1. Product Overview

**FinSight AI** is a multi-tenant Financial Decision Intelligence platform built for Micro, Small, and Medium Enterprises (MSMEs). It combines deterministic financial diagnostics, 30-day cash flow forecasting, receivables recovery workflows, counterfactual stress testing, and governed AI CFO recommendations in a single interface.

---

## 2. End-to-End Product Flow

```text
[1. Entity & Role Selection]
   Tenant Switcher (Nova, Zenith, Aegis, Vanguard, Solaris, or Custom Entity)
   + RBAC Role Context (CFO / Analyst / Observer / Admin)
          │
          ▼
[2. Executive Overview & AI Executive Summary]
   Health Score, Liquid Cash, 30-Day Cash Projection, DSO & Overdue AR
   + 3-Bullet Contextual AI Executive Summary + Voice/Text "Ask Agent"
          │
          ├──► [3. Financial Health Indicators]
          │       └─ Green / Orange / Red Matrix + 6M MoM Recharts Sparklines + Formula Modal
          │
          ├──► [4. Invoices & Receivables]
          │       └─ Aging Buckets + Default Risk + TReDS / Legal Notice / Rebate Staging
          │
          ├──► [5. Cash Flow & Transactions]
          │       └─ 30-Day Curve, Milestones & Daily Bars + Safety Floor Monitoring
          │
          ├──► [6. Risk Signals]
          │       └─ Prioritized Exposure Matrix + One-Click Mitigation Action Staging
          │
          ├──► [7. What-If Simulator]
          │       └─ Real-Time Stress Sliders + Risk Tier & Runway Impact Prescription
          │
          └──► [8. AI CFO Decision Studio & Audit Exports]
                  └─ Voice-Enabled CFO Copilot + Approval Queue + PDF / CSV / JSON Reports
```

### Core Workflow Steps
1. **Select or Onboard an Entity (`TenantSwitcher` / `CreateTenantModal`):** Switch across 5 pre-built MSME profiles spanning healthy growth (`Zenith`, `Nova`), seasonal working capital strain (`Aegis`), and critical liquidity distress (`Vanguard`, `Solaris`), or onboard a custom company in `INR` or `USD`.
2. **Review Executive Snapshot (`ExecutiveOverview` & `AIExecutiveSummaryWidget`):** Inspect headline KPIs alongside a 3-bullet contextual AI Executive Summary tailored to the active company and currency.
3. **Diagnose Health Indicators (`FinancialHealthView`):** Filter indicators by severity (`Green`, `Orange`, `Red`) or search query, examine 6-month Month-over-Month Recharts sparklines with benchmark reference lines, and open `IndicatorDetailModal` for formulas and root-cause analysis.
4. **Act on Receivables & Risks (`InvoicesReceivablesView` & `RiskSignalsView`):** Prioritize aged invoices (`>60d`, `>90d`) and high-severity risks, then stage governed interventions (TReDS discounting, statutory MSMED notices, or early settlement rebates).
5. **Stress-Test Decisions (`WhatIfSimulatorView`):** Adjust sliders for customer payment delays, supplier price hikes, revenue shocks, and emergency capex to observe runway and risk-tier shifts before approving capital outlays.
6. **Authorize & Audit (`AgentStudioView` & `ActionApprovalModal`):** Query the AI CFO via text or hands-free **Web Speech API voice-to-text**, review staged actions, and record role-gated CFO/Admin approvals or rejections.
7. **Export Audit Packs (`ExportReportModal`):** Generate PDF, CSV, or JSON financial reports scoped to the active fiscal quarter or custom date ranges.

---

## 3. Key Features

- **Strict Multi-Tenant Isolation & RBAC:** Tenant-keyed ledger state (`App.tsx`) with `AbortController` and sequence guards during context switches; 4-tier RBAC (`CFO`, `Analyst`, `Observer`, `Admin`) controlling approval, simulation, and management permissions.
- **AI Executive Summary & CFO Decision Studio:** Server-side LLM endpoints (`POST /api/executive-summary`, `POST /api/agent/chat`) with entity provenance checks, reasoning traces, and thumbs-up/down feedback persistence.
- **Web Speech API Voice Input:** Browser speech-to-text integration (`useSpeechRecognition`) across Executive Overview and AI CFO Decision Studio query fields for hands-free financial analysis.
- **Recharts MoM Sparklines & 30-Day Cash Forecasting:** Interactive sparklines on every Financial Health Indicator card plus multi-mode 30-day cash projections anchored dynamically to the current calendar date.
- **Multi-Currency & Accessibility:** Real-time `INR`/`USD` toggle (`CurrencyContext`), guided Product Tour, and keyboard navigation shortcuts (`G`, `H`, `R`, `C`, `S`, `W`, `A`, `D`, `E`, `?`).

---

## 4. Architecture & Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons, Motion, jsPDF + AutoTable.
- **Backend (`server.ts`):** Express + Vite middleware providing tenant-scoped endpoints (`/api/financial-summary`, `/api/indicators`, `/api/invoices`, `/api/cashflow-forecast`, `/api/risk-matrix`, `/api/scenario/simulate`, `/api/executive-summary`, `/api/agent/chat`, `/api/agent/action-execute`, `/api/agent/audit-log`).
- **Persistence:** Firebase Authentication & Cloud Firestore for user preferences, tenant workspaces, governed action records, and agent feedback.

---

## 5. Future Enhancements

1. **Live Accounting, GST & Banking Integrations:** Connect directly to TallyPrime, Zoho Books, GSTN e-invoice APIs, and Account Aggregator bank feeds so receivables aging, DSO, and cash balances sync automatically in real time.
2. **Automated TReDS & Counterparty Execution Hooks:** Link approved governed actions to live TReDS auction APIs and email/WhatsApp dispatchers so CFO-authorized rebates and statutory notices are delivered and tracked end to end.
3. **Tenant-Aware Server-Side What-If Engine & Confidence Bands:** Parameterize `/api/scenario/simulate` per active tenant ledger and render probabilistic P10/P50/P90 confidence intervals across 30- and 90-day cash forecasts.
4. **Proactive Threshold & Covenant Breach Alerts:** Add configurable alert rules (e.g., cash runway `< 25 days` or DSCR `< 1.25x`) that notify finance teams via Slack, email, or webhook when risk tiers degrade.
