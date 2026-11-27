import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { 
  INITIAL_COMPANY_SUMMARY, 
  INITIAL_HEALTH_INDICATORS, 
  INITIAL_INVOICES, 
  INITIAL_RISK_SIGNALS, 
  INITIAL_GOVERNED_ACTIONS,
  GENERATE_CASH_FORECAST 
} from "./src/data/mockFinancialData.ts";

dotenv.config();

const PORT = 3000;

// Dynamic in-memory state for runtime actions
let companySummary = { ...INITIAL_COMPANY_SUMMARY };
let healthIndicators = [ ...INITIAL_HEALTH_INDICATORS ];
let invoices = [ ...INITIAL_INVOICES ];
let riskSignals = [ ...INITIAL_RISK_SIGNALS ];
let governedActions = [ ...INITIAL_GOVERNED_ACTIONS ];

// Lazy initialized Gemini client (re-initializes if GEMINI_API_KEY changes)
let genAiClient: GoogleGenAI | null = null;
let cachedGeminiApiKey: string | null = null;

function getNormalizedGeminiKey(): string | null {
  const candidates = [process.env.GEMINI_API_KEY_1, process.env.GEMINI_API_KEY];
  for (const candidate of candidates) {
    const raw = (candidate || '').trim().replace(/^["']|["']$/g, '');
    if (raw && raw !== 'MY_GEMINI_API_KEY' && raw !== 'YOUR_API_KEY') {
      return raw;
    }
  }
  return null;
}

function getGenAI(): GoogleGenAI | null {
  const apiKey = getNormalizedGeminiKey();
  if (!apiKey) {
    genAiClient = null;
    cachedGeminiApiKey = null;
    return null;
  }
  if (!genAiClient || cachedGeminiApiKey !== apiKey) {
    try {
      genAiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
      cachedGeminiApiKey = apiKey;
    } catch (err) {
      console.warn("Could not instantiate GoogleGenAI client:", err);
      return null;
    }
  }
  return genAiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. Health check
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      mode: process.env.NODE_ENV || "development",
      hasGeminiApiKey: !!getNormalizedGeminiKey(),
      timestamp: new Date().toISOString()
    });
  });

  // 2. Financial Summary
  app.get("/api/financial-summary", (req, res) => {
    res.json({
      summary: companySummary,
      kpis: {
        healthScore: companySummary.healthScore,
        cashBalance: companySummary.formattedCashBalance,
        projection30Day: companySummary.formatted30DayCash,
        riskLevel: companySummary.riskLevel,
        overdueTotal: companySummary.formattedOverdueReceivables,
        totalReceivables: companySummary.formattedTotalReceivables
      }
    });
  });

  // 3. Health Indicators (Green / Orange / Red)
  app.get("/api/indicators", (req, res) => {
    const { status, category } = req.query;
    let filtered = [...healthIndicators];

    if (status && (status === 'green' || status === 'orange' || status === 'red')) {
      filtered = filtered.filter(item => item.status === status);
    }
    if (category && typeof category === 'string') {
      filtered = filtered.filter(item => item.category === category);
    }

    const counts = {
      total: healthIndicators.length,
      green: healthIndicators.filter(i => i.status === 'green').length,
      orange: healthIndicators.filter(i => i.status === 'orange').length,
      red: healthIndicators.filter(i => i.status === 'red').length
    };

    res.json({
      indicators: filtered,
      counts,
      lastEvaluated: new Date().toISOString()
    });
  });

  // 4. Invoices & Aging
  app.get("/api/invoices", (req, res) => {
    const totalOutstanding = invoices.reduce((acc, inv) => acc + (inv.status !== 'paid' ? inv.amount : 0), 0);
    const overdueTotal = invoices.reduce((acc, inv) => acc + (inv.overdueDays > 0 ? inv.amount : 0), 0);
    
    res.json({
      invoices,
      totalOutstanding,
      overdueTotal,
      agingDistribution: {
        current: invoices.filter(i => i.agingBucket === 'Not Due').reduce((s, i) => s + i.amount, 0),
        less30d: invoices.filter(i => i.agingBucket === '<30d').reduce((s, i) => s + i.amount, 0),
        between31_60d: invoices.filter(i => i.agingBucket === '31-60d').reduce((s, i) => s + i.amount, 0),
        between61_90d: invoices.filter(i => i.agingBucket === '61-90d').reduce((s, i) => s + i.amount, 0),
      }
    });
  });

  // 5. Cash Flow Forecast
  app.get("/api/cashflow-forecast", (req, res) => {
    const delay = Number(req.query.delay) || 0;
    const priceHike = Number(req.query.priceHike) || 0;
    const capex = Number(req.query.capex) || 0;

    const points = GENERATE_CASH_FORECAST(delay, priceHike, capex);
    res.json({
      points,
      baselineEndingCash: points[points.length - 1].baselineCash,
      simulatedEndingCash: points[points.length - 1].simulatedCash,
      minCashPoint: Math.min(...points.map(p => p.simulatedCash || p.projectedCash))
    });
  });

  // 6. Risk Signals & Exposure
  app.get("/api/risk-matrix", (req, res) => {
    const totalExposure = riskSignals.reduce((acc, r) => acc + r.exposureAmount, 0);
    res.json({
      signals: riskSignals,
      totalExposure,
      criticalCount: riskSignals.filter(r => r.status === 'red').length,
      warningCount: riskSignals.filter(r => r.status === 'orange').length
    });
  });

  // 7. What-if Scenario Simulator Engine
  app.post("/api/scenario/simulate", (req, res) => {
    const { 
      customerDelayDays = 30, 
      delayAmountLakhs = 14.5, 
      supplierPriceHikePercent = 10, 
      revenueShockPercent = 0, 
      emergencyCapexLakhs = 5.0,
      earlySettlementDiscountPercent = 1.25
    } = req.body;

    const delayLakhsNum = Number(delayAmountLakhs) || 0;
    const capexNum = Number(emergencyCapexLakhs) || 0;
    const priceHikeNum = Number(supplierPriceHikePercent) || 0;
    const revenueShockNum = Number(revenueShockPercent) || 0;

    const baselineCashEnd = 7010000;
    let cashImpact = 0;

    // Delay impact
    cashImpact -= (delayLakhsNum * 100000);
    // Capex impact
    cashImpact -= (capexNum * 100000);
    // Supplier price hike impact on 30d raw material (~12L spend)
    cashImpact -= (1200000 * (priceHikeNum / 100));
    // Revenue shock
    cashImpact -= (4500000 * (revenueShockNum / 100));

    const simulatedMinCash = Math.max(0, 4250000 + cashImpact);
    const simulatedEndingCash = Math.max(0, baselineCashEnd + cashImpact);

    let resultingRiskTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    let score = 86;

    if (simulatedEndingCash < 2500000) {
      resultingRiskTier = 'CRITICAL';
      score = 48;
    } else if (simulatedEndingCash < 4500000) {
      resultingRiskTier = 'HIGH';
      score = 64;
    } else if (simulatedEndingCash < 6000000) {
      resultingRiskTier = 'MEDIUM';
      score = 75;
    }

    const recommendations: string[] = [];
    if (delayLakhsNum > 5) {
      recommendations.push("Initiate instant TReDS receivable discounting for Apex Auto to unlock ₹9.55L within 24h.");
    }
    if (priceHikeNum > 8) {
      recommendations.push("Negotiate volume price-lock contract with alternate Pune foundry vendor to insulate margin.");
    }
    if (capexNum > 3) {
      recommendations.push("Finance equipment purchase via 36-month asset lease instead of upfront cash reserve drawdown.");
    }

    res.json({
      scenarioName: "Dynamic What-If Simulation",
      baselineMinCash: 4250000,
      simulatedMinCash,
      baselineEndingCash: baselineCashEnd,
      simulatedEndingCash,
      cashDelta: cashImpact,
      baselineHealthScore: 86,
      simulatedHealthScore: score,
      resultingRiskTier,
      runwayImpactDays: Math.round(simulatedEndingCash / (1850000 / 30)),
      criticalAlertMessage: resultingRiskTier === 'CRITICAL' 
        ? "CRITICAL WARNING: Projected ending cash drops below required 30-day payroll & debt threshold (₹25L)." 
        : undefined,
      keyRecommendations: recommendations
    });
  });

  // 8. AI Agent Decision Chat Endpoint
  app.post("/api/agent/chat", async (req, res) => {
    const { prompt, conversationHistory = [] } = req.body;
    const query = String(prompt || "").trim();

    if (!query) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    // Try Gemini API if available with resilient model fallback
    const genAI = getGenAI();
    let geminiResponseText: string | null = null;
    let reasoningSteps: string[] = [
      "Accessing synthetic financial model state (simulated demo dataset)...",
      "Analyzing 9 active financial health indicators (Green: 4, Orange: 3, Red: 2)...",
      "Correlating overdue receivables (₹14.5L) against 30-day projected cash flow curve..."
    ];

    if (genAI && getNormalizedGeminiKey()) {
      const systemPrompt = `You are FinSight AI, the autonomous Governed AI CFO and Financial Decision Intelligence agent for MSMEs.
[DISCLAIMER: All financial figures, metrics, and company names are strictly synthetic demo simulation data. This is not real-time or live data.]
Current Company Context:
- Name: Nova Dynamics Industrial Components Pvt Ltd (Simulated Demo Entity)
- Industry: Light Industrial Engineering & Components (Simulated)
- Financial Health Score: 86 / 100
- Cash Balance: ₹42.5L
- 30-Day Cash Projection: ₹70.1L
- Total Receivables: ₹62.0L
- Overdue Receivables (>60 days): ₹14.5L (Critical Red Indicator)
- Days Sales Outstanding (DSO): 68 Days (Orange Indicator, benchmark ≤45 days)
- Anchor Customer Concentration: Vortex Dynamics Automotive Ltd holds ₹24.0L with 49-day overdue pattern.

Health Indicator Rule:
- Green: It is good.
- Orange: It needs attention.
- Red: Critical needs immediate attention.

Respond with structured, highly authoritative, concise financial decision intelligence. Include clear root cause analysis, quantitative impacts in Lakhs (₹L), and 1 actionable governed step with estimated cash impact.`;

      // Candidate models according to platform specifications
      const candidateModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];

      for (const modelName of candidateModels) {
        try {
          const geminiCall = genAI.models.generateContent({
            model: modelName,
            contents: query,
            config: {
              systemInstruction: systemPrompt
            }
          });

          // 7-second timeout guard
          const timeoutCall = new Promise<null>((_, reject) =>
            setTimeout(() => reject(new Error(`Timeout with ${modelName}`)), 7000)
          );

          const response: any = await Promise.race([geminiCall, timeoutCall]);

          if (response && response.text) {
            geminiResponseText = response.text;
            reasoningSteps.push(`Reasoning synthesized via ${modelName} model.`);
            break;
          }
        } catch (err: any) {
          // If model has a 503 temporary demand spike or timeout, log info and try fallback model
          const errStatus = err?.status || err?.code;
          const errMsg = String(err?.message || "");
          if (errStatus === 503 || errMsg.includes("503") || errMsg.includes("high demand")) {
            console.info(`Model ${modelName} currently under high demand; trying alternate fallback model...`);
          }
        }
      }

      if (!geminiResponseText) {
        reasoningSteps.push("Reasoning synthesized via FinSight Deterministic Financial Rule Engine.");
      }
    } else {
      reasoningSteps.push("Reasoning synthesized via FinSight Deterministic Financial Rule Engine.");
    }

    // Deterministic intelligence generator if Gemini is offline or for guaranteed structure
    let finalAnswer = geminiResponseText;
    let proposedAction: any = null;

    if (!finalAnswer) {
      const qLower = query.toLowerCase();
      
      if (qLower.includes("why is my cash-flow") || qLower.includes("risk profile") || qLower.includes("changing")) {
        finalAnswer = `**Automated Financial Reasoning (Simulated Dataset):**\n\nOverdue receivables of **₹14.5L** out of total outstanding **₹62.0L** are currently the main drivers in Nova Dynamics Industrial Components Pvt Ltd's synthetic profile.\n\n### Key Findings:\n1. **Overdue Receivables (Red Indicator):** ₹14.5L is delayed beyond 60 days across synthetic accounts (Vortex Dynamics Automotive Ltd: ₹9.80L, AeroFluidics Motion Systems Ltd: ₹4.70L).\n2. **DSO Stretch (Orange Indicator):** Days Sales Outstanding has drifted from 48 days in April to **68 days** today, tying up ₹18.2L in avoidable working capital.\n3. **Operating Cash Buffer (Green Indicator):** Operating cash reserves remain healthy at **₹42.5L** with a 69-day runway and robust 2.85x DSCR debt coverage.`;
        
        proposedAction = {
          id: `act-${Date.now()}`,
          title: "Execute TReDS Invoice Discounting for Vortex Dynamics",
          description: "Discount invoice INV-2026-089 (₹9.80L) on the TReDS institutional exchange at 8.2% p.a. to release ₹9.55L instant liquidity.",
          category: "Liquidity",
          estimatedCashImpact: 955000,
          formattedCashImpact: "+₹9.55L Liquid Cash",
          urgency: "Immediate",
          status: "pending_approval",
          riskReduction: "Instantly eliminates 67.5% of overdue receivables and secures 30-day cash cushion.",
          timestamp: "Just now"
        };
      } else if (qLower.includes("simulate") || qLower.includes("delay") || qLower.includes("vortex") || qLower.includes("apex")) {
        finalAnswer = `**What-If Simulation Result (Vortex Dynamics ₹14.5L Delay - Simulated):**\n\n- **Projected Cash Impact:** Minimum liquidity drops from **₹42.5L** to **₹28.0L** by Day 25.\n- **Health Score Shift:** Declines from **86/100 (Low Risk)** to **64/100 (Moderate Risk)**.\n- **Cash Runway:** Shortens by 23 operational days.\n\n**Agent Prescription:** Do not absorb this delay on balance sheet. Authorize TReDS discounting or initiate early payment rebate for PulseDrive Transmissions (₹14.2L) to offset the timing gap.`;
        
        proposedAction = {
          id: `act-${Date.now()}`,
          title: "Dispatch Dynamic 1.25% Prompt Payment Offer",
          description: "Offer ₹17,750 cash discount to PulseDrive Transmissions for settlement within 72 hours.",
          category: "Working Capital",
          estimatedCashImpact: 1402250,
          formattedCashImpact: "+₹14.02L Inflow",
          urgency: "Within 48h",
          status: "pending_approval",
          riskReduction: "Recovers liquidity gap created by delayed synthetic Tier-1 automotive customer.",
          timestamp: "Just now"
        };
      } else if (qLower.includes("health") || qLower.includes("indicator") || qLower.includes("status")) {
        finalAnswer = `**Financial Health Indicator Matrix (Simulated Dataset):**\n\n- 🟢 **Green (Good - 4 Metrics):** Cash Runway (69d), DSCR (2.85x), Quick Ratio (1.48x), Gross Profit Margin (29.4%).\n- 🟠 **Orange (Needs Attention - 3 Metrics):** Days Sales Outstanding (68d), Supplier Concentration (48.5%), Cash Conversion Cycle (56d).\n- 🔴 **Red (Critical Attention - 2 Metrics):** Overdue Receivables > 60d (₹14.5L), Single Client Default Risk (Vortex Dynamics 38.7%).\n\nOverall health score sits at **86/100**, driven by strong balance sheet solvency but tempered by receivables velocity.`;
      } else {
        finalAnswer = `**Decision Intelligence Analysis for Nova Dynamics Industrial Components Pvt Ltd (Simulated):**\n\nBased on synthetic scenario telemetry, your enterprise maintains a solid cash foundation (**₹42.5L**) with strong **2.85x DSCR** debt service safety. However, the critical vulnerability lies in **₹14.5L in overdue receivables** and single customer concentration with Vortex Dynamics Automotive Ltd.\n\n**Immediate Recommendations:**\n1. Approve governed TReDS invoice factoring to release ₹9.55L.\n2. Apply credit limit cap of ₹15L on Vortex Dynamics.\n3. Implement 1.25% early discount rebate for incoming receivables.`;
      }
    }

    res.json({
      id: `msg-${Date.now()}`,
      role: "agent",
      content: finalAnswer,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reasoningSteps,
      toolInvocations: [
        {
          toolName: "FinancialHealthEvaluator",
          description: "Evaluated 9 deterministic indicators against MSME benchmarks",
          resultSummary: "4 Green (Good), 3 Orange (Needs Attention), 2 Red (Critical)"
        },
        {
          toolName: "ReceivablesRiskScanner",
          description: "Scanned 6 active customer accounts and aging distributions",
          resultSummary: "₹14.5L overdue >60d flagged as Primary Liquidity Constraint"
        }
      ],
      proposedAction
    });
  });

  // 8b. AI Executive Summary Widget Endpoint (3 concise LLM bullet points)
  app.post("/api/executive-summary", async (req, res) => {
    const genAI = getGenAI();
    if (!genAI) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Please check or select a valid GEMINI_API_KEY in Settings > Secrets."
      });
    }

    const {
      summary = companySummary,
      indicators = healthIndicators,
      governedActions: reqActions = governedActions,
      invoices: reqInvoices = invoices,
      currency = "INR"
    } = req.body || {};

    const isUsd = currency === "USD";
    const fx = 83.0;
    const fmt = (inrVal: number): string => {
      const n = Number(inrVal) || 0;
      if (!isUsd) {
        if (Math.abs(n) >= 1e7) return `₹${(n / 1e7).toFixed(2)}Cr`;
        if (Math.abs(n) >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
        return `₹${Math.round(n).toLocaleString("en-IN")}`;
      }
      const usd = n / fx;
      if (Math.abs(usd) >= 1e6) return `$${(usd / 1e6).toFixed(2)}M`;
      if (Math.abs(usd) >= 1e3) return `$${(usd / 1e3).toFixed(1)}K`;
      return `$${Math.round(usd).toLocaleString("en-US")}`;
    };

    const greenInds = (indicators || []).filter((i: any) => i.status === "green");
    const orangeInds = (indicators || []).filter((i: any) => i.status === "orange");
    const redInds = (indicators || []).filter((i: any) => i.status === "red");
    const pendingActs = (reqActions || []).filter((a: any) => a.status === "pending_approval");
    const overdueInvs = (reqInvoices || []).filter((inv: any) => inv.overdueDays > 0);

    const contextPayload = {
      companyName: summary.companyName,
      industry: summary.industry,
      currency,
      healthScore: `${summary.healthScore}/100 (previous: ${summary.previousHealthScore}/100)`,
      riskLevel: summary.riskLevel,
      cashBalance: fmt(summary.cashBalance),
      projected30DayCash: fmt(summary.projected30DayCash),
      monthlyBurnRate: fmt(summary.monthlyBurnRate),
      runwayDays: summary.runwayDays,
      workingCapital: fmt(summary.workingCapital),
      totalReceivables: fmt(summary.totalReceivables),
      overdueReceivables: fmt(summary.overdueReceivables),
      dsoDays: summary.dso,
      dpoDays: summary.dpo,
      indicatorCounts: {
        green: greenInds.length,
        orange: orangeInds.length,
        red: redInds.length
      },
      criticalRedIndicators: redInds.map((i: any) => `${i.title}: ${i.formattedValue} (benchmark ${i.formattedBenchmark})`),
      warningOrangeIndicators: orangeInds.map((i: any) => `${i.title}: ${i.formattedValue} (benchmark ${i.formattedBenchmark})`),
      topOverdueInvoices: overdueInvs.slice(0, 3).map((inv: any) => `${inv.customerName} (${fmt(inv.amount)}, ${inv.overdueDays}d overdue)`),
      pendingGovernedActions: pendingActs.slice(0, 3).map((a: any) => `${a.title} (${fmt(a.estimatedCashImpact)} impact, urgency: ${a.urgency})`)
    };

    try {
      const response = await genAI.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Summarize this MSME's current financial health into exactly 3 concise executive bullet points:\n${JSON.stringify(contextPayload, null, 2)}`,
        config: {
          systemInstruction:
            "You are an executive CFO intelligence engine. Produce a sharp, grounded financial health summary using ONLY the provided figures and currency. " +
            "Return JSON with a 1-sentence 'headline' and an array 'bullets' of EXACTLY 3 items: " +
            "(1) Liquidity & Runway posture, (2) Primary Risk / Receivables bottleneck, and (3) Highest-impact immediate priority. " +
            "Each bullet's 'point' must be 1 concise sentence (16 to 28 words), specific with numbers, and free of fluff. " +
            "Set 'sentiment' strictly to 'positive', 'warning', or 'critical'.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: "Single concise executive sentence summarizing overall financial posture."
              },
              bullets: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: {
                      type: Type.STRING,
                      description: "Short 2-4 word category label, e.g. Liquidity Posture"
                    },
                    point: {
                      type: Type.STRING,
                      description: "One concise sentence (16-28 words) summarizing the insight with exact figures."
                    },
                    sentiment: {
                      type: Type.STRING,
                      description: "Must be one of: positive, warning, critical"
                    }
                  },
                  required: ["label", "point", "sentiment"]
                }
              }
            },
            required: ["headline", "bullets"]
          }
        }
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      const rawBullets = Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 3) : [];

      if (rawBullets.length === 0) {
        return res.status(502).json({
          error: "Model returned an empty summary. Please regenerate."
        });
      }

      const normalizedBullets = rawBullets.map((b: any) => ({
        label: String(b.label || "Key Insight").trim(),
        point: String(b.point || "").trim(),
        sentiment: b.sentiment === "critical" || b.sentiment === "warning" || b.sentiment === "positive"
          ? b.sentiment
          : "warning"
      }));

      return res.json({
        headline: String(parsed.headline || "").trim(),
        bullets: normalizedBullets,
        model: "gemini-4-hydrogen",
        generatedAt: new Date().toISOString()
      });
    } catch (err: any) {
      const errStatus = err?.status || err?.code;
      const errMsg = String(err?.message || "Failed to generate AI executive summary.");

      if (errStatus === 403 || errStatus === 400 || errMsg.includes("API_KEY_INVALID") || errMsg.includes("PERMISSION_DENIED") || errMsg.includes("API key not valid")) {
        console.warn("Gemini API key validation failed on /api/executive-summary. Prompting user to verify Settings > Secrets.");
        return res.status(403).json({
          error: "Your Gemini API key is invalid or unauthorized. Please check or select a valid API key in the Settings > Secrets panel."
        });
      }
      if (errStatus === 429 || errMsg.includes("RESOURCE_EXHAUSTED")) {
        console.warn("Gemini API quota or rate limit reached on /api/executive-summary.");
        return res.status(429).json({
          error: "Gemini API rate limit or quota reached. Please wait a moment and try again."
        });
      }
      console.error("Executive summary generation error:", errMsg);
      return res.status(500).json({
        error: `Unable to generate AI Executive Summary: ${errMsg}`
      });
    }
  });

  // 9. Governed Decision Action Execution
  app.post("/api/agent/action-execute", (req, res) => {
    const { actionId, decision, notes } = req.body;
    
    let target = governedActions.find(a => a.id === actionId);
    if (!target) {
      target = {
        id: actionId || `act-${Date.now()}`,
        title: "TReDS Invoice Discounting for Apex Auto",
        description: "Submitted for automated institutional bidding.",
        category: "Liquidity",
        estimatedCashImpact: 955000,
        formattedCashImpact: "+₹9.55L Liquid Cash",
        urgency: "Immediate",
        status: decision === 'approved' ? 'executed' : 'rejected',
        riskReduction: "Immediate liquidity injection of ₹9.55L.",
        timestamp: "Just now"
      };
      governedActions.unshift(target);
    } else {
      target.status = decision === 'approved' ? 'executed' : 'rejected';
      target.auditNote = notes || (decision === 'approved' ? "Approved by CFO via Governed AI Studio" : "Rejected by user");
    }

    // If approved, update live cash balance & overdue receivables dynamically!
    if (decision === 'approved') {
      companySummary.cashBalance += target.estimatedCashImpact;
      companySummary.formattedCashBalance = `₹${(companySummary.cashBalance / 100000).toFixed(1)}L`;
      companySummary.overdueReceivables = Math.max(0, companySummary.overdueReceivables - target.estimatedCashImpact);
      companySummary.formattedOverdueReceivables = `₹${(companySummary.overdueReceivables / 100000).toFixed(1)}L`;
      companySummary.healthScore = Math.min(96, companySummary.healthScore + 5);

      // Update overdue indicator
      const recInd = healthIndicators.find(i => i.id === 'ind-8');
      if (recInd) {
        recInd.currentValue = companySummary.overdueReceivables;
        recInd.formattedValue = companySummary.formattedOverdueReceivables;
        if (recInd.currentValue <= 500000) {
          recInd.status = 'green';
          recInd.statusSummary = "Resolved: Overdue receivables within safe threshold.";
        } else if (recInd.currentValue <= 1000000) {
          recInd.status = 'orange';
          recInd.statusSummary = "Improved: Substantially reduced following TReDS execution.";
        }
      }
    }

    res.json({
      success: true,
      action: target,
      updatedSummary: companySummary,
      auditTimestamp: new Date().toISOString()
    });
  });

  // 10. Audit Log
  app.get("/api/agent/audit-log", (req, res) => {
    res.json({
      actions: governedActions,
      totalExecuted: governedActions.filter(a => a.status === 'executed').length,
      totalPending: governedActions.filter(a => a.status === 'pending_approval').length
    });
  });

  // 11. Synthetic Data Information & Generator Status
  app.get("/api/synthetic-data/status", async (req, res) => {
    try {
      const fs = await import("fs/promises");
      const datasetPath = path.join(process.cwd(), "src/data/syntheticDataset.json");
      const stat = await fs.stat(datasetPath);
      const content = await fs.readFile(datasetPath, "utf-8");
      const data = JSON.parse(content);

      res.json({
        generator: "scripts/generate_synthetic_data.py",
        generatedAt: data.metadata?.generatedAt,
        tenantsCovered: ["Nova Dynamics", "Zenith Precision", "Aegis Agro-Tech"],
        stats: {
          totalInvoices: (data.nova?.invoices?.length || 0) + (data.zenith?.invoices?.length || 0) + (data.aegis?.invoices?.length || 0),
          novaInvoices: data.nova?.invoices?.length || 0,
          zenithInvoices: data.zenith?.invoices?.length || 0,
          aegisInvoices: data.aegis?.invoices?.length || 0,
          fileSizeBytes: stat.size,
          lastModified: stat.mtime
        }
      });
    } catch (e: any) {
      res.status(500).json({ error: "Failed to read synthetic dataset", details: e.message });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FinSight AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
