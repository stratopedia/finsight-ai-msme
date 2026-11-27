import React from 'react';
import { 
  X, 
  Activity, 
  Calculator, 
  Sparkles, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  AlertTriangle,
  FileText,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { FinancialHealthIndicator, HealthStatus } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';

interface IndicatorDetailModalProps {
  indicator: FinancialHealthIndicator | null;
  onClose: () => void;
  onAskAgent: (query: string) => void;
}

export const IndicatorDetailModal: React.FC<IndicatorDetailModalProps> = ({
  indicator,
  onClose,
  onAskAgent
}) => {
  const { convertText } = useCurrency();
  if (!indicator) return null;

  const isGreen = indicator.status === 'green';
  const isOrange = indicator.status === 'orange';
  const isRed = indicator.status === 'red';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase">
                {indicator.code} • {indicator.category.toUpperCase()}
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                isRed ? 'bg-rose-100 text-rose-800' : isOrange ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {isRed ? '🔴 Critical' : isOrange ? '🟠 Needs Attention' : '🟢 Good'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              {indicator.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6">
          
          {/* Main Values Banner */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div>
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">
                Current Measured Value
              </span>
              <span className={`text-3xl font-extrabold font-mono ${
                isRed ? 'text-rose-700' : isOrange ? 'text-amber-700' : 'text-emerald-700'
              }`}>
                {convertText(indicator.formattedValue)}
              </span>
              <span className="text-xs text-slate-500 block mt-1">
                Last verified: {indicator.lastCalculated}
              </span>
            </div>

            <div>
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">
                Target Benchmark
              </span>
              <span className="text-3xl font-extrabold text-slate-700 font-mono">
                {convertText(indicator.formattedBenchmark)}
              </span>
              <span className="text-xs text-slate-500 block mt-1">
                MSME Industry Standard
              </span>
            </div>
          </div>

          {/* Diagnosis & Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Diagnostic Assessment
            </h3>
            <p className="text-sm font-medium text-slate-800 leading-relaxed bg-blue-50/40 p-3.5 rounded-lg border border-blue-100/60">
              {convertText(indicator.statusSummary)}
            </p>
          </div>

          {/* Root Cause Analysis */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>Root Cause Analysis</span>
            </h3>
            <div className="p-3.5 bg-slate-50 rounded-lg text-xs text-slate-700 leading-relaxed border border-slate-100">
              {convertText(indicator.rootCause)}
            </div>
          </div>

          {/* Mathematical Formula */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5 text-slate-500" />
              <span>Deterministic Computation Formula</span>
            </h3>
            <div className="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-lg overflow-x-auto">
              {indicator.formula}
            </div>
          </div>

          {/* Threshold Guidelines Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Classification Thresholds
            </h3>
            <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-100 text-xs">
              <div className="p-2.5 bg-emerald-50/40 flex items-start gap-2 text-emerald-900">
                <span className="font-bold shrink-0">🟢 Green (Good):</span>
                <span>{convertText(indicator.guidelines.green)}</span>
              </div>
              <div className="p-2.5 bg-amber-50/40 flex items-start gap-2 text-amber-900">
                <span className="font-bold shrink-0">🟠 Orange (Attention):</span>
                <span>{convertText(indicator.guidelines.orange)}</span>
              </div>
              <div className="p-2.5 bg-rose-50/40 flex items-start gap-2 text-rose-900">
                <span className="font-bold shrink-0">🔴 Red (Critical):</span>
                <span>{convertText(indicator.guidelines.red)}</span>
              </div>
            </div>
          </div>

          {/* Actionable AI Prescription */}
          <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>AI CFO Recommended Action</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {convertText(indicator.suggestedAction)}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  onClose();
                  onAskAgent(`What is the fastest way to resolve ${indicator.title} (${indicator.code})?`);
                }}
                className="text-xs font-bold text-slate-900 bg-amber-400 hover:bg-amber-300 px-3.5 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>Instruct AI Agent to Mitigate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
