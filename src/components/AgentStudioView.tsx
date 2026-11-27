import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  FileText, 
  ArrowRight,
  RefreshCw,
  Sliders,
  History,
  AlertTriangle,
  Database,
  ThumbsUp,
  ThumbsDown,
  Check,
  Tag
} from 'lucide-react';
import { AgentChatMessage, GovernedAction, CompanyFinancialSummary, AgentFeedback } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';
import { AgentFeedbackWidget } from './AgentFeedbackWidget';
import { FinSightLogo } from './FinSightLogo';
import { getLocalCachedFeedback, loadRecentAgentFeedbacks } from '../lib/agentFeedbackService';

interface AgentStudioViewProps {
  summary: CompanyFinancialSummary;
  governedActions: GovernedAction[];
  onAuthorizeAction: (actionId: string, decision: 'approved' | 'rejected', notes?: string) => void;
  onNavigateTab: (tabId: string) => void;
}

export const AgentStudioView: React.FC<AgentStudioViewProps> = ({
  summary,
  governedActions,
  onAuthorizeAction,
  onNavigateTab
}) => {
  const { convertText } = useCurrency();
  const { currentUser, userProfile } = useAuth();
  const { currentTenantId } = useTenant();
  const [messages, setMessages] = useState<AgentChatMessage[]>([
    {
      id: 'msg-init-1',
      role: 'agent',
      content: `**FinSight Autonomous Financial Decision Agent Initialized.**\n\nConnected to **${summary.companyName}** live financial ledger and risk matrix.\n\n### Current System Posture:\n- **Health Score:** ${summary.healthScore} / 100 (LOW Risk)\n- **Operating Cash:** ${summary.formattedCashBalance} (69 Days Runway)\n- **Primary Vulnerability:** ₹14.5L overdue receivables > 60 days (🔴 Red Indicator)\n- **Customer Concentration:** Apex Auto Corp represents 38.7% of receivables exposure.\n\nHow can I assist your financial decisions today? You can ask for root-cause diagnoses, simulate cash shocks, or authorize working capital mitigations.`,
      timestamp: 'Today, 09:00 AM',
      reasoningSteps: [
        'Ingested PostgreSQL ledger transactions across Q2-Q3',
        'Evaluated 9 deterministic health indicators against MSME manufacturing benchmarks',
        'Correlated client payment aging matrix with 30-day cash projections'
      ]
    },
    {
      id: 'msg-init-2',
      role: 'user',
      content: 'Why is my cash-flow risk profile changing?',
      timestamp: 'Today, 09:02 AM'
    },
    {
      id: 'msg-init-3',
      role: 'agent',
      content: `**Automated Financial Reasoning (Simulated Model):**\n\nOverdue receivables of **₹14.5L** out of total outstanding **₹62.0L** are currently the main drivers in ${summary.companyName}'s profile.\n\n### 3-Tier Indicator Status Matrix:\n- 🟢 **Green (Good):** Operating cash reserves remain healthy at **₹42.5L** with a robust **2.85x DSCR** debt coverage.\n- 🟠 **Orange (Needs Attention):** Days Sales Outstanding (DSO) has stretched to **68 days** (target ≤45d), locking up ~₹18.2L in delayed cash velocity.\n- 🔴 **Red (Critical Attention):** **₹14.5L in overdue receivables >60d** (Vortex Dynamics ₹9.80L, AeroFluidics ₹4.70L). If unaddressed, this will cause 30-day ending cash to miss the ₹70.1L forecast.\n\nI have staged an immediate governed liquidity action for your review below:`,
      timestamp: 'Today, 09:02 AM',
      reasoningSteps: [
        'Analyzed REC-08 (Overdue Receivables > 60d) indicator state: RED (₹14.5L vs threshold ₹5.0L)',
        'Ran aging correlation: Vortex Dynamics invoice INV-2026-089 has been unpaid for 49 days',
        'Computed TReDS factoring viability at 8.2% p.a. discount vs overdraft interest cost of 12.5% p.a.'
      ],
      toolInvocations: [
        {
          toolName: 'FinancialHealthEvaluator',
          description: 'Evaluated 9 metrics across Liquidity, Receivables, Solvency & Margins',
          resultSummary: '4 Green, 3 Orange, 2 Red indicators identified'
        },
        {
          toolName: 'TReDSFactoringEngine',
          description: 'Queried institutional auction clearing rates for automotive OEM invoices',
          resultSummary: '8.2% p.a. clearing rate available, estimated yield: ₹9.55L within 24 hours'
        }
      ],
      proposedAction: {
        id: 'act-1',
        title: 'TReDS Invoice Discounting for Vortex Dynamics Invoices',
        description: 'Submit ₹9.80L Vortex Dynamics invoice (INV-2026-089) for instant auction on TReDS at competitive 8.2% p.a. rate.',
        category: 'Liquidity',
        estimatedCashImpact: 955000,
        formattedCashImpact: '+₹9.55L Liquid Cash',
        urgency: 'Immediate',
        status: 'pending_approval',
        riskReduction: 'Reduces overdue receivables by 67.5% and prevents cash runway drop.',
        timestamp: 'Just now'
      }
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [expandedReasoning, setExpandedReasoning] = useState<Record<string, boolean>>({
    'msg-init-3': true
  });
  const [activeSubTab, setActiveSubTab] = useState<'chat' | 'audit_log' | 'refinement'>('chat');
  const [feedbackMap, setFeedbackMap] = useState<Record<string, AgentFeedback>>(() => getLocalCachedFeedback());
  const [allFeedbacks, setAllFeedbacks] = useState<AgentFeedback[]>(() => Object.values(getLocalCachedFeedback()));
  const [feedbackFilter, setFeedbackFilter] = useState<'all' | 'helpful' | 'unhelpful'>('all');

  // Sync recent feedbacks from Firestore on mount
  useEffect(() => {
    let isMounted = true;
    loadRecentAgentFeedbacks(50).then(remoteItems => {
      if (!isMounted) return;
      setAllFeedbacks(remoteItems);
      const newMap: Record<string, AgentFeedback> = {};
      remoteItems.forEach(item => {
        newMap[item.messageId] = item;
      });
      setFeedbackMap(prev => ({ ...newMap, ...prev }));
    }).catch(err => {
      console.warn('[AgentStudio] Notice syncing remote feedback:', err);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFeedbackChange = (newFeedback: AgentFeedback) => {
    setFeedbackMap(prev => ({ ...prev, [newFeedback.messageId]: newFeedback }));
    setAllFeedbacks(prev => {
      const idx = prev.findIndex(f => f.id === newFeedback.id || f.messageId === newFeedback.messageId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = newFeedback;
        return copy;
      }
      return [newFeedback, ...prev];
    });
  };

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText || inputPrompt).trim();
    if (!textToSend || isThinking) return;

    const userMsgId = `msg-${Date.now()}`;
    const newMsg: AgentChatMessage = {
      id: userMsgId,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputPrompt('');
    setIsThinking(true);

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          conversationHistory: messages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      const contentType = res.headers.get('content-type');
      if (res.ok && contentType && contentType.includes('application/json')) {
        const agentData: AgentChatMessage = await res.json();
        setMessages(prev => [...prev, agentData]);
        if (agentData.reasoningSteps && agentData.reasoningSteps.length > 0) {
          setExpandedReasoning(prev => ({ ...prev, [agentData.id]: true }));
        }
      } else {
        // Safe deterministic response fallback
        const qLower = textToSend.toLowerCase();
        let fallbackText = `**Financial Decision Intelligence Analysis:**\n\nBased on your ledger state, ${summary.companyName} holds **${summary.formattedCashBalance}** in cash with a healthy **${summary.healthScore}/100** health score. However, **${summary.formattedOverdueReceivables}** in overdue receivables (>60d) requires active working capital management.\n\n### Recommended Actions:\n1. Execute TReDS discounting for delayed OEM receivables.\n2. Set payment reminder cadence at Day 30 and Day 45.`;
        
        let proposedAction: GovernedAction | undefined = undefined;
        if (qLower.includes("why") || qLower.includes("risk") || qLower.includes("cash")) {
          fallbackText = `**Automated Financial Reasoning:**\n\nOverdue receivables of **${summary.formattedOverdueReceivables}** out of total outstanding **${summary.formattedTotalReceivables}** are currently the primary liquidity constraint.\n\n- 🟢 **Cash Cushion:** ${summary.formattedCashBalance} (69 Days Runway)\n- 🟠 **DSO:** 68 Days (Benchmarked to ≤45 Days)\n- 🔴 **Overdue Receivables:** ${summary.formattedOverdueReceivables} overdue past 60 days`;
          proposedAction = {
            id: `act-${Date.now()}`,
            title: "Execute TReDS Invoice Factoring",
            description: "Discount overdue invoice on TReDS platform to immediately release liquidity.",
            category: "Liquidity",
            estimatedCashImpact: 955000,
            formattedCashImpact: "+₹9.55L Liquid Cash",
            urgency: "Immediate",
            status: "pending_approval",
            riskReduction: "Recovers 67.5% of overdue receivables and prevents cash buffer erosion.",
            timestamp: "Just now"
          };
        }

        const fallbackAgentMsg: AgentChatMessage = {
          id: `msg-fallback-${Date.now()}`,
          role: 'agent',
          content: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reasoningSteps: [
            "Evaluated 9 deterministic indicators against manufacturing benchmarks",
            "Correlated customer payment schedules against 30-day projected cash flow"
          ],
          proposedAction
        };
        setMessages(prev => [...prev, fallbackAgentMsg]);
        setExpandedReasoning(prev => ({ ...prev, [fallbackAgentMsg.id]: true }));
      }
    } catch (e) {
      console.warn("Agent chat network note (using deterministic reasoning fallback):", e);
      const fallbackAgentMsg: AgentChatMessage = {
        id: `msg-fallback-${Date.now()}`,
        role: 'agent',
        content: `**Automated Financial Health Assessment:**\n\n${summary.companyName} maintains a **${summary.healthScore}/100** financial health score with **${summary.formattedCashBalance}** operating cash. Review the **Financial Health** and **Receivables** tabs to view specific Green, Orange, and Red status indicators.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reasoningSteps: [
          "Processed balance sheet liquidity and debt service coverage (2.85x DSCR)",
          "Confirmed solvency buffer intact despite customer payment delays"
        ]
      };
      setMessages(prev => [...prev, fallbackAgentMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const toggleReasoning = (msgId: string) => {
    setExpandedReasoning(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const executedActions = governedActions.filter(a => a.status === 'executed');

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <FinSightLogo size="sm" withGlow={false} className="shrink-0" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              AI CFO Decision Studio & Governed Agent
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Autonomous financial intelligence with auditable deterministic validation, tool execution, and human approval controls.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start sm:self-auto">
          <button
            onClick={() => setActiveSubTab('chat')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'chat' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Agent Interaction</span>
          </button>
          
          <button
            onClick={() => setActiveSubTab('refinement')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'refinement' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span>Model Refinement ({allFeedbacks.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('audit_log')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'audit_log' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5 text-blue-600" />
            <span>Audit Trail ({executedActions.length})</span>
          </button>
        </div>
      </div>

      {activeSubTab === 'chat' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Chat Stream (8 Cols) */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col h-[650px] overflow-hidden">
            
            {/* Messages Area */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5 bg-slate-50/40">
              {messages.map((msg) => {
                const isAgent = msg.role === 'agent';

                return (
                  <div 
                    key={msg.id} 
                    className={`flex gap-3 ${isAgent ? 'items-start' : 'items-start flex-row-reverse'}`}
                  >
                    {/* Avatar */}
                    {isAgent ? (
                      <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 ring-1 ring-slate-200 shadow-2xs bg-white p-0.5 flex items-center justify-center">
                        <FinSightLogo size="xs" withGlow={false} className="w-full h-full" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold bg-blue-600 text-white shadow-2xs">
                        CFO
                      </div>
                    )}

                    {/* Message Body */}
                    <div className={`space-y-2 max-w-[85%] sm:max-w-[75%]`}>
                      
                      <div className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                        isAgent 
                          ? 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-xs' 
                          : 'bg-blue-600 text-white rounded-tr-xs'
                      }`}>
                        
                        {/* Agent message markdown-like format */}
                        <div className="whitespace-pre-line space-y-2">
                          {convertText(msg.content)}
                        </div>

                        {/* Reasoning trace dropdown */}
                        {isAgent && msg.reasoningSteps && msg.reasoningSteps.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                            <button
                              onClick={() => toggleReasoning(msg.id)}
                              className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3 text-amber-500" />
                              <span>Reasoning Trace ({msg.reasoningSteps.length} Steps)</span>
                              {expandedReasoning[msg.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>

                            {expandedReasoning[msg.id] && (
                              <div className="bg-slate-50 p-2.5 rounded-lg text-[11px] text-slate-600 space-y-1 font-mono border border-slate-100">
                                {msg.reasoningSteps.map((step, idx) => (
                                  <div key={idx} className="flex items-start gap-1.5">
                                    <span className="text-blue-500 font-bold">•</span>
                                    <span>{convertText(step)}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Tool Invocations */}
                        {isAgent && msg.toolInvocations && msg.toolInvocations.length > 0 && (
                          <div className="mt-2.5 space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Automated Tool Invocations
                            </span>
                            <div className="grid grid-cols-1 gap-1.5">
                              {msg.toolInvocations.map((t, idx) => (
                                <div key={idx} className="bg-slate-50 p-2 rounded-md border border-slate-200/60 text-[11px] flex items-center justify-between">
                                  <span className="font-mono font-bold text-blue-700">⚡ {t.toolName}</span>
                                  <span className="text-slate-500 text-[10px]">{t.resultSummary}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Embedded Governed Action Card */}
                        {isAgent && msg.proposedAction && (
                          <div className="mt-4 p-4 rounded-xl bg-slate-900 text-white space-y-3 shadow-md">
                            <div className="flex items-center justify-between">
                              <span className="text-amber-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                <Zap className="w-3.5 h-3.5" />
                                <span>Governed Action Staged</span>
                              </span>
                              <span className="text-[10px] bg-rose-900 text-rose-200 border border-rose-700 px-2 py-0.5 rounded-full font-bold">
                                {msg.proposedAction.urgency}
                              </span>
                            </div>

                            <div>
                              <h4 className="text-sm font-bold text-white">
                                {convertText(msg.proposedAction.title)}
                              </h4>
                              <p className="text-xs text-slate-300 mt-1">
                                {convertText(msg.proposedAction.description)}
                              </p>
                            </div>

                            <div className="flex items-center justify-between text-xs bg-slate-800 p-2.5 rounded-lg">
                              <span className="text-slate-400">Cash Impact:</span>
                              <span className="font-bold text-emerald-400 font-mono">
                                {convertText(msg.proposedAction.formattedCashImpact)}
                              </span>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-1">
                              <button
                                onClick={() => onAuthorizeAction(msg.proposedAction!.id, 'rejected')}
                                className="text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-md cursor-pointer"
                              >
                                Dismiss
                              </button>
                              
                              <button
                                onClick={() => onAuthorizeAction(msg.proposedAction!.id, 'approved')}
                                className="text-xs font-bold text-slate-900 bg-amber-400 hover:bg-amber-300 px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Authorize & Execute</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Did this help? Feedback mechanism for agent suggestions */}
                        {isAgent && (
                          <AgentFeedbackWidget
                            message={msg}
                            userId={currentUser?.uid || userProfile?.uid || 'demo-cfo-user'}
                            userEmail={currentUser?.email || userProfile?.email || 'cfo@novadynamics.in'}
                            tenantId={currentTenantId || 'nova-dynamics'}
                            initialFeedback={feedbackMap[msg.id]}
                            onFeedbackChange={handleFeedbackChange}
                          />
                        )}
                      </div>

                      <div className={`text-[10px] text-slate-400 ${isAgent ? 'pl-2' : 'text-right pr-2'}`}>
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isThinking && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center text-xs">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-3.5 bg-white rounded-2xl border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                    <span>Analyzing synthetic scenario simulation and evaluating health parameters...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3.5 sm:p-4 bg-white border-t border-slate-200">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Ask FinSight AI CFO (e.g. 'Simulate 45-day delay on Vortex Dynamics', 'How to improve DSO?')..."
                  value={inputPrompt}
                  onChange={(e) => setInputPrompt(e.target.value)}
                  className="flex-1 text-xs sm:text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!inputPrompt.trim() || isThinking}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <span>Send</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          {/* Right Sidebar: Quick Agent Tools & Scenario Presets (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Quick Prompt Presets */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Executive Decision Prompts</span>
              </h3>

              <div className="space-y-2">
                <button
                  onClick={() => handleSendMessage("Why is my cash-flow risk profile changing?")}
                  className="w-full text-left p-2.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200/80 hover:border-blue-200 rounded-lg text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  📈 Why is my cash-flow risk profile changing?
                </button>

                <button
                  onClick={() => handleSendMessage(convertText("What happens if Vortex Dynamics delays ₹14.5L payment by 45 days?"))}
                  className="w-full text-left p-2.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200/80 hover:border-blue-200 rounded-lg text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  ⚡ {convertText("What if Vortex Dynamics delays ₹14.5L by 45 days?")}
                </button>

                <button
                  onClick={() => handleSendMessage("Explain our Red and Orange health indicators and how to resolve them.")}
                  className="w-full text-left p-2.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200/80 hover:border-blue-200 rounded-lg text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  🔴 Review Critical Red Health Indicators
                </button>

                <button
                  onClick={() => handleSendMessage("How can we negotiate 1.5% prompt settlement with key suppliers?")}
                  className="w-full text-left p-2.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200/80 hover:border-blue-200 rounded-lg text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  ⚡ Supplier Settlement Optimization
                </button>
              </div>
            </div>

            {/* Model Refinement & RLHF Posture */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/90 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span>RLHF Model Refinement</span>
                </span>
                <span className="text-[10px] font-mono font-semibold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-sm">
                  Active
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Your 'Did this help?' ratings are synchronized to Firestore for fine-tuning autonomous CFO recommendations.
              </p>
              <div className="pt-1 flex items-center justify-between text-xs font-medium text-slate-700">
                <span>Ratings Logged:</span>
                <span className="font-mono font-bold text-slate-900">{allFeedbacks.length}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveSubTab('refinement')}
                className="w-full text-center text-xs font-semibold text-blue-600 hover:text-blue-800 pt-1 cursor-pointer"
              >
                Open Refinement Telemetry →
              </button>
            </div>

            {/* Governed Decision Guardrails Notice */}
            <div className="bg-slate-900 text-white p-5 rounded-xl space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Governed Decision Architecture</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                All AI agent prescriptions require human verification. Zero irreversible bank transfers or contract dispatches occur without explicit CFO cryptographic authorization.
              </p>
            </div>
          </div>
        </div>
      ) : activeSubTab === 'refinement' ? (
        /* Model Refinement & RLHF Telemetry Tab */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Autonomous Decision Model Refinement & RLHF Log
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Ratings captured via the 'Did this help?' prompt are stored in Cloud Firestore (<span className="font-mono text-slate-700 font-semibold">/agent_feedback</span>) to continuously train and align model policy.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Firestore Synced</span>
              </span>
              <span className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200">
                Target: gemini-3.8-flash
              </span>
            </div>
          </div>

          {/* Metrics Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-xs font-medium text-slate-500 block">Total Ratings Logged</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-slate-900 font-mono">{allFeedbacks.length}</span>
                <span className="text-xs text-slate-500">interactions</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80">
              <span className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Helpful Recommendations</span>
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-emerald-900 font-mono">
                  {allFeedbacks.filter(f => f.rating === 'helpful').length}
                </span>
                <span className="text-xs text-emerald-700 font-medium">
                  {allFeedbacks.length > 0 
                    ? `(${Math.round((allFeedbacks.filter(f => f.rating === 'helpful').length / allFeedbacks.length) * 100)}%)` 
                    : '100%'}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200/80">
              <span className="text-xs font-medium text-rose-700 flex items-center gap-1">
                <ThumbsDown className="w-3.5 h-3.5" />
                <span>Needs Model Calibration</span>
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-rose-900 font-mono">
                  {allFeedbacks.filter(f => f.rating === 'unhelpful').length}
                </span>
                <span className="text-xs text-rose-700 font-medium">
                  {allFeedbacks.length > 0 
                    ? `(${Math.round((allFeedbacks.filter(f => f.rating === 'unhelpful').length / allFeedbacks.length) * 100)}%)` 
                    : '0%'}
                </span>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setFeedbackFilter('all')}
                className={`text-xs px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  feedbackFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({allFeedbacks.length})
              </button>
              <button
                type="button"
                onClick={() => setFeedbackFilter('helpful')}
                className={`text-xs px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  feedbackFilter === 'helpful' ? 'bg-white text-emerald-700 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Helpful ({allFeedbacks.filter(f => f.rating === 'helpful').length})
              </button>
              <button
                type="button"
                onClick={() => setFeedbackFilter('unhelpful')}
                className={`text-xs px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  feedbackFilter === 'unhelpful' ? 'bg-white text-rose-700 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Needs Improvement ({allFeedbacks.filter(f => f.rating === 'unhelpful').length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveSubTab('chat')}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold cursor-pointer flex items-center gap-1"
            >
              <span>Rate more in Chat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Feedbacks Stream / Cards */}
          <div className="space-y-3">
            {allFeedbacks
              .filter(f => feedbackFilter === 'all' || f.rating === feedbackFilter)
              .map((fb, idx) => {
                const isPositive = fb.rating === 'helpful';
                return (
                  <div
                    key={fb.id || `fb-item-${idx}`}
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all shadow-2xs space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            isPositive
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-rose-100 text-rose-800 border border-rose-200'
                          }`}
                        >
                          {isPositive ? <ThumbsUp className="w-3 h-3" /> : <ThumbsDown className="w-3 h-3" />}
                          <span>{isPositive ? 'Helpful Suggestion' : 'Needs Improvement'}</span>
                        </span>

                        {fb.feedbackTag && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            <Tag className="w-3 h-3 text-blue-500" />
                            <span>{fb.feedbackTag}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                        <span>Doc ID: {fb.id}</span>
                        <span>•</span>
                        <span>{new Date(fb.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                      </div>
                    </div>

                    {/* Agent Suggestion Snippet */}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-700 leading-relaxed font-mono">
                      <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1 font-sans">
                        Target Agent Suggestion:
                      </span>
                      "{fb.agentSuggestionSnippet}"
                    </div>

                    {/* Feedback Note if available */}
                    {fb.feedbackNote && (
                      <div className="text-xs text-slate-800 bg-amber-50/60 border border-amber-200/60 p-2.5 rounded-lg flex items-start gap-2">
                        <span className="font-semibold text-amber-800 shrink-0">CFO Note:</span>
                        <span>{fb.feedbackNote}</span>
                      </div>
                    )}

                    {/* Metadata Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <span>User: <strong className="text-slate-700">{fb.userEmail || fb.userId}</strong></span>
                        <span>•</span>
                        <span>Tenant: <strong className="text-slate-700">{fb.tenantId || 'nova-dynamics'}</strong></span>
                      </div>
                      <div className="font-mono text-[10px] text-emerald-700 flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Firestore Collection: /agent_feedback</span>
                      </div>
                    </div>
                  </div>
                );
              })}

            {allFeedbacks.filter(f => feedbackFilter === 'all' || f.rating === feedbackFilter).length === 0 && (
              <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">No Feedback Entries Captured Yet</h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                    Interact with the autonomous agent in the Agent Interaction tab and click 'Did this help?' on any recommendation to record your rating in Firestore.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('chat')}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Go to Agent Interaction
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Audit Trail Tab */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Governed Decision Execution Audit Log
              </h3>
              <p className="text-xs text-slate-500">
                Immutable ledger log of approved financial actions, sign-offs, and resulting balance sheet impact.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              {executedActions.length} Actions Executed
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {governedActions.map((action, idx) => (
              <div key={action.id ? `${action.id}-${idx}` : `audit-${idx}`} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      action.status === 'executed' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : action.status === 'rejected' 
                        ? 'bg-slate-100 text-slate-700' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {action.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{action.id}</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-500">{action.timestamp}</span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900">{convertText(action.title)}</h4>
                  <p className="text-xs text-slate-600">{convertText(action.description)}</p>
                  
                  {action.auditNote && (
                    <div className="text-[11px] text-blue-800 font-medium bg-blue-50/60 px-2 py-1 rounded-md border border-blue-100 w-fit mt-1">
                      Audit Note: {action.auditNote}
                    </div>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs text-slate-400 block">Cash Effect</span>
                  <span className="text-sm font-bold text-emerald-700 font-mono">
                    {convertText(action.formattedCashImpact)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
