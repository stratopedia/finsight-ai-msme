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

function getGeminiKeyCandidates(): Array<{ source: string; key: string }> {
  const entries: Array<{ source: string; raw: string | undefined }> = [
    { source: "FINSIGHT_API_KEY", raw: process.env.FINSIGHT_API_KEY },
    { source: "GEMINI_API_KEY", raw: process.env.GEMINI_API_KEY },
    { source: "GEMINI_API_KEY_1", raw: process.env.GEMINI_API_KEY_1 }
  ];
  const seen = new Set<string>();
  const valid: Array<{ source: string; key: string }> = [];
  for (const entry of entries) {
    const cleaned = (entry.raw || '').trim().replace(/^["']|["']$/g, '');
    if (
      cleaned &&
      cleaned !== 'MY_FINSIGHT_API_KEY' &&
      cleaned !== 'MY_GEMINI_API_KEY' &&
      cleaned !== 'YOUR_API_KEY' &&
      !seen.has(cleaned)
    ) {
      seen.add(cleaned);
      valid.push({ source: entry.source, key: cleaned });
    }
  }
  return valid;
}

function getNormalizedGeminiKey(): string | null {
  return getGeminiKeyCandidates()[0]?.key || null;
}

function createGenAIClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

function isGeminiAuthError(err: any): boolean {
  const errStatus = Number(err?.status || err?.code);
  const errMsg = String(err?.message || "");
  return (
    errStatus === 401 ||
    errStatus === 403 ||
    errMsg.includes("API_KEY_INVALID") ||
    errMsg.includes("PERMISSION_DENIED") ||
    errMsg.includes("UNAUTHENTICATED") ||
    errMsg.includes("API key not valid") ||
    errMsg.includes("API key expired")
  );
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

  const isPrimaryNovaRequest = (req: express.Request): string | null => {
    const requested = typeof req.query.tenantId === "string" ? req.query.tenantId.trim() : "";
    if (requested && requested !== "tenant_nova") {
      return requested;
    }
    return null;
  };

  // 2. Financial Summary
  app.get("/api/financial-summary", (req, res) => {
    const mismatchTenant = isPrimaryNovaRequest(req);
    if (mismatchTenant) {
      return res.status(403).json({
        error: `Tenant mismatch: backend summary is scoped to tenant_nova, received ${mismatchTenant}`,
        tenantId: mismatchTenant,
        summary: null
      });
    }
    res.json({
      tenantId: "tenant_nova",
      summary: { ...companySummary, tenantId: "tenant_nova" },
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
    const mismatchTenant = isPrimaryNovaRequest(req);
    if (mismatchTenant) {
      return res.status(403).json({
        error: `Tenant mismatch: backend indicators are scoped to tenant_nova, received ${mismatchTenant}`,
        tenantId: mismatchTenant,
        indicators: []
      });
    }
    const { status, category } = req.query;
    let filtered = healthIndicators.map(item => ({ ...item, tenantId: "tenant_nova" }));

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
      tenantId: "tenant_nova",
      indicators: filtered,
      counts,
      lastEvaluated: new Date().toISOString()
    });
  });

  // 4. Invoices & Aging
  app.get("/api/invoices", (req, res) => {
    const mismatchTenant = isPrimaryNovaRequest(req);
    if (mismatchTenant) {
      return res.status(403).json({
        error: `Tenant mismatch: backend invoices are scoped to tenant_nova, received ${mismatchTenant}`,
        tenantId: mismatchTenant,
        invoices: []
      });
    }
    const totalOutstanding = invoices.reduce((acc, inv) => acc + (inv.status !== 'paid' ? inv.amount : 0), 0);
    const overdueTotal = invoices.reduce((acc, inv) => acc + (inv.overdueDays > 0 ? inv.amount : 0), 0);
    
    res.json({
      tenantId: "tenant_nova",
      invoices: invoices.map(inv => ({ ...inv, tenantId: "tenant_nova" })),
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
    const mismatchTenant = isPrimaryNovaRequest(req);
    if (mismatchTenant) {
      return res.status(403).json({
        error: `Tenant mismatch: backend forecast is scoped to tenant_nova, received ${mismatchTenant}`,
        tenantId: mismatchTenant,
        points: []
      });
    }
    const delay = Number(req.query.delay) || 0;
    const priceHike = Number(req.query.priceHike) || 0;
    const capex = Number(req.query.capex) || 0;

    const points = GENERATE_CASH_FORECAST(delay, priceHike, capex);
    res.json({
      tenantId: "tenant_nova",
      points,
      baselineEndingCash: points[points.length - 1].baselineCash,
      simulatedEndingCash: points[points.length - 1].simulatedCash,
      minCashPoint: Math.min(...points.map(p => p.simulatedCash || p.projectedCash))
    });
  });

  // 6. Risk Signals & Exposure
  app.get("/api/risk-matrix", (req, res) => {
    const mismatchTenant = isPrimaryNovaRequest(req);
    if (mismatchTenant) {
      return res.status(403).json({
        error: `Tenant mismatch: backend risk matrix is scoped to tenant_nova, received ${mismatchTenant}`,
        tenantId: mismatchTenant,
        signals: []
      });
    }
    const totalExposure = riskSignals.reduce((acc, r) => acc + r.exposureAmount, 0);
    res.json({
      tenantId: "tenant_nova",
      signals: riskSignals.map(s => ({ ...s, tenantId: "tenant_nova" })),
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
    const { prompt, tenantContext } = req.body || {};
    const query = String(prompt || "").trim();

    if (!query) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const activeSummary = tenantContext?.summary || companySummary;
    const activeIndicators = Array.isArray(tenantContext?.indicators) ? tenantContext.indicators : healthIndicators;
    const activeInvoices = Array.isArray(tenantContext?.invoices) ? tenantContext.invoices : invoices;
    const activeActions = Array.isArray(tenantContext?.governedActions) ? tenantContext.governedActions : governedActions;

    const greenInds = activeIndicators.filter((i: any) => i.status === "green");
    const orangeInds = activeIndicators.filter((i: any) => i.status === "orange");
    const redInds = activeIndicators.filter((i: any) => i.status === "red");
    const topOverdue = [...activeInvoices]
      .filter((inv: any) => inv.overdueDays > 0)
      .sort((a: any, b: any) => Number(b.amount || 0) - Number(a.amount || 0))[0];
    const topPendingAction = activeActions.find((a: any) => a.status === "pending_approval") || activeActions[0];

    // Try Gemini API if available with resilient key & model fallback
    const keyCandidates = getGeminiKeyCandidates();
    let geminiResponseText: string | null = null;
    let reasoningSteps: string[] = [
      `Accessing synthetic financial ledger for ${activeSummary.companyName}...`,
      `Analyzing ${activeIndicators.length} health indicators (Green: ${greenInds.length}, Orange: ${orangeInds.length}, Red: ${redInds.length})...`,
      `Correlating overdue receivables (${activeSummary.formattedOverdueReceivables}) against 30-day projected cash (${activeSummary.formatted30DayCash})...`
    ];

    if (keyCandidates.length > 0) {
      const systemPrompt = `You are FinSight AI, the autonomous Governed AI CFO and Financial Decision Intelligence agent for MSMEs.
[DISCLAIMER: All financial figures, metrics, and company names are strictly synthetic demo simulation data. This is not real-time or live data.]
CRITICAL: Answer ONLY about the active entity below. Never reference any other company name or numbers from another entity.

Active Company Context:
- Name: ${activeSummary.companyName}
- Industry: ${activeSummary.industry}
- Financial Health Score: ${activeSummary.healthScore} / 100 (${activeSummary.riskLevel} Risk)
- Cash Balance: ${activeSummary.formattedCashBalance} (${activeSummary.runwayDays} Days Runway)
- 30-Day Cash Projection: ${activeSummary.formatted30DayCash}
- Total Receivables: ${activeSummary.formattedTotalReceivables}
- Overdue Receivables: ${activeSummary.formattedOverdueReceivables}
- Days Sales Outstanding (DSO): ${activeSummary.dso} Days (benchmark <= 45 days)
- Critical Red Indicators: ${redInds.map((i: any) => `${i.title} (${i.formattedValue})`).join("; ") || "None"}
- Warning Orange Indicators: ${orangeInds.map((i: any) => `${i.title} (${i.formattedValue})`).join("; ") || "None"}
- Top Overdue Invoice: ${topOverdue ? `${topOverdue.customerName} (${topOverdue.formattedAmount}, ${topOverdue.overdueDays}d overdue)` : "None"}
- Top Governed Action: ${topPendingAction ? `${topPendingAction.title} (${topPendingAction.formattedCashImpact})` : "None"}

Health Indicator Rule:
- Green: It is good.
- Orange: It needs attention.
- Red: Critical needs immediate attention.

Respond with structured, highly authoritative, concise financial decision intelligence. Include clear root cause analysis, quantitative impacts, and 1 actionable governed step with estimated cash impact.`;

      // Candidate models according to platform specifications
      const candidateModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];

      for (const candidate of keyCandidates) {
        const client = createGenAIClient(candidate.key);
        let authFailedForCandidate = false;

        for (const modelName of candidateModels) {
          try {
            const geminiCall = client.models.generateContent({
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
            if (isGeminiAuthError(err)) {
              authFailedForCandidate = true;
              break;
            }
            const errStatus = err?.status || err?.code;
            const errMsg = String(err?.message || "");
            if (errStatus === 503 || errMsg.includes("503") || errMsg.includes("high demand")) {
              console.info(`Model ${modelName} currently under high demand; trying alternate fallback model...`);
            }
          }
        }

        if (geminiResponseText || !authFailedForCandidate) {
          break;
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

      if (qLower.includes("health") || qLower.includes("indicator") || qLower.includes("status") || qLower.includes("red")) {
        finalAnswer = `**Financial Health Indicator Matrix — ${activeSummary.companyName}:**\n\n- 🟢 **Green (${greenInds.length}):** ${greenInds.map((i: any) => `${i.title} (${i.formattedValue})`).join(", ") || "None"}\n- 🟠 **Orange (${orangeInds.length}):** ${orangeInds.map((i: any) => `${i.title} (${i.formattedValue})`).join(", ") || "None"}\n- 🔴 **Red (${redInds.length}):** ${redInds.map((i: any) => `${i.title} (${i.formattedValue})`).join(", ") || "None"}\n\nOverall health score is **${activeSummary.healthScore}/100 (${activeSummary.riskLevel} Risk)** with **${activeSummary.runwayDays} days** runway.`;
        proposedAction = topPendingAction || null;
      } else {
        finalAnswer = `**Decision Intelligence Analysis for ${activeSummary.companyName}:**\n\nOperating cash stands at **${activeSummary.formattedCashBalance}** (**${activeSummary.runwayDays} days runway**, 30-day projection **${activeSummary.formatted30DayCash}**). Overdue receivables total **${activeSummary.formattedOverdueReceivables}** out of **${activeSummary.formattedTotalReceivables}** AR (DSO: **${activeSummary.dso} days**).\n\n${activeSummary.aiCfoSummary || ""}${topPendingAction ? `\n\n**Recommended Priority:** ${topPendingAction.title} (${topPendingAction.formattedCashImpact}).` : ""}`;
        proposedAction = topPendingAction || null;
      }
    } else if (topPendingAction) {
      proposedAction = topPendingAction;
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
          description: `Evaluated ${activeIndicators.length} deterministic indicators for ${activeSummary.companyName}`,
          resultSummary: `${greenInds.length} Green, ${orangeInds.length} Orange, ${redInds.length} Red`
        },
        {
          toolName: "ReceivablesRiskScanner",
          description: `Scanned ${activeInvoices.length} customer invoices for ${activeSummary.companyName}`,
          resultSummary: `${activeSummary.formattedOverdueReceivables} overdue across DSO ${activeSummary.dso}d`
        }
      ],
      proposedAction
    });
  });

  // 8b. AI Executive Summary Widget Endpoint (3 concise LLM bullet points)
  app.post("/api/executive-summary", async (req, res) => {
    const keyCandidates = getGeminiKeyCandidates();
    if (keyCandidates.length === 0) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Please check or select a valid GEMINI_API_KEY in Settings > Secrets."
      });
    }

    const {
      tenantId,
      summary = companySummary,
      indicators = healthIndicators,
      governedActions: reqActions = governedActions,
      invoices: reqInvoices = invoices,
      currency = "INR"
    } = req.body || {};

    if (!summary || !summary.companyName) {
      return res.status(400).json({
        error: "Missing active entity financial summary."
      });
    }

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
      tenantId: tenantId || "primary",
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

    const candidateModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
    let lastErr: any = null;

    for (const candidate of keyCandidates) {
      const client = createGenAIClient(candidate.key);
      let authFailed = false;

      for (const modelName of candidateModels) {
        try {
          const response = await client.models.generateContent({
            model: modelName,
            contents: `Summarize ONLY ${summary.companyName}'s current financial health into exactly 3 concise executive bullet points:\n${JSON.stringify(contextPayload, null, 2)}`,
            config: {
              systemInstruction:
                `You are an executive CFO intelligence engine summarizing ${summary.companyName}. Produce a sharp, grounded financial health summary using ONLY the provided figures, customer names, and currency for ${summary.companyName}. Never mention any other company. ` +
                "Return JSON with a 1-sentence 'headline' naming the company and an array 'bullets' of EXACTLY 3 items: " +
                "(1) Liquidity & Runway posture, (2) Primary Risk / Receivables bottleneck, and (3) Highest-impact immediate priority. " +
                "Each bullet's 'point' must be 1 concise sentence (16 to 28 words), specific with numbers, and free of fluff. " +
                "Set 'sentiment' strictly to 'positive', 'warning', or 'critical'.",
              ...(modelName === "gemini-4-hydrogen" ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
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
            tenantId: tenantId || null,
            companyName: summary.companyName,
            headline: String(parsed.headline || "").trim(),
            bullets: normalizedBullets,
            model: modelName,
            generatedAt: new Date().toISOString()
          });
        } catch (err: any) {
          lastErr = err;
          if (isGeminiAuthError(err)) {
            authFailed = true;
            console.warn(`Gemini key (${candidate.source}) rejected on /api/executive-summary (${err?.status || err?.code}): ${err?.message}`);
            break;
          }
          const errStatus = Number(err?.status || err?.code);
          if (errStatus === 404 || errStatus === 503) {
            continue;
          }
          break;
        }
      }

      if (!authFailed) {
        break;
      }
    }

    const errStatus = Number(lastErr?.status || lastErr?.code);
    const errMsg = String(lastErr?.message || "Failed to generate AI executive summary.");
    const sanitizedReason = errMsg.replace(/AIza[0-9A-Za-z_-]+/g, "[REDACTED_KEY]");

    if (isGeminiAuthError(lastErr)) {
      return res.status(403).json({
        error: "Your Gemini API key is invalid or unauthorized. Please check or select a valid API key in the Settings > Secrets panel.",
        statusCode: errStatus || 403,
        reason: sanitizedReason
      });
    }
    if (errStatus === 429 || errMsg.includes("RESOURCE_EXHAUSTED")) {
      console.warn("Gemini API quota or rate limit reached on /api/executive-summary.");
      return res.status(429).json({
        error: "Gemini API rate limit or quota reached. Please wait a moment and try again.",
        statusCode: 429,
        reason: sanitizedReason
      });
    }
    console.error("Executive summary generation error:", errStatus, errMsg);
    return res.status(errStatus >= 400 && errStatus < 600 ? errStatus : 500).json({
      error: `Unable to generate AI Executive Summary: ${sanitizedReason}`
    });
  });

  // 9. Governed Decision Action Execution
  app.post("/api/agent/action-execute", (req, res) => {
    const { actionId, decision, notes } = req.body;
    
    let target = governedActions.find(a => a.id === actionId);
    if (!target) {
      target = {
        id: actionId || `act-${Date.now()}`,
        title: "TReDS Invoice Discounting for Vortex Dynamics",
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
      tenantId: "tenant_nova",
      action: { ...target, tenantId: "tenant_nova" },
      updatedSummary: { ...companySummary, tenantId: "tenant_nova" },
      auditTimestamp: new Date().toISOString()
    });
  });

  // 10. Audit Log
  app.get("/api/agent/audit-log", (req, res) => {
    const mismatchTenant = isPrimaryNovaRequest(req);
    if (mismatchTenant) {
      return res.status(403).json({
        error: `Tenant mismatch: backend audit log is scoped to tenant_nova, received ${mismatchTenant}`,
        tenantId: mismatchTenant,
        actions: []
      });
    }
    res.json({
      tenantId: "tenant_nova",
      actions: governedActions.map(a => ({ ...a, tenantId: "tenant_nova" })),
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
