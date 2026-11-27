import React from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  ShieldCheck, 
  Zap, 
  Sparkles, 
  ArrowRight,
  TrendingDown,
  Layers,
  ChevronRight
} from 'lucide-react';
import { RiskSignal } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';

interface RiskSignalsViewProps {
  riskSignals: RiskSignal[];
  onAskAgent: (query: string) => void;
  onMitigateRisk: (risk: RiskSignal) => void;
}

export const RiskSignalsView: React.FC<RiskSignalsViewProps> = ({
  riskSignals,
  onAskAgent,
  onMitigateRisk
}) => {
  const { formatCompact, convertText } = useCurrency();
  const criticalSignals = riskSignals.filter(r => r.status === 'red');
  const warningSignals = riskSignals.filter(r => r.status === 'orange');
  const safeSignals = riskSignals.filter(r => r.status === 'green');

  const totalExposure = riskSignals.reduce((s, r) => s + r.exposureAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* 1. Exposure Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Total Identified Financial Exposure
          </span>
          <span className="text-3xl font-extrabold text-slate-900 font-mono mt-1 block">
            {formatCompact(totalExposure)}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            Across Receivables, Customer & Supplier Risk Vectors
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-rose-200 bg-rose-50/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
              Critical (Red) Risk Signals
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
          </div>
          <span className="text-3xl font-extrabold text-rose-700 font-mono mt-1 block">
            {criticalSignals.length} Active
          </span>
          <span className="text-xs text-rose-700 font-medium mt-1 block">
            Immediate mitigation required
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-amber-200 bg-amber-50/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
              Attention (Orange) Signals
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          </div>
          <span className="text-3xl font-extrabold text-amber-700 font-mono mt-1 block">
            {warningSignals.length} Active
          </span>
          <span className="text-xs text-amber-700 font-medium mt-1 block">
            Supply chain & WIP holding drift
          </span>
        </div>
      </div>

      {/* 2. Risk Signals Matrix Cards */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Active Risk Drivers & Exposure Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Deterministic risk assessment evaluated against simulated financial records and counterparties.
            </p>
          </div>

          <button
            onClick={() => onAskAgent("What are the top 3 financial risks we must neutralize this quarter?")}
            className="text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Mitigation Playbook</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {riskSignals.map((signal) => {
            const isRed = signal.status === 'red';
            const isOrange = signal.status === 'orange';

            return (
              <div
                key={signal.id}
                className={`p-5 rounded-xl border shadow-xs transition-all space-y-4 bg-white ${
                  isRed 
                    ? 'border-rose-200 bg-rose-50/5 hover:border-rose-400' 
                    : isOrange 
                    ? 'border-amber-200 bg-amber-50/5 hover:border-amber-400' 
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                      {signal.category}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">
                      {convertText(signal.title)}
                    </h4>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                    isRed 
                      ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                      : isOrange 
                      ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}>
                    {isRed ? '🔴 Critical' : isOrange ? '🟠 Attention' : '🟢 Safe'}
                  </span>
                </div>

                {/* Exposure Value Banner */}
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Financial Exposure</span>
                    <span className="font-bold text-slate-900 font-mono text-sm">{formatCompact(signal.exposureAmount)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Severity Score</span>
                    <span className={`font-bold font-mono text-sm ${isRed ? 'text-rose-700' : isOrange ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {signal.severityScore} / 100
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-700">Trigger Condition:</span>
                    <p className="text-slate-600 mt-0.5">{convertText(signal.triggerCondition)}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-700">Financial Impact:</span>
                    <p className="text-slate-600 mt-0.5">{convertText(signal.financialImpact)}</p>
                  </div>
                </div>

                {/* Mitigation */}
                <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-100 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                    <Zap className="w-3.5 h-3.5 text-blue-600" />
                    <span>Mitigation Strategy</span>
                  </div>
                  <p className="text-xs text-blue-950 leading-relaxed">
                    {convertText(signal.mitigationStrategy)}
                  </p>
                </div>

                {signal.automatedWorkflowAvailable && (
                  <button
                    onClick={() => onMitigateRisk(signal)}
                    className="w-full text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 py-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                  >
                    <span>Execute Governed Workflow</span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
