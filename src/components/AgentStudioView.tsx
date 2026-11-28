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
  Tag,
  Mic,
  MicOff
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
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
  initialQuery?: string | null;
  onConsumeInitialQuery?: () => void;
}

export const AgentStudioView: React.FC<AgentStudioViewProps> = ({
  summary,
  governedActions,
  onAuthorizeAction,
  onNavigateTab,
  initialQuery,
  onConsumeInitialQuery
}) => {
  const { convertText } = useCurrency();
  const { currentUser, userProfile } = useAuth();
  const { currentTenant, currentTenantId } = useTenant();
  const buildInitialMessages = (
    tenantSummary: CompanyFinancialSummary,
    actions: GovernedAction[]
  ): AgentChatMessage[] => {
    const topAction = actions.find(a => a.status === 'pending_approval') || actions[0];
    return [
      {
        id: `msg-init-${tenantSummary.companyName}`,
        role: 'agent',
        content: `**FinSight Autonomous Financial Decision Agent Initialized.**\n\nConnected to **${tenantSummary.companyName}** live financial ledger and risk matrix.\n\n### Current System Posture:\n- **Health Score:** ${tenantSummary.healthScore} / 100 (${tenantSummary.riskLevel} Risk)\n- **Operating Cash:** ${tenantSummary.formattedCashBalance} (${tenantSummary.runwayDays} Days Runway)\n- **Overdue Receivables (>60d):** ${tenantSummary.formattedOverdueReceivables} out of ${tenantSummary.formattedTotalReceivables} total AR (DSO: ${tenantSummary.dso}d)\n- **Executive Assessment:** ${tenantSummary.aiCfoSummary}\n\nHow can I assist your financial decisions today? You can ask for root-cause diagnoses, simulate cash shocks, or authorize working capital mitigations.`,
        timestamp: 'Today, 09:00 AM',
        reasoningSteps: [
          `Ingested ${tenantSummary.companyName} ledger state (${tenantSummary.riskLevel} Risk)`,
          `Evaluated liquidity runway (${tenantSummary.runwayDays} days) against MSME safety benchmarks`,
          `Correlated overdue receivables (${tenantSummary.formattedOverdueReceivables}) with 30-day cash projection (${tenantSummary.formatted30DayCash})`
        ],
        proposedAction: topAction
      }
    ];
  };

  const [messages, setMessages] = useState<AgentChatMessage[]>(() =>
    buildInitialMessages(summary, governedActions)
  );

  useEffect(() => {
    setMessages(buildInitialMessages(summary, governedActions));
  }, [currentTenantId, summary.companyName]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [handsFreeAutoSend, setHandsFreeAutoSend] = useState(true);
  const [expandedReasoning, setExpandedReasoning] = useState<Record<string, boolean>>({
    'msg-init-3': true
  });
  const [activeSubTab, setActiveSubTab] = useState<'chat' | 'audit_log' | 'refinement'>('chat');
  const [feedbackMap, setFeedbackMap] = useState<Record<string, AgentFeedback>>(() => getLocalCachedFeedback());
  const [allFeedbacks, setAllFeedbacks] = useState<AgentFeedback[]>(() => Object.values(getLocalCachedFeedback()));
  const [feedbackFilter, setFeedbackFilter] = useState<'all' | 'helpful' | 'unhelpful'>('all');

  const {
    isSupported: isSpeechSupported,
    isListening: isVoiceListening,
    interimTranscript,
    error: speechError,
    toggleListening: toggleVoiceListening,
    stopListening: stopVoiceListening,
    clearError: clearSpeechError
  } = useSpeechRecognition({
    onFinalTranscript: (transcript) => {
      if (handsFreeAutoSend && !isThinking) {
        const combined = inputPrompt.trim() ? `${inputPrompt.trim()} ${transcript}` : transcript;
        handleSendMessage(combined);
        return;
      }
      setInputPrompt((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
    }
  });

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

  // Execute forwarded query (e.g. voice or text query from Executive Overview)
  const consumedQueryRef = useRef<string | null>(null);
  useEffect(() => {
    const clean = initialQuery?.trim();
    if (clean && clean !== consumedQueryRef.current && !isThinking) {
      consumedQueryRef.current = clean;
      onConsumeInitialQuery?.();
      handleSendMessage(clean);
    }
  }, [initialQuery]);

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
          conversationHistory: messages.map(m => ({ role: m.role, content: m.content })),
          tenantContext: {
            tenantId: currentTenantId,
            summary,
            indicators: currentTenant?.healthIndicators || [],
            invoices: currentTenant?.invoices || [],
            governedActions
          }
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
        // Safe deterministic response fallback grounded on active entity
        const qLower = textToSend.toLowerCase();
        const topPending = governedActions.find(a => a.status === 'pending_approval') || governedActions[0];
        let fallbackText = `**Financial Decision Intelligence Analysis (${summary.companyName}):**\n\nBased on your ledger state, ${summary.companyName} holds **${summary.formattedCashBalance}** in cash (${summary.runwayDays}d runway) with a **${summary.healthScore}/100** health score (${summary.riskLevel} Risk). However, **${summary.formattedOverdueReceivables}** in overdue receivables out of **${summary.formattedTotalReceivables}** requires active working capital management.\n\n### Recommended Actions:\n1. ${topPending ? topPending.title : 'Execute TReDS discounting for delayed OEM receivables.'}\n2. Enforce payment follow-up cadence to reduce DSO from ${summary.dso} days toward ≤45 days.`;
        
        let proposedAction: GovernedAction | undefined = undefined;
        if (qLower.includes("why") || qLower.includes("risk") || qLower.includes("cash") || qLower.includes("priorit")) {
          fallbackText = `**Automated Financial Reasoning (${summary.companyName}):**\n\nOverdue receivables of **${summary.formattedOverdueReceivables}** out of total outstanding **${summary.formattedTotalReceivables}** are currently a primary liquidity driver.\n\n- **Cash Cushion:** ${summary.formattedCashBalance} (${summary.runwayDays} Days Runway)\n- **DSO:** ${summary.dso} Days (Benchmarked to ≤45 Days)\n- **Overdue Receivables:** ${summary.formattedOverdueReceivables} (${summary.riskLevel} Risk)`;
          proposedAction = topPending;
        }

        const fallbackAgentMsg: AgentChatMessage = {
          id: `msg-fallback-${Date.now()}`,
          role: 'agent',
          content: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reasoningSteps: [
            `Evaluated ${summary.companyName} deterministic indicators against MSME benchmarks`,
            `Correlated overdue receivables (${summary.formattedOverdueReceivables}) against 30-day projected cash (${summary.formatted30DayCash})`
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
        content: `**Automated Financial Health Assessment (${summary.companyName}):**\n\n${summary.companyName} holds a **${summary.healthScore}/100** financial health score (${summary.riskLevel} Risk) with **${summary.formattedCashBalance}** operating cash (${summary.runwayDays}d runway). Review the **Financial Health** and **Receivables** tabs to view specific Green, Orange, and Red status indicators.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reasoningSteps: [
          `Evaluated ${summary.companyName} liquidity buffer (${summary.runwayDays}d runway)`,
          `Confirmed ${summary.formattedOverdueReceivables} overdue receivables risk profile`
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

            {/* Input Bar with Web Speech Voice-to-Text */}
            <div className="p-3.5 sm:p-4 bg-white border-t border-slate-200 space-y-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isVoiceListening) stopVoiceListening();
                  handleSendMessage();
                }}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2"
              >
                <input
                  id="agent-studio-input"
                  type="text"
                  placeholder={
                    isVoiceListening
                      ? 'Listening — speak your financial query...'
                      : "Ask FinSight AI CFO (e.g. 'Simulate 45-day delay on Vortex Dynamics', 'How to improve DSO?')..."
                  }
                  value={
                    isVoiceListening && interimTranscript
                      ? `${inputPrompt ? `${inputPrompt} ` : ''}${interimTranscript}`
                      : inputPrompt
                  }
                  onChange={(e) => {
                    if (speechError) clearSpeechError();
                    setInputPrompt(e.target.value);
                  }}
                  className={`flex-1 min-w-[200px] text-xs sm:text-sm px-4 py-2.5 border rounded-xl focus:outline-hidden focus:ring-2 focus:bg-white text-slate-900 placeholder:text-slate-400 transition-colors ${
                    isVoiceListening
                      ? 'bg-rose-50/40 border-rose-300 focus:ring-rose-400'
                      : 'bg-slate-50 border-slate-200 focus:ring-blue-500'
                  }`}
                />

                <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                  <button
                    type="button"
                    id="agent-studio-handsfree-toggle"
                    onClick={() => setHandsFreeAutoSend((prev) => !prev)}
                    title={
                      handsFreeAutoSend
                        ? 'Hands-free auto-send is ON: speaking automatically submits your query'
                        : 'Hands-free auto-send is OFF: speaking populates the text box for review'
                    }
                    className={`px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                      handsFreeAutoSend
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {handsFreeAutoSend ? 'Hands-free: On' : 'Hands-free: Off'}
                  </button>

                  <button
                    type="button"
                    id="agent-studio-voice-btn"
                    onClick={toggleVoiceListening}
                    disabled={!isSpeechSupported || isThinking}
                    aria-pressed={isVoiceListening}
                    title={
                      !isSpeechSupported
                        ? 'Voice input is not supported in this browser'
                        : isVoiceListening
                        ? 'Stop voice dictation'
                        : 'Speak financial query (Web Speech API)'
                    }
                    className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${
                      isVoiceListening
                        ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {isVoiceListening ? (
                      <>
                        <MicOff className="w-4 h-4" />
                        <span>Listening...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 text-blue-600" />
                        <span className="hidden sm:inline">Voice</span>
                      </>
                    )}
                  </button>

                  <button
                    type="submit"
                    disabled={(!inputPrompt.trim() && !interimTranscript.trim()) || isThinking}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs whitespace-nowrap"
                  >
                    <span>Send</span>
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {speechError && (
                <p className="text-xs text-rose-600 flex items-center justify-between gap-2 px-1" role="alert">
                  <span>{speechError}</span>
                  <button
                    type="button"
                    onClick={clearSpeechError}
                    className="text-[11px] font-semibold underline hover:text-rose-800 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </p>
              )}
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
