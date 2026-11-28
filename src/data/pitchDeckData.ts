export interface Slide {
  id: string;
  slideNumber: number;
  title: string;
  subtitle?: string;
  category: string;
  highlightStat?: { value: string; label: string; trend?: string };
  bulletPoints: { title: string; desc: string; iconType?: 'alert' | 'check' | 'trending' | 'cpu' | 'shield' | 'zap' }[];
  visualComponentType?: 'overview_kpi' | 'health_matrix' | 'simulator_preview' | 'decision_ledger' | 'architecture_flow';
  speakerScript: {
    duration: string;
    stageCue: string;
    speechText: string;
    demoActionToPerform: string;
    targetAppTab?: string;
  };
}

export interface SlideDeck {
  id: string;
  title: string;
  subtitle: string;
  tagline: string;
  targetAudience: string;
  estimatedDuration: string;
  slides: Slide[];
}

export const SLIDE_DECKS: SlideDeck[] = [
  {
    id: "deck-cfo-product",
    title: "MSME CFO Product Walkthrough",
    subtitle: "How FinSight AI Transforms Cash Flow Certainty & Working Capital",
    tagline: "See the risk. Simulate the future. Make the decision.",
    targetAudience: "MSME Founders, CFOs, Financial Directors, Bank Credit Officers",
    estimatedDuration: "3 Minutes",
    slides: [
      {
        id: "cfo-s1",
        slideNumber: 1,
        category: "The Market Problem",
        title: "Why 82% of Profitable MSMEs Face Cash Flow Crises",
        subtitle: "Traditional accounting looks backward. FinSight AI looks through the windshield.",
        highlightStat: { value: "₹15 Lakh Cr", label: "Tied up in delayed MSME receivables across India", trend: "68 Days Avg DSO" },
        bulletPoints: [
          {
            title: "Rearview Mirror Reporting",
            desc: "Tally, Zoho, and spreadsheets only show historical bookkeeping entries — missing forward-looking cash traps.",
            iconType: "alert"
          },
          {
            title: "DSO & Working Capital Drift",
            desc: "Receivables quietly drift from 45 days to 68+ days until payroll and supplier deadlines trigger sudden emergencies.",
            iconType: "trending"
          },
          {
            title: "Anchor Client Concentration",
            desc: "A single delayed payment from a primary OEM customer threatens the entire manufacturing operation.",
            iconType: "shield"
          }
        ],
        speakerScript: {
          duration: "0:00 - 0:45",
          stageCue: "Stand confidently, open on Executive Overview screen.",
          speechText: "Good morning. In manufacturing, over 80% of MSMEs that stumble into insolvency are actually profitable on paper. Why? Because traditional accounting software acts like a rearview mirror—it tells you what happened last month, not the cash trap waiting for you in 21 days.\n\nTake Nova Dynamics Industrial Components: healthy orders, 29% gross margins, yet ₹14.5L is locked in overdue receivables, and Days Sales Outstanding has quietly crept up to 68 days. Traditional tools leave founders guessing. FinSight AI changes this with a simple mandate: See the risk. Simulate the future. Make the decision.",
          demoActionToPerform: "Point to the Executive Overview KPI cards showing Health Score (86/100) and Cash Runway (69 Days).",
          targetAppTab: "overview"
        }
      },
      {
        id: "cfo-s2",
        slideNumber: 2,
        category: "Deterministic Intelligence",
        title: "Pillar 1: 9 Tri-Color Health Indicators",
        subtitle: "Instant root-cause diagnostics across Liquidity, Receivables, Solvency & Profitability.",
        highlightStat: { value: "100% Deterministic", label: "Audited formulas with zero generative math hallucinations", trend: "Green • Orange • Red" },
        bulletPoints: [
          {
            title: "Tri-Color Diagnostic Hierarchy",
            desc: "Green (Healthy), Orange (Emerging Friction), Red (Critical Danger) mapped against industrial benchmarks.",
            iconType: "check"
          },
          {
            title: "Automated Root-Cause Attribution",
            desc: "Every indicator doesn't just show a number—it explains *why* the metric shifted and identifies the specific customer or vendor.",
            iconType: "cpu"
          },
          {
            title: "Deep Modal Inspection",
            desc: "1-click modal breakdown reveals historical 6-month trends, impact scores, and exact financial formulas.",
            iconType: "zap"
          }
        ],
        speakerScript: {
          duration: "0:45 - 1:30",
          stageCue: "Navigate to Financial Health Indicators tab. Click on DSO-05 (Orange) or Overdue Receivables REC-08 (Red).",
          speechText: "Our first pillar is instant clarity: 'See the Risk'.\n\nInstead of 50 messy charts, our deterministic engine calculates 9 vital signs and classifies them into a strict tri-color hierarchy. Right here, we immediately see that while our Debt Service Coverage is a stellar Green at 2.85x, our Overdue Receivables are flashing RED at ₹14.5L.\n\nWhen we click into any indicator, FinSight AI provides transparent mathematical attribution: it pinpoints the exact 3 delayed invoices and delivers actionable remedies.",
          demoActionToPerform: "Click 'Financial Health Indicators' tab, open the modal for REC-08 (Overdue Receivables), and point out the root cause breakdown.",
          targetAppTab: "health_indicators"
        }
      },
      {
        id: "cfo-s3",
        slideNumber: 3,
        category: "Predictive Simulation",
        title: "Pillar 2: Real-Time What-If Stress Testing",
        subtitle: "Simulate customer delays, supplier price hikes, and emergency capex before they happen.",
        highlightStat: { value: "< 50ms", label: "Real-time reactive balance calculation", trend: "30-Day Solvency Runway" },
        bulletPoints: [
          {
            title: "Multi-Variable Stress Testing",
            desc: "Adjust client payment delay days, raw material alloy inflation %, revenue shocks, and machinery capex simultaneously.",
            iconType: "trending"
          },
          {
            title: "Visual Baseline vs. Stress Curve",
            desc: "Instant chart overlay comparing standard 30-day forecast against the simulated liquidity trajectory.",
            iconType: "zap"
          },
          {
            title: "One-Click Preset Scenarios",
            desc: "Test worst-case shocks in seconds: 'Severe Client Delay', 'Alloy Inflation Spike', or 'Growth Expansion Crunch'.",
            iconType: "alert"
          }
        ],
        speakerScript: {
          duration: "1:30 - 2:15",
          stageCue: "Switch to the What-If Simulator tab. Select 'Severe 45-Day OEM Delay' preset.",
          speechText: "Our second pillar is: 'Simulate the Future'.\n\nWhat happens if our top client delays their ₹9.8L payment by 45 days while our steel vendor hikes prices by 8%? In the past, this was a multi-hour spreadsheet exercise.\n\nWith FinSight AI, we simply click a preset or adjust the sliders. In milliseconds, the simulation projects our 30-day ending cash dipping from ₹70.1L down to ₹28.5L, shortening our runway to under 25 days. The AI instantly generates a protective mitigation package before the crisis arrives.",
          demoActionToPerform: "Adjust the 'Customer Payment Delay' slider to 45 days and show the live chart divergence.",
          targetAppTab: "simulator"
        }
      },
      {
        id: "cfo-s4",
        slideNumber: 4,
        category: "Governed Execution",
        title: "Pillar 3: Governed Decision Intelligence",
        subtitle: "From AI recommendation to authorized execution with an immutable Firestore audit trail.",
        highlightStat: { value: "+₹9.55L", label: "Instant liquidity unlocked via 1-click TReDS discounting", trend: "CFO Authorized" },
        bulletPoints: [
          {
            title: "Actionable Financial Remedies",
            desc: "Proposes targeted actions: TReDS invoice factoring at 8.2% p.a., dynamic prompt settlement rebates, or legal MSME demand notices.",
            iconType: "shield"
          },
          {
            title: "Zero Black-Box Execution",
            desc: "Human-in-the-loop governance: AI prepares the exact decision package, while the CFO retains full authorization control.",
            iconType: "check"
          },
          {
            title: "Immutable Real-Time Ledger",
            desc: "All approvals immediately synchronize to Cloud Firestore, updating cash projections and audit trails across all executive devices.",
            iconType: "cpu"
          }
        ],
        speakerScript: {
          duration: "2:15 - 3:00",
          stageCue: "Open an action modal in the Executive Overview or AI Decision Studio. Click 'Authorize Action'.",
          speechText: "Our third pillar is: 'Make the Decision'.\n\nAI shouldn't just talk; it must deliver governed action. Rather than waiting weeks, FinSight AI prepares a verified TReDS invoice discounting transaction for the ₹9.8L Vortex Dynamics invoice. With one click, the CFO authorizes the action.\n\nThe system securely logs the approval in Cloud Firestore, adjusts projected working capital by +₹9.55L, and restores our financial health indicator back to GREEN.\n\nSee the risk. Simulate the future. Make the decision. Thank you!",
          demoActionToPerform: "Click 'Authorize Action' on the TReDS proposal and show the instant confirmation toast and ledger update.",
          targetAppTab: "overview"
        }
      }
    ]
  },
  {
    id: "deck-investor-lightning",
    title: "2-Minute Investor & Executive Lightning Deck",
    subtitle: "The Operating System for MSME Working Capital & Solvency",
    tagline: "See the risk. Simulate the future. Make the decision.",
    targetAudience: "Investors, Venture Partners, Accelerators, Enterprise Partners",
    estimatedDuration: "2 Minutes",
    slides: [
      {
        id: "inv-s1",
        slideNumber: 1,
        category: "Market Opportunity",
        title: "The $350B Working Capital Friction",
        subtitle: "Giving 63 million MSMEs the strategic power of a world-class CFO.",
        highlightStat: { value: "63 Million", label: "MSMEs in India driving 30% of national GDP", trend: "<5% Have Dedicated CFOs" },
        bulletPoints: [
          {
            title: "Massive Underserved Market",
            desc: "Small & medium enterprises generate trillions in economic value but operate with blind financial forecasts.",
            iconType: "trending"
          },
          {
            title: "Bookkeeping ≠ Decision Making",
            desc: "Existing ERPs record historical ledgers; FinSight AI provides active, forward-looking decision intelligence.",
            iconType: "cpu"
          },
          {
            title: "Instant Enterprise Value",
            desc: "Reduces DSO by up to 23 days, prevents default cascades, and unlocks non-dilutive working capital.",
            iconType: "zap"
          }
        ],
        speakerScript: {
          duration: "0:00 - 0:40",
          stageCue: "Open pitch with strong eye contact and clear problem framing.",
          speechText: "India has 63 million MSMEs powering 30% of the GDP. Yet less than 5% can afford a full-time Chief Financial Officer. They run multi-crore operations using backward-looking accounting software and gut-feel cash predictions.\n\nFinSight AI is the intelligent financial operating system for enterprise leaders. It connects to the business ledger, continuously evaluates financial health, and empowers founders with three capabilities: See the risk. Simulate the future. Make the decision.",
          demoActionToPerform: "Highlight the top tagline in the app header.",
          targetAppTab: "overview"
        }
      },
      {
        id: "inv-s2",
        slideNumber: 2,
        category: "Technology Moat",
        title: "Deterministic Integrity + Contextual AI Reasoning",
        subtitle: "Mathematical precision where it counts; generative reasoning where it adds value.",
        highlightStat: { value: "Hybrid Engine", label: "Audited ratio math + Server-Side LLM CFO Copilot", trend: "Multi-Tenant RBAC" },
        bulletPoints: [
          {
            title: "Deterministic Rule Engine",
            desc: "Calculates DSCR, Quick Ratio, DSO, CCC, and Runway with zero mathematical hallucination.",
            iconType: "shield"
          },
          {
            title: "Voice-Enabled AI Decision Studio",
            desc: "Provides 3-bullet executive summaries, hands-free voice queries, and automated statutory notice drafting.",
            iconType: "cpu"
          },
          {
            title: "Tenant-Isolated Cloud Architecture",
            desc: "Multi-tenant, 4-tier role-based access control with real-time state synchronization across executive terminals.",
            iconType: "zap"
          }
        ],
        speakerScript: {
          duration: "0:40 - 1:20",
          stageCue: "Navigate to AI CFO Decision Studio tab and show the interactive chat and reasoning steps.",
          speechText: "Financial leaders demand 100% accuracy. We never allow AI to hallucinate financial math. Our hybrid architecture couples a deterministic ratio engine with Google Gemini 3.7 Flash for deep contextual reasoning.\n\nWhen a CFO asks 'Why did my cash buffer drop this week?', the agent inspects the underlying ledger, correlates client payment histories, and formulates precise, governed resolutions.",
          demoActionToPerform: "Click 'AI CFO Decision Studio' and click a prompt pill like 'Why is DSO elevated?'.",
          targetAppTab: "agent_studio"
        }
      },
      {
        id: "inv-s3",
        slideNumber: 3,
        category: "Business Impact",
        title: "Immediate ROI & Scalable Unit Economics",
        subtitle: "Unlocking millions in trapped liquidity from the first month of deployment.",
        highlightStat: { value: "35% Faster", label: "Receivables collection cycle reduction", trend: "0 Covenant Violations" },
        bulletPoints: [
          {
            title: "Liquidity Acceleration",
            desc: "Direct integration with TReDS auction networks releases trapped invoice capital in under 24 hours.",
            iconType: "check"
          },
          {
            title: "Solvency Risk Shield",
            desc: "Dynamic covenant monitoring ensures debt service ratios remain comfortably above bank thresholds.",
            iconType: "shield"
          },
          {
            title: "Enterprise Expansion",
            desc: "Scalable across supply chain ecosystems, tier-1 auto ancillaries, industrial machining, and export manufacturers.",
            iconType: "trending"
          }
        ],
        speakerScript: {
          duration: "1:20 - 2:00",
          stageCue: "Conclude on the Executive Overview with a confident closing call-to-action.",
          speechText: "In pilot deployments, FinSight AI reduces overdue receivables by over 35% and eliminates surprise cash crunches.\n\nWe are turning financial anxiety into strategic confidence for millions of manufacturing enterprises.\n\nFinSight AI: See the risk. Simulate the future. Make the decision. We welcome your partnership.",
          demoActionToPerform: "Return to Executive Overview and conclude presentation.",
          targetAppTab: "overview"
        }
      }
    ]
  },
  {
    id: "deck-investor-stakeholder",
    title: "Investor & Stakeholder Full Pitch Deck",
    subtitle: "Category-Defining Financial Decision OS for MSMEs — Market, Moat, Economics & Roadmap",
    tagline: "See the risk. Simulate the future. Make the decision.",
    targetAudience: "Institutional Investors, Angel Syndicates, Enterprise Banks, Strategic Stakeholders",
    estimatedDuration: "8 Minutes",
    slides: [
      {
        id: "stake-s1",
        slideNumber: 1,
        category: "Title & Vision",
        title: "FinSight AI: The Financial Decision OS for MSMEs",
        subtitle: "Turning backward-looking accounting data into real-time cash flow certainty and governed action.",
        highlightStat: { value: "Decision OS", label: "From reactive bookkeeping to proactive liquidity intelligence", trend: "INR & USD Multi-Tenant" },
        bulletPoints: [
          {
            title: "See the Risk",
            desc: "Continuous 3-tier health monitoring across liquidity, solvency, receivables concentration, and supplier exposure.",
            iconType: "alert"
          },
          {
            title: "Simulate the Future",
            desc: "Instant counterfactual stress testing across 30-day cash trajectories before committing working capital.",
            iconType: "trending"
          },
          {
            title: "Make the Decision",
            desc: "One-click governed execution (TReDS discounting, statutory notices, prompt-pay rebates) with full audit trails.",
            iconType: "shield"
          }
        ],
        speakerScript: {
          duration: "0:00 - 0:45",
          stageCue: "Open on the Executive Overview showing active tenant health score and AI Executive Summary.",
          speechText: "Thank you for joining us. FinSight AI is building the Financial Decision Operating System for the world's most underserved economic engine: MSMEs.\n\nSmall and mid-sized manufacturers run multi-crore supply chains without a CFO, navigating cash flow with rearview spreadsheets. FinSight AI gives every MSME founder and finance leader three capabilities in one unified platform: See the risk, Simulate the future, and Make the decision.",
          demoActionToPerform: "Showcase the FinSight AI Executive Overview header and multi-tenant switcher.",
          targetAppTab: "overview"
        }
      },
      {
        id: "stake-s2",
        slideNumber: 2,
        category: "The Problem",
        title: "Profitable on Paper, Cash-Strapped in Reality",
        subtitle: "82% of MSME distress stems from working capital timing gaps — not lack of demand.",
        highlightStat: { value: "₹15 Lakh Cr", label: "Locked in delayed B2B MSME receivables across India", trend: "68+ Days Avg DSO" },
        bulletPoints: [
          {
            title: "Accounting Tools Look Backward",
            desc: "ERPs and ledgers record yesterday's transactions but fail to warn founders 21 days before a payroll or covenant crunch.",
            iconType: "alert"
          },
          {
            title: "Silent Concentration & Aging Drift",
            desc: "When 30%+ of overdue AR sits with a single anchor buyer, one delayed invoice freezes raw material procurement.",
            iconType: "trending"
          },
          {
            title: "No CFO Bandwidth",
            desc: "Less than 5% of MSMEs can afford a strategic CFO to model scenarios, price discounting trade-offs, or enforce collections.",
            iconType: "cpu"
          }
        ],
        speakerScript: {
          duration: "0:45 - 1:30",
          stageCue: "Switch to a critical-risk entity (e.g., Vanguard Forging or Solaris MedTech) to illustrate live cash stress.",
          speechText: "Let's look at why this matters. Across India alone, over ₹15 Lakh Crore is trapped in delayed MSME receivables. Profitable companies fail not because they lack orders, but because they can't see liquidity traps early enough.\n\nLook at Vanguard Forging in our live workspace: healthy industrial demand, yet 104-day DSO and covenant pressure compress runway to critical red territory. Existing accounting software never alerts them early enough to act.",
          demoActionToPerform: "Switch workspace via Tenant Switcher or open Risk Signals to highlight critical red exposures.",
          targetAppTab: "risks"
        }
      },
      {
        id: "stake-s3",
        slideNumber: 3,
        category: "Solution & Flow",
        title: "End-to-End Decision Loop in One Workspace",
        subtitle: "Diagnose KPIs → Forecast 30-Day Cash → Stress-Test Shocks → Execute Governed Actions.",
        highlightStat: { value: "4-Stage Flow", label: "Unifies analytics, simulation, AI synthesis, and execution", trend: "Zero Tab Fatigue" },
        bulletPoints: [
          {
            title: "1. Morning AI Executive Briefing",
            desc: "3 concise, sentiment-tagged bullets summarize cash runway, overdue drag, and highest-ROI daily priorities.",
            iconType: "zap"
          },
          {
            title: "2. Root-Cause Drill-Down & Recovery",
            desc: "Pinpoints exact overdue invoices and stages TReDS auctions, MSMED statutory notices, or early-pay rebates.",
            iconType: "check"
          },
          {
            title: "3. CFO Sign-Off & Board Audit Exports",
            desc: "Role-gated approval queue records immutable decisions and exports quarterly PDF, CSV, and JSON compliance packs.",
            iconType: "shield"
          }
        ],
        speakerScript: {
          duration: "1:30 - 2:15",
          stageCue: "Walk across the top Executive Overview KPI cards and the 3-bullet AI Executive Summary widget.",
          speechText: "FinSight AI replaces fragmented Excel sheets with a closed-loop workflow. Every morning, a founder sees a 3-bullet AI Executive Summary tailored to their exact cash and receivables posture. From there, they can drill into overdue invoices, test a 'what-if' scenario, and execute a CFO-approved recovery action in under two minutes.",
          demoActionToPerform: "Point out the AI Executive Summary widget and Governed AI Recommendations queue.",
          targetAppTab: "overview"
        }
      },
      {
        id: "stake-s4",
        slideNumber: 4,
        category: "Product Showcase: Diagnostics",
        title: "Deterministic 3-Tier Matrix & MoM Trend Sparklines",
        subtitle: "Zero hallucinated math — audited financial formulas paired with 6-month trend intelligence.",
        highlightStat: { value: "9 Core Ratios", label: "DSCR, Quick Ratio, DSO, CCC, Cash Runway & Concentration", trend: "6M Recharts Sparklines" },
        bulletPoints: [
          {
            title: "Traffic-Light Clarity (Green / Orange / Red)",
            desc: "Every metric is continuously scored against manufacturing benchmarks so leadership triages red alerts instantly.",
            iconType: "check"
          },
          {
            title: "Interactive Recharts Sparklines",
            desc: "Each indicator card visualizes 6-month Month-over-Month trajectory, benchmark line, and MoM delta badge.",
            iconType: "trending"
          },
          {
            title: "Transparent Formula Attribution",
            desc: "Clicking any card opens its computation formula, root-cause narrative, and threshold classification guide.",
            iconType: "cpu"
          }
        ],
        speakerScript: {
          duration: "2:15 - 3:00",
          stageCue: "Navigate to Financial Health Indicators tab and hover over a Recharts sparkline, then click a Red card.",
          speechText: "In finance, generative AI must never guess arithmetic. All nine core ratios—from Debt Service Coverage to Cash Conversion Cycle—are computed deterministically.\n\nEach card includes an interactive Recharts sparkline showing six-month Month-over-Month momentum against target benchmarks, and one click reveals the exact formula and root-cause invoices behind every alert.",
          demoActionToPerform: "Open Financial Health Indicators tab, inspect sparkline tooltip, and click REC-08 modal.",
          targetAppTab: "health_indicators"
        }
      },
      {
        id: "stake-s5",
        slideNumber: 5,
        category: "Product Showcase: Forecasting",
        title: "30-Day Cash Trajectory & Real-Time What-If Simulator",
        subtitle: "Anticipate liquidity troughs weeks ahead and test counterfactual shocks interactively.",
        highlightStat: { value: "< 50ms", label: "Instant counterfactual cash & runway recalculation", trend: "Daily Inflow/Outflow" },
        bulletPoints: [
          {
            title: "30-Day Multi-Mode Cash Forecast",
            desc: "Switch between continuous area curve, milestone markers, and daily bar charts anchored to the live calendar.",
            iconType: "trending"
          },
          {
            title: "Interactive Stress Sliders",
            desc: "Simulate customer payment delays, raw material inflation, revenue drops, and emergency capex simultaneously.",
            iconType: "alert"
          },
          {
            title: "Actionable Counter-Measures",
            desc: "Every stress simulation outputs a prescriptive liquidity buffer plan that stages directly into the approval queue.",
            iconType: "zap"
          }
        ],
        speakerScript: {
          duration: "3:00 - 3:50",
          stageCue: "Show Cash Flow & Transactions tab briefly, then open What-If Simulator and move the Payment Delay slider.",
          speechText: "Before a founder signs off on new machinery capex or extends credit to a major buyer, they open our What-If Simulator. Adjusting payment delay or supplier inflation sliders recalculates 30-day minimum cash and risk tiers in real time—preventing liquidity crunches before they hit the bank account.",
          demoActionToPerform: "Navigate to What-If Simulator and adjust delay sliders to trigger dynamic counter-measure output.",
          targetAppTab: "simulator"
        }
      },
      {
        id: "stake-s6",
        slideNumber: 6,
        category: "Product Showcase: AI CFO Studio",
        title: "Voice-Activated AI CFO Copilot & Governed Execution",
        subtitle: "Hands-free treasury intelligence with mandatory human-in-the-loop CFO authorization.",
        highlightStat: { value: "Voice + Text", label: "Web Speech API hands-free queries & reasoning traces", trend: "4-Tier RBAC Security" },
        bulletPoints: [
          {
            title: "Hands-Free Web Speech Input",
            desc: "Busy founders speak financial questions directly into 'Ask Agent' fields across Overview and Decision Studio.",
            iconType: "cpu"
          },
          {
            title: "Explainable Tool & Ledger Reasoning",
            desc: "Displays step-by-step reasoning traces, highlighted indicators, and quantified cash-impact proposals.",
            iconType: "check"
          },
          {
            title: "Strict Role-Gated Execution",
            desc: "Analysts can model and stage proposals; only CFOs or Admins can authorize treasury disbursements and notices.",
            iconType: "shield"
          }
        ],
        speakerScript: {
          duration: "3:50 - 4:40",
          stageCue: "Navigate to AI CFO Decision Studio, point out the microphone voice button and governed approval workflow.",
          speechText: "Founders don't want another dashboard to click through on the factory floor. With integrated browser Speech-to-Text, they can ask FinSight AI hands-free: 'How do we unlock ₹10L before payroll?' The agent inspects the active entity's invoices, prepares a TReDS discounting proposal, and routes it exclusively to authorized CFOs for one-click sign-off.",
          demoActionToPerform: "Open AI CFO Decision Studio and show prompt execution + CFO approval modal.",
          targetAppTab: "agent_studio"
        }
      },
      {
        id: "stake-s7",
        slideNumber: 7,
        category: "Market Opportunity",
        title: "A $350B Working Capital Opportunity Across 63M MSMEs",
        subtitle: "Capturing high-margin SaaS + treasury execution value across industrial supply chains.",
        highlightStat: { value: "8.5M+ SOM", label: "Digitally GST-registered MSMEs needing active cash governance", trend: "30% of GDP" },
        bulletPoints: [
          {
            title: "TAM: 63 Million MSMEs ($350B+ Credit & Liquidity Gap)",
            desc: "Manufacturing, precision engineering, agro-processing, and B2B suppliers operating on 30-to-90 day credit cycles.",
            iconType: "trending"
          },
          {
            title: "SAM: 8.5M+ GST & Digital ERP MSMEs",
            desc: "Growth-stage enterprises (₹5 Cr – ₹250 Cr turnover) already generating digital invoices but lacking CFO tooling.",
            iconType: "cpu"
          },
          {
            title: "Initial Beachhead: Tier-1 & Tier-2 Manufacturing Clusters",
            desc: "Auto ancillaries, CNC engineering, and MedTech suppliers with high invoice values and TReDS eligibility.",
            iconType: "zap"
          }
        ],
        speakerScript: {
          duration: "4:40 - 5:30",
          stageCue: "Hold steady on slide metrics; emphasize TAM -> SAM -> Beachhead discipline.",
          speechText: "The macro opportunity is massive. While India has 63 million MSMEs, our immediate serviceable market is over 8.5 million GST-registered, digitally invoicing enterprises between ₹5 Crore and ₹250 Crore in revenue.\n\nWe target manufacturing and B2B industrial clusters first—where single delayed OEM invoices justify FinSight AI's annual subscription on day one.",
          demoActionToPerform: "Reference the 5 synthetic industrial & MedTech tenant profiles in the Tenant Switcher.",
          targetAppTab: "overview"
        }
      },
      {
        id: "stake-s8",
        slideNumber: 8,
        category: "Technical Moat & Architecture",
        title: "Enterprise Multi-Tenancy, Isolation & Audit Integrity",
        subtitle: "Built from day one for zero cross-tenant leakage, multi-currency scale, and compliance.",
        highlightStat: { value: "Zero Leakage", label: "Per-tenant ledger state + AbortController request guards", trend: "PDF / CSV / JSON" },
        bulletPoints: [
          {
            title: "Strict Tenant-Bound Data Pipeline",
            desc: "Isolated per-tenant state stores, monotonic fetch tokens, and server-side tenant validation prevent cross-entity contamination.",
            iconType: "shield"
          },
          {
            title: "4-Tier RBAC & Cloud Persistence",
            desc: "Granular permissions across CFO, Analyst, Observer/Auditor, and Admin roles synced with Firebase Auth & Firestore.",
            iconType: "cpu"
          },
          {
            title: "Board-Ready Audit Exports & Multi-Currency",
            desc: "Live INR/USD conversion and one-click quarterly PDF, CSV, and JSON reports aligned to fiscal quarters.",
            iconType: "check"
          }
        ],
        speakerScript: {
          duration: "5:30 - 6:20",
          stageCue: "Demonstrate quick tenant switching or click Export Report to show quarterly compliance packs.",
          speechText: "Trust is our moat. Financial software fails if multi-entity data ever crosses wires or if auditors can't verify AI recommendations.\n\nOur architecture enforces strict tenant-isolated ledgers, AbortController race-condition guards, four-tier RBAC, and board-ready PDF/CSV/JSON exports out of the box.",
          demoActionToPerform: "Switch between two tenants and highlight instant atomic entity isolation and currency toggle.",
          targetAppTab: "overview"
        }
      },
      {
        id: "stake-s9",
        slideNumber: 9,
        category: "Business Model & Differentiation",
        title: "Dual Revenue Engine & Clear Competitive Advantage",
        subtitle: "Predictable B2B SaaS subscriptions layered with high-margin liquidity execution take-rates.",
        highlightStat: { value: "SaaS + Take Rate", label: "Recurring platform tiers + TReDS/financing origination share", trend: "High LTV:CAC" },
        bulletPoints: [
          {
            title: "Tiered SaaS Subscription",
            desc: "Per-entity monthly plans for Growth MSMEs, Multi-Entity Groups, and Virtual CFO / Advisory Practices.",
            iconType: "trending"
          },
          {
            title: "Embedded Working Capital Monetization",
            desc: "Origination fee share on TReDS invoice factoring, supply chain finance, and automated credit insurance.",
            iconType: "zap"
          },
          {
            title: "Why We Win vs. Legacy Tools",
            desc: "Tally/Zoho record past books; spreadsheets break under stress; FinSight AI delivers predictive simulation + governed execution.",
            iconType: "check"
          }
        ],
        speakerScript: {
          duration: "6:20 - 7:10",
          stageCue: "Highlight Invoices & Receivables tab showing TReDS discounting actions.",
          speechText: "Our monetization pairs predictable SaaS ARR with embedded fintech upside. Every MSME starts on a clean monthly SaaS tier for cash diagnostics and What-If modeling. When they execute TReDS invoice discounting or early-settlement workflows inside FinSight AI, we unlock a recurring transaction take-rate with near-zero incremental acquisition cost.",
          demoActionToPerform: "Navigate to Invoices & Receivables and point out the TReDS action trigger.",
          targetAppTab: "receivables"
        }
      },
      {
        id: "stake-s10",
        slideNumber: 10,
        category: "Roadmap & Strategic Ask",
        title: "Roadmap: From Decision OS to Autonomous Treasury Network",
        subtitle: "Scaling live ERP connectors, automated execution, and institutional partnerships.",
        highlightStat: { value: "12-Month Plan", label: "Live Tally/Zoho/GSTN sync + Automated TReDS & Alerts", trend: "Partner Ready" },
        bulletPoints: [
          {
            title: "Phase 1 (Q1–Q2): Live Accounting & Bank Ingestion",
            desc: "One-click OAuth/API sync with TallyPrime, Zoho Books, GSTN e-invoices, and RBI Account Aggregator bank feeds.",
            iconType: "cpu"
          },
          {
            title: "Phase 2 (Q3): Automated TReDS & Collections Dispatch",
            desc: "End-to-end WhatsApp/email payment links, live TReDS auction APIs, and Slack/email covenant breach alerts.",
            iconType: "zap"
          },
          {
            title: "Strategic Partnership & Capital Ask",
            desc: "Seeking strategic capital, banking/TReDS channel partners, and design-partner MSME cohorts to scale nationwide.",
            iconType: "shield"
          }
        ],
        speakerScript: {
          duration: "7:10 - 8:00",
          stageCue: "Return to Executive Overview for closing Q&A.",
          speechText: "Our roadmap focuses on eliminating all manual data entry: live Tally, Zoho, GSTN, and Account Aggregator feeds, automated TReDS auction execution, and probabilistic cash confidence bands.\n\nWe invite investors, banking partners, and MSME ecosystem leaders to join us in turning working capital anxiety into confident growth. FinSight AI: See the risk. Simulate the future. Make the decision. Thank you—we'd love your questions.",
          demoActionToPerform: "Return to Executive Overview and open floor for investor/stakeholder Q&A.",
          targetAppTab: "overview"
        }
      }
    ]
  }
];
