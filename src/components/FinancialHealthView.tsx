import React, { useState } from 'react';
import { 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  Search, 
  Filter, 
  TrendingUp, 
  ArrowRight,
  Info,
  Sparkles,
  SlidersHorizontal,
  ChevronRight,
  Calculator,
  ShieldAlert
} from 'lucide-react';
import { FinancialHealthIndicator, HealthStatus, MetricCategory } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';

interface FinancialHealthViewProps {
  indicators: FinancialHealthIndicator[];
  onSelectIndicator: (indicator: FinancialHealthIndicator) => void;
  onAskAgent: (query: string) => void;
}

export const FinancialHealthView: React.FC<FinancialHealthViewProps> = ({
  indicators,
  onSelectIndicator,
  onAskAgent
}) => {
  const { convertText, formatCompact } = useCurrency();
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<HealthStatus | 'all'>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<MetricCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = {
    total: indicators.length,
    green: indicators.filter(i => i.status === 'green').length,
    orange: indicators.filter(i => i.status === 'orange').length,
    red: indicators.filter(i => i.status === 'red').length
  };

  const filteredIndicators = indicators.filter((item) => {
    if (selectedStatusFilter !== 'all' && item.status !== selectedStatusFilter) {
      return false;
    }
    if (selectedCategoryFilter !== 'all' && item.category !== selectedCategoryFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.statusSummary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (status: HealthStatus) => {
    switch (status) {
      case 'green':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-300"></span>
            Green: It is good
          </span>
        );
      case 'orange':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500 ring-2 ring-amber-300"></span>
            Orange: Needs attention
          </span>
        );
      case 'red':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <span className="w-2 h-2 rounded-full bg-rose-500 ring-2 ring-rose-300 animate-pulse"></span>
            Red: Critical needs immediate attention
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Three-Tier Health Indicator Legend */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Financial Health Indicators & Diagnosis
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
              Continuous monitoring and real-time classification of MSME liquidity, receivables velocity, debt safety, and operating margins against manufacturing benchmarks.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onAskAgent("Explain the root causes behind our Red and Orange financial health indicators.")}
              className="text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>AI Health Diagnostic</span>
            </button>
          </div>
        </div>

        {/* Explicit 3-Tier Legend Banner Required by Prompt */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          
          {/* Green Legend */}
          <div 
            onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'green' ? 'all' : 'green')}
            className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
              selectedStatusFilter === 'green' 
                ? 'bg-emerald-100/70 border-emerald-500 ring-2 ring-emerald-200 shadow-xs' 
                : 'bg-emerald-50/70 border-emerald-200/80 hover:bg-emerald-100/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100"></span>
                <span className="text-xs font-extrabold text-emerald-900 uppercase tracking-wide">
                  Green: It is good
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-full font-mono">
                {counts.green} Active
              </span>
            </div>
            <p className="text-[11px] text-emerald-800 mt-1.5 leading-snug">
              Metric is within target benchmark. Strong resilience and healthy operational buffer.
            </p>
          </div>

          {/* Orange Legend */}
          <div 
            onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'orange' ? 'all' : 'orange')}
            className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
              selectedStatusFilter === 'orange' 
                ? 'bg-amber-100/70 border-amber-500 ring-2 ring-amber-200 shadow-xs' 
                : 'bg-amber-50/70 border-amber-200/80 hover:bg-amber-100/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500 ring-4 ring-amber-100"></span>
                <span className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">
                  Orange: Needs attention
                </span>
              </div>
              <span className="text-xs font-bold text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded-full font-mono">
                {counts.orange} Active
              </span>
            </div>
            <p className="text-[11px] text-amber-800 mt-1.5 leading-snug">
              Emerging risk or operational drift detected. Proactive adjustment advised before maturity.
            </p>
          </div>

          {/* Red Legend */}
          <div 
            onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'red' ? 'all' : 'red')}
            className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
              selectedStatusFilter === 'red' 
                ? 'bg-rose-100/70 border-rose-500 ring-2 ring-rose-200 shadow-xs' 
                : 'bg-rose-50/70 border-rose-200/80 hover:bg-rose-100/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 ring-4 ring-rose-100 animate-pulse"></span>
                <span className="text-xs font-extrabold text-rose-900 uppercase tracking-wide">
                  Red: Critical needs immediate attention
                </span>
              </div>
              <span className="text-xs font-bold text-rose-800 bg-rose-200/70 px-2 py-0.5 rounded-full font-mono">
                {counts.red} Critical
              </span>
            </div>
            <p className="text-[11px] text-rose-800 mt-1.5 leading-snug">
              Exceeds risk tolerance. Immediate liquidity or customer default exposure requiring intervention.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Controls & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        
        {/* Status Pills Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSelectedStatusFilter('all')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              selectedStatusFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({counts.total})
          </button>
          
          <button
            onClick={() => setSelectedStatusFilter('green')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              selectedStatusFilter === 'green'
                ? 'bg-emerald-700 text-white'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Good ({counts.green})
          </button>

          <button
            onClick={() => setSelectedStatusFilter('orange')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              selectedStatusFilter === 'orange'
                ? 'bg-amber-700 text-white'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200/60'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Needs Attention ({counts.orange})
          </button>

          <button
            onClick={() => setSelectedStatusFilter('red')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              selectedStatusFilter === 'red'
                ? 'bg-rose-700 text-white'
                : 'bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200/60'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            Critical ({counts.red})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search indicators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
          />
        </div>
      </div>

      {/* 3. Indicators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIndicators.map((indicator) => {
          const isGreen = indicator.status === 'green';
          const isOrange = indicator.status === 'orange';
          const isRed = indicator.status === 'red';

          return (
            <div
              key={indicator.id}
              onClick={() => onSelectIndicator(indicator)}
              className={`bg-white rounded-xl border p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 group ${
                isRed 
                  ? 'border-rose-200 hover:border-rose-400 bg-rose-50/10' 
                  : isOrange 
                  ? 'border-amber-200 hover:border-amber-400 bg-amber-50/10' 
                  : 'border-slate-200 hover:border-emerald-300'
              }`}
            >
              {/* Header inside Card */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    {indicator.code} • {indicator.category.replace('_', ' ')}
                  </span>
                  {getStatusBadge(indicator.status)}
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {indicator.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2">
                  {indicator.description}
                </p>
              </div>

              {/* Value & Benchmark Display */}
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 space-y-2">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
                      Current Value
                    </span>
                    <span className={`text-2xl font-extrabold font-mono ${
                      isRed ? 'text-rose-700' : isOrange ? 'text-amber-700' : 'text-emerald-700'
                    }`}>
                      {convertText(indicator.formattedValue)}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
                      Benchmark
                    </span>
                    <span className="text-xs font-bold text-slate-600 font-mono">
                      {convertText(indicator.formattedBenchmark)}
                    </span>
                  </div>
                </div>

                {/* Status summary sentence */}
                <div className="text-xs font-medium text-slate-700 pt-1 border-t border-slate-200/60">
                  {convertText(indicator.statusSummary)}
                </div>
              </div>

              {/* 6-Month Trend Miniature Bars */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                  <span>6-Month Trend</span>
                  <span>
                    {indicator.trend[indicator.trend.length - 1]?.period} Value:{' '}
                    {indicator.unit === 'INR' 
                      ? formatCompact(indicator.trend[indicator.trend.length - 1]?.value) 
                      : indicator.trend[indicator.trend.length - 1]?.value}
                  </span>
                </div>
                
                <div className="flex items-end gap-1.5 h-7 pt-1">
                  {indicator.trend.map((pt, idx) => {
                    const maxVal = Math.max(...indicator.trend.map(t => t.value));
                    const heightPercent = Math.max(20, Math.min(100, (pt.value / maxVal) * 100));
                    const formattedPtVal = indicator.unit === 'INR' ? formatCompact(pt.value) : pt.value;
                    
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 group/bar">
                        <div 
                          className={`w-full rounded-xs transition-all ${
                            pt.status === 'red' ? 'bg-rose-400' : pt.status === 'orange' ? 'bg-amber-400' : 'bg-emerald-400'
                          }`}
                          style={{ height: `${heightPercent}%` }}
                          title={`${pt.period}: ${formattedPtVal}`}
                        ></div>
                        <span className="text-[9px] text-slate-400">{pt.period}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Card Footer: Prescription & Action */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium flex items-center gap-1 text-[11px]">
                  <Calculator className="w-3 h-3 text-slate-400" />
                  <span>Impact: {indicator.impactScore}/100</span>
                </span>
                
                <span className="text-blue-600 font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                  <span>View Diagnosis</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredIndicators.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
          <Activity className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">No Indicators Match Filter</h3>
          <p className="text-xs text-slate-500">
            Try adjusting your search terms or status filter.
          </p>
          <button
            onClick={() => { setSelectedStatusFilter('all'); setSearchQuery(''); }}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
