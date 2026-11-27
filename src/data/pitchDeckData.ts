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
        title: "Deterministic Integrity + Gemini 3.7 Intelligence",
        subtitle: "Mathematical precision where it counts; generative reasoning where it adds value.",
        highlightStat: { value: "Hybrid Engine", label: "Audited ratio math + Google Gemini 3.7 Flash Agent", trend: "Real-time Firestore" },
        bulletPoints: [
          {
            title: "Deterministic Rule Engine",
            desc: "Calculates DSCR, Quick Ratio, DSO, CCC, and Runway with zero mathematical hallucination.",
            iconType: "shield"
          },
          {
            title: "Gemini 3.7 Flash Decision Studio",
            desc: "Provides deep conversational synthesis, custom stress test interpretation, and automated statutory notice drafting.",
            iconType: "cpu"
          },
          {
            title: "Cloud Firestore Architecture",
            desc: "Multi-tenant, role-based access control with real-time state synchronization across all executive terminals.",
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
  }
];
