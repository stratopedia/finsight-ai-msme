import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  TrendingDown, 
  TrendingUp, 
  AlertTriangle, 
  RotateCcw, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Lock,
  Eye
} from 'lucide-react';
import { WhatIfScenarioInput, WhatIfScenarioResult } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../lib/rbac';

interface WhatIfSimulatorViewProps {
  onAskAgent: (query: string) => void;
  onApplyPrescription: (recommendation: string) => void;
}

export const WhatIfSimulatorView: React.FC<WhatIfSimulatorViewProps> = ({
  onAskAgent,
  onApplyPrescription
}) => {
  const { formatCompact, convertText } = useCurrency();
  const { currentRole, can } = useAuth();
  const roleConfig = ROLES[currentRole];
  const canSimulate = can('run_simulations');
  const canStage = can('stage_actions');

  const [params, setParams] = useState<WhatIfScenarioInput>({
    customerDelayDays: 30,
    delayAmountLakhs: 14.5,
    supplierPriceHikePercent: 8,
    revenueShockPercent: 0,
    emergencyCapexLakhs: 0,
    earlySettlementDiscountPercent: 1.25
  });

  const [result, setResult] = useState<WhatIfScenarioResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Run simulation locally / via API
  const runSimulation = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch('/api/scenario/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
      }
    } catch (e) {
      console.warn("Simulation fallback calculation:", e);
    } finally {
      setIsSimulating(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [params]);

  const handleReset = () => {
    setParams({
      customerDelayDays: 0,
      delayAmountLakhs: 0,
      supplierPriceHikePercent: 0,
      revenueShockPercent: 0,
      emergencyCapexLakhs: 0,
      earlySettlementDiscountPercent: 1.25
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div 
        id="simulator-view-header"
        className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-600" />
              <h2 id="simulator-heading" className="text-xl font-bold text-slate-900 tracking-tight">
                What-If Stress Scenario Simulator
              </h2>
              <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full uppercase tracking-wider hidden sm:inline-flex">
                Scenario Engine
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Simulate counterfactual shocks, client delays, supplier price hikes, and capex decisions before committing capital.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              disabled={!canSimulate}
              className={`text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                canSimulate 
                  ? 'text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer' 
                  : 'text-slate-400 bg-slate-50 cursor-not-allowed opacity-60'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Baseline</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 5 Cols: Interactive Sliders & Parameters */}
        <div className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Stress-Test Parameters
            </h3>
            <span className="text-[11px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded-full">
              Real-time Recalculation
            </span>
          </div>

          {/* Observer Mode Notice */}
          {!canSimulate && (
            <div className="p-3 rounded-lg bg-slate-100 text-xs text-slate-700 border border-slate-200 flex items-center gap-2">
              <Eye className="w-4 h-4 text-slate-500 shrink-0" />
              <span>
                <strong>Auditor / Observer Mode:</strong> Shock parameters are locked in audit mode. Switch to Financial Analyst or CFO to modify stress variables.
              </span>
            </div>
          )}

          {/* Slider 1: Customer Payment Delay Amount */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-semibold text-slate-700">Delayed Customer Receivables</label>
              <span className="font-mono font-bold text-blue-700">{formatCompact(params.delayAmountLakhs * 100000)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="40"
              step="0.5"
              value={params.delayAmountLakhs}
              disabled={!canSimulate}
              onChange={(e) => setParams({ ...params, delayAmountLakhs: Number(e.target.value) })}
              className={`w-full accent-blue-600 ${canSimulate ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>{formatCompact(0)} (None)</span>
              <span>{formatCompact(2000000)} (Severe)</span>
              <span>{formatCompact(4000000)} (Max AR)</span>
            </div>
          </div>

          {/* Slider 2: Delay Duration Days */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-semibold text-slate-700">Payment Delay Window</label>
              <span className="font-mono font-bold text-blue-700">{params.customerDelayDays} Days</span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              step="5"
              value={params.customerDelayDays}
              disabled={!canSimulate}
              onChange={(e) => setParams({ ...params, customerDelayDays: Number(e.target.value) })}
              className={`w-full accent-blue-600 ${canSimulate ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0 Days</span>
              <span>45 Days</span>
              <span>90 Days</span>
            </div>
          </div>

          {/* Slider 3: Supplier Price Hike */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-semibold text-slate-700">Raw Material / Supplier Price Surge</label>
              <span className="font-mono font-bold text-amber-700">+{params.supplierPriceHikePercent}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              step="1"
              value={params.supplierPriceHikePercent}
              disabled={!canSimulate}
              onChange={(e) => setParams({ ...params, supplierPriceHikePercent: Number(e.target.value) })}
              className={`w-full accent-amber-600 ${canSimulate ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0% (Stable)</span>
              <span>+15% (Inflation)</span>
              <span>+30% (Spike)</span>
            </div>
          </div>

          {/* Slider 4: Revenue Shock */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-semibold text-slate-700">Top-Line Order Demand Contraction</label>
              <span className="font-mono font-bold text-rose-700">-{params.revenueShockPercent}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="40"
              step="5"
              value={params.revenueShockPercent}
              disabled={!canSimulate}
              onChange={(e) => setParams({ ...params, revenueShockPercent: Number(e.target.value) })}
              className={`w-full accent-rose-600 ${canSimulate ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0% (Steady)</span>
              <span>-20% (Downturn)</span>
              <span>-40% (Crisis)</span>
            </div>
          </div>

          {/* Slider 5: Emergency Capex Purchase */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-semibold text-slate-700">Unbudgeted Equipment / Capex Outflow</label>
              <span className="font-mono font-bold text-purple-700">{formatCompact(params.emergencyCapexLakhs * 100000)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="25"
              step="1"
              value={params.emergencyCapexLakhs}
              disabled={!canSimulate}
              onChange={(e) => setParams({ ...params, emergencyCapexLakhs: Number(e.target.value) })}
              className={`w-full accent-purple-600 ${canSimulate ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>{formatCompact(0)}</span>
              <span>{formatCompact(1200000)} (CNC)</span>
              <span>{formatCompact(2500000)} (Machining)</span>
            </div>
          </div>
        </div>

        {/* Right 7 Cols: Simulation Outcomes & Prescriptions */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Outcome Scorecard */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Simulation Projection Outcome
              </h3>
              {result && (
                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                  result.resultingRiskTier === 'CRITICAL' 
                    ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                    : result.resultingRiskTier === 'HIGH' 
                    ? 'bg-orange-100 text-orange-800 border border-orange-200' 
                    : result.resultingRiskTier === 'MEDIUM' 
                    ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  Risk Tier: {result.resultingRiskTier}
                </span>
              )}
            </div>

            {/* Comparison Grid */}
            {result && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">
                    Health Score
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-slate-900 font-mono">
                      {result.simulatedHealthScore}
                    </span>
                    <span className="text-xs text-slate-400 font-bold">/ 100</span>
                  </div>
                  <span className={`text-[11px] font-semibold mt-1 block ${
                    result.simulatedHealthScore < result.baselineHealthScore ? 'text-rose-600' : 'text-emerald-600'
                  }`}>
                    {result.simulatedHealthScore - result.baselineHealthScore} pts shift
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">
                    30-Day Ending Cash
                  </span>
                  <span className="text-2xl font-extrabold text-slate-900 font-mono mt-1 block">
                    {formatCompact(result.simulatedEndingCash)}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium mt-1 block">
                    Base: {formatCompact(result.baselineEndingCash)}
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100 col-span-2 sm:col-span-1">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">
                    Remaining Runway
                  </span>
                  <span className="text-2xl font-extrabold text-slate-900 font-mono mt-1 block">
                    {result.runwayImpactDays} Days
                  </span>
                  <span className={`text-[11px] font-semibold mt-1 block ${
                    result.runwayImpactDays < 45 ? 'text-rose-600' : 'text-emerald-600'
                  }`}>
                    {result.runwayImpactDays < 45 ? '⚠️ Below 45d buffer' : '✅ Healthy cushion'}
                  </span>
                </div>
              </div>
            )}

            {/* Critical Alert Banner if Red */}
            {result?.criticalAlertMessage && (
              <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="font-semibold leading-relaxed">
                  {convertText(result.criticalAlertMessage)}
                </div>
              </div>
            )}
          </div>

          {/* AI Prescriptions for this Scenario */}
          {result && result.keyRecommendations.length > 0 && (
            <div className="bg-slate-900 text-white p-5 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>AI Agent Counter-Measures & Prescriptions</span>
              </div>

              <div className="space-y-2">
                {result.keyRecommendations.map((rec, idx) => (
                  <div key={idx} className="p-3 bg-slate-800/80 rounded-lg border border-slate-700/60 flex items-start justify-between gap-3 text-xs">
                    <span className="text-slate-200 leading-relaxed font-medium">
                      {convertText(rec)}
                    </span>
                    <button
                      onClick={() => onApplyPrescription(rec)}
                      disabled={!canStage}
                      title={canStage ? "Stage action into Governed Decision Queue" : "Observer mode is read-only"}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-md transition-colors shrink-0 flex items-center gap-1 ${
                        !canStage
                          ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-60'
                          : currentRole === 'cfo' || currentRole === 'admin'
                          ? 'text-slate-900 bg-amber-400 hover:bg-amber-300 cursor-pointer'
                          : 'text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer'
                      }`}
                    >
                      {!canStage && <Lock className="w-3 h-3" />}
                      <span>
                        {!canStage 
                          ? 'Read-Only' 
                          : currentRole === 'analyst' 
                          ? 'Propose Action' 
                          : 'Stage Action'}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
