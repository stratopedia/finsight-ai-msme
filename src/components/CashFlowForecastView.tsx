import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  TrendingUp, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles, 
  AlertCircle, 
  Layers, 
  CheckCircle2,
  Filter,
  Search,
  ChevronRight,
  ShieldCheck,
  Activity,
  BarChart3,
  SlidersHorizontal
} from 'lucide-react';
import { CashForecastPoint } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';

interface CashFlowForecastViewProps {
  forecastPoints: CashForecastPoint[];
  onAskAgent: (query: string) => void;
}

type ChartViewMode = 'curve' | 'milestones' | 'daily_bars';
type TransactionFilter = 'all' | 'milestones' | 'inflow' | 'outflow';

export const CashFlowForecastView: React.FC<CashFlowForecastViewProps> = ({
  forecastPoints,
  onAskAgent
}) => {
  const { formatCompact, formatSignedCompact, convertText } = useCurrency();
  const [selectedPoint, setSelectedPoint] = useState<CashForecastPoint | null>(
    forecastPoints[forecastPoints.length - 1] || null
  );
  useEffect(() => {
    setSelectedPoint(forecastPoints[forecastPoints.length - 1] || null);
    setHoveredPoint(null);
  }, [forecastPoints]);
  const [hoveredPoint, setHoveredPoint] = useState<CashForecastPoint | null>(null);
  const [chartMode, setChartViewMode] = useState<ChartViewMode>('curve');
  const [txFilter, setTxFilter] = useState<TransactionFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const svgRef = useRef<SVGSVGElement | null>(null);

  const startCash = forecastPoints[0]?.projectedCash || 4250000;
  const endCash = forecastPoints[forecastPoints.length - 1]?.projectedCash || 7010000;
  const netGrowth = startCash > 0 ? ((endCash - startCash) / startCash) * 100 : 0;
  const safetyFloor = 2500000;

  // Milestone points: days with events or endpoints or every 5th day
  const milestonePoints = useMemo(() => {
    return forecastPoints.filter((pt, idx) => 
      pt.eventTitle || 
      idx === 0 || 
      idx === forecastPoints.length - 1 || 
      pt.day % 5 === 0
    );
  }, [forecastPoints]);

  // Scaled SVG dimensions for the continuous Area Chart
  const svgWidth = 920;
  const svgHeight = 220;
  const padX = 48;
  const padY = 28;

  const minVal = Math.min(...forecastPoints.map(p => p.projectedCash), safetyFloor * 0.85);
  const maxVal = Math.max(...forecastPoints.map(p => p.projectedCash), safetyFloor * 1.25);
  const valRange = (maxVal - minVal) || 1;

  // Compute SVG coordinates for each point
  const chartCoordinates = useMemo(() => {
    if (forecastPoints.length === 0) return [];
    return forecastPoints.map((pt, i) => {
      const x = padX + (i / Math.max(1, forecastPoints.length - 1)) * (svgWidth - 2 * padX);
      const y = svgHeight - padY - ((pt.projectedCash - minVal) / valRange) * (svgHeight - 2 * padY);
      return { x, y, pt };
    });
  }, [forecastPoints, minVal, valRange]);

  // Safety floor Y-coordinate
  const floorY = svgHeight - padY - ((safetyFloor - minVal) / valRange) * (svgHeight - 2 * padY);

  // Generate SVG Path
  const { linePath, areaPath } = useMemo(() => {
    if (chartCoordinates.length === 0) return { linePath: '', areaPath: '' };
    const first = chartCoordinates[0];
    let dLine = `M ${first.x},${first.y}`;

    for (let i = 1; i < chartCoordinates.length; i++) {
      const prev = chartCoordinates[i - 1];
      const curr = chartCoordinates[i];
      const midX = (prev.x + curr.x) / 2;
      dLine += ` C ${midX},${prev.y} ${midX},${curr.y} ${curr.x},${curr.y}`;
    }

    const last = chartCoordinates[chartCoordinates.length - 1];
    const bottomY = svgHeight - padY;
    const dArea = `${dLine} L ${last.x},${bottomY} L ${first.x},${bottomY} Z`;

    return { linePath: dLine, areaPath: dArea };
  }, [chartCoordinates]);

  // Handle interactive hover over SVG
  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current || chartCoordinates.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const scaleX = svgWidth / rect.width;
    const mouseSvgX = clientX * scaleX;

    // Find closest coordinate
    let closest = chartCoordinates[0];
    let minDist = Math.abs(closest.x - mouseSvgX);

    for (let i = 1; i < chartCoordinates.length; i++) {
      const dist = Math.abs(chartCoordinates[i].x - mouseSvgX);
      if (dist < minDist) {
        minDist = dist;
        closest = chartCoordinates[i];
      }
    }

    setHoveredPoint(closest.pt);
  };

  const handleSvgMouseLeave = () => {
    setHoveredPoint(null);
  };

  // Filtered transactions for the ledger table
  const filteredTransactions = useMemo(() => {
    return forecastPoints.filter(pt => {
      // Filter by type
      if (txFilter === 'milestones' && !pt.eventTitle) return false;
      if (txFilter === 'inflow' && pt.netFlow < 0) return false;
      if (txFilter === 'outflow' && pt.netFlow >= 0) return false;

      // Filter by search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesEvent = pt.eventTitle?.toLowerCase().includes(q);
        const matchesDate = pt.dateStr.toLowerCase().includes(q);
        const matchesLabel = pt.label.toLowerCase().includes(q);
        if (!matchesEvent && !matchesDate && !matchesLabel) return false;
      }

      return true;
    });
  }, [forecastPoints, txFilter, searchQuery]);

  const activePoint = hoveredPoint || selectedPoint || forecastPoints[forecastPoints.length - 1];

  return (
    <div className="space-y-6">
      
      {/* 1. Header Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Current Operating Cash (Day 1)
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {formatCompact(startCash)}
            </span>
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              Baseline
            </span>
          </div>
          <span className="text-xs text-emerald-700 font-medium mt-1.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Operating Reserves Available</span>
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            30-Day Projected Cash Surplus
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700 font-mono tracking-tight">
              {formatCompact(endCash)}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
              endCash >= startCash ? 'text-emerald-800 bg-emerald-100' : 'text-rose-800 bg-rose-100'
            }`}>
              {endCash >= startCash ? `+${netGrowth.toFixed(1)}%` : `${netGrowth.toFixed(1)}%`}
            </span>
          </div>
          <span className="text-xs text-emerald-700 font-medium mt-1.5 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
            <span>Net 30-Day Liquidity Trajectory</span>
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Liquidity Risk Floor Covenant
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-800 font-mono tracking-tight">
              {formatCompact(safetyFloor)}
            </span>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
              Bank Limit
            </span>
          </div>
          <span className="text-xs text-slate-500 mt-1.5 block truncate">
            Threshold for overdraft & payroll buffer
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Net Cash Generated (30 Days)
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${
              endCash - startCash >= 0 ? 'text-blue-700' : 'text-rose-700'
            }`}>
              {formatSignedCompact(endCash - startCash)}
            </span>
            <span className="text-[10px] font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-md">
              Net Flow
            </span>
          </div>
          <span className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-blue-600" />
            <span>Sum of scheduled settlements</span>
          </span>
        </div>
      </div>

      {/* 2. Visual Cash Timeline & Trajectory Chart */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-5 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">
                30-Day Deterministic Cash Flow Trajectory
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Correlated against dispatch schedules, expected receivables settlements, and payroll outflows.
            </p>
          </div>

          {/* Controls: View Switcher + AI Advisory */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setChartViewMode('curve')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                  chartMode === 'curve'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                <span>Area Curve</span>
              </button>
              <button
                onClick={() => setChartViewMode('milestones')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                  chartMode === 'milestones'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-blue-600" />
                <span>Milestone Bars</span>
              </button>
              <button
                onClick={() => setChartViewMode('daily_bars')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                  chartMode === 'daily_bars'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
                <span>All 30 Days</span>
              </button>
            </div>

            <button
              onClick={() => onAskAgent("Analyze our 30-day cash flow forecast: what are the major liquidity peaks, troughs, and recommended mitigation actions?")}
              className="text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Cash Advisory</span>
            </button>
          </div>
        </div>

        {/* View 1: SVG Area Trajectory Curve (Interactive Hover Scrubber) */}
        {chartMode === 'curve' && (
          <div className="space-y-3">
            <div className="relative w-full bg-slate-50/70 rounded-xl border border-slate-200/80 p-3 select-none overflow-hidden">
              
              {/* Floating Hover/Active Badge (Bounded within container) */}
              {activePoint && (
                <div className="flex items-center justify-between bg-white/90 backdrop-blur-xs px-3.5 py-1.5 rounded-lg border border-slate-200 shadow-xs mb-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span className="text-xs font-bold text-slate-900">
                      {activePoint.dateStr} ({activePoint.label})
                    </span>
                    {activePoint.eventTitle && (
                      <span className="text-[11px] text-blue-700 font-medium bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 truncate max-w-[280px]">
                        {convertText(activePoint.eventTitle)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-mono">
                      Net: <strong className={activePoint.netFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                        {formatSignedCompact(activePoint.netFlow)}
                      </strong>
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Surplus: {formatCompact(activePoint.projectedCash)}
                    </span>
                  </div>
                </div>
              )}

              {/* Responsive SVG Chart */}
              <div className="w-full h-56 sm:h-64">
                <svg
                  ref={svgRef}
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  preserveAspectRatio="none"
                  className="w-full h-full cursor-crosshair overflow-visible"
                  onMouseMove={handleSvgMouseMove}
                  onMouseLeave={handleSvgMouseLeave}
                  onClick={() => {
                    if (hoveredPoint) setSelectedPoint(hoveredPoint);
                  }}
                >
                  <defs>
                    {/* Emerald Area Gradient */}
                    <linearGradient id="cashAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
                      <stop offset="70%" stopColor="#10b981" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>

                    {/* Subtle Grid Pattern */}
                    <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="0.75" />
                    </pattern>
                  </defs>

                  {/* Background grid */}
                  <rect x={padX} y={padY} width={svgWidth - 2 * padX} height={svgHeight - 2 * padY} fill="url(#gridPattern)" />

                  {/* Horizontal Guideline: Top / Max */}
                  <line 
                    x1={padX} 
                    y1={padY} 
                    x2={svgWidth - padX} 
                    y2={padY} 
                    stroke="#cbd5e1" 
                    strokeDasharray="3 3" 
                    strokeWidth="1" 
                  />
                  <text 
                    x={padX - 8} 
                    y={padY + 4} 
                    fill="#64748b" 
                    fontSize="10" 
                    fontFamily="monospace" 
                    textAnchor="end"
                  >
                    {formatCompact(maxVal)}
                  </text>

                  {/* Horizontal Guideline: Safety Floor Covenant */}
                  <line 
                    x1={padX} 
                    y1={floorY} 
                    x2={svgWidth - padX} 
                    y2={floorY} 
                    stroke="#f43f5e" 
                    strokeDasharray="4 4" 
                    strokeWidth="1.5" 
                  />
                  <text 
                    x={svgWidth - padX} 
                    y={floorY - 6} 
                    fill="#e11d48" 
                    fontSize="10" 
                    fontWeight="bold" 
                    textAnchor="end"
                  >
                    Safety Floor Covenant: {formatCompact(safetyFloor)}
                  </text>

                  {/* Area Fill */}
                  <path d={areaPath} fill="url(#cashAreaGrad)" />

                  {/* Trajectory Curve Line */}
                  <path 
                    d={linePath} 
                    fill="none" 
                    stroke="#059669" 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />

                  {/* Interactive Cursor Guide */}
                  {activePoint && (() => {
                    const activeCoord = chartCoordinates.find(c => c.pt.day === activePoint.day);
                    if (!activeCoord) return null;
                    return (
                      <g>
                        {/* Vertical line indicator */}
                        <line 
                          x1={activeCoord.x} 
                          y1={padY} 
                          x2={activeCoord.x} 
                          y2={svgHeight - padY} 
                          stroke="#3b82f6" 
                          strokeWidth="1.5" 
                          strokeDasharray="2 2" 
                        />
                        {/* Projected Cash Surplus Node */}
                        <circle 
                          cx={activeCoord.x} 
                          cy={activeCoord.y} 
                          r="6" 
                          fill="#2563eb" 
                          stroke="#ffffff" 
                          strokeWidth="2.5" 
                          className="drop-shadow-sm" 
                        />
                        {/* Node Pulse */}
                        <circle 
                          cx={activeCoord.x} 
                          cy={activeCoord.y} 
                          r="10" 
                          fill="#3b82f6" 
                          fillOpacity="0.25" 
                        />
                      </g>
                    );
                  })()}

                  {/* Milestone Event Nodes */}
                  {chartCoordinates.map((coord, idx) => {
                    if (!coord.pt.eventTitle && coord.pt.day !== 1 && coord.pt.day !== 30) return null;
                    const isSelected = activePoint?.day === coord.pt.day;
                    return (
                      <g key={idx} className="cursor-pointer" onClick={() => setSelectedPoint(coord.pt)}>
                        <circle 
                          cx={coord.x} 
                          cy={coord.y} 
                          r={isSelected ? "6" : "4.5"} 
                          fill={coord.pt.netFlow >= 0 ? "#10b981" : "#f43f5e"} 
                          stroke="#ffffff" 
                          strokeWidth="2" 
                        />
                      </g>
                    );
                  })}

                  {/* Baseline X-axis */}
                  <line 
                    x1={padX} 
                    y1={svgHeight - padY} 
                    x2={svgWidth - padX} 
                    y2={svgHeight - padY} 
                    stroke="#94a3b8" 
                    strokeWidth="1.5" 
                  />

                  {/* X-axis Date Markers (Spaced cleanly every 5 days to prevent overlap) */}
                  {chartCoordinates.map((coord, idx) => {
                    const isKeyDay = coord.pt.day === 1 || coord.pt.day === 5 || coord.pt.day === 10 || 
                                     coord.pt.day === 15 || coord.pt.day === 20 || coord.pt.day === 25 || 
                                     coord.pt.day === 30;
                    if (!isKeyDay) return null;

                    return (
                      <g key={idx}>
                        <line 
                          x1={coord.x} 
                          y1={svgHeight - padY} 
                          x2={coord.x} 
                          y2={svgHeight - padY + 5} 
                          stroke="#94a3b8" 
                          strokeWidth="1" 
                        />
                        <text 
                          x={coord.x} 
                          y={svgHeight - padY + 16} 
                          fill="#64748b" 
                          fontSize="10" 
                          fontWeight="600" 
                          textAnchor="middle"
                        >
                          {coord.pt.dateStr}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Bottom Instructions / Hint */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1.5 px-2">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span>Hover or click along curve to inspect any day</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-rose-500"></span>
                  <span>Minimum Safety Floor: {formatCompact(safetyFloor)}</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* View 2: Focused Key Milestones & Inflections (7-8 Bars, Generously Spaced) */}
        {chartMode === 'milestones' && (
          <div className="space-y-4">
            <div className="h-56 w-full flex items-end justify-between gap-3 sm:gap-6 pt-4 px-3 border-b border-slate-200">
              {milestonePoints.map((pt, idx) => {
                const heightPct = Math.max(25, Math.min(95, (pt.projectedCash / maxVal) * 100));
                const isSelected = activePoint?.day === pt.day;

                return (
                  <div 
                    key={idx}
                    onClick={() => setSelectedPoint(pt)}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer min-w-0"
                  >
                    {/* Bounded Projected Cash Surplus Badge */}
                    <div className={`px-1.5 py-0.5 rounded-md text-[11px] sm:text-xs font-mono font-bold transition-all text-center whitespace-nowrap shadow-2xs ${
                      isSelected 
                        ? 'text-blue-900 bg-blue-100 ring-1 ring-blue-300 -translate-y-1' 
                        : 'text-emerald-800 bg-emerald-50 border border-emerald-200/80 group-hover:bg-emerald-100'
                    }`}>
                      {formatCompact(pt.projectedCash)}
                    </div>

                    {/* Bar Column */}
                    <div className="w-full max-w-[48px] bg-slate-100 rounded-t-lg relative overflow-hidden flex items-end h-[140px]">
                      <div 
                        className={`w-full transition-all rounded-t-md ${
                          isSelected 
                            ? 'bg-blue-600 shadow-md ring-2 ring-blue-300' 
                            : pt.projectedCash < safetyFloor 
                            ? 'bg-rose-500 hover:bg-rose-600'
                            : 'bg-emerald-500 hover:bg-emerald-600'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      ></div>
                    </div>

                    {/* Date label */}
                    <div className="text-center">
                      <span className="text-[11px] sm:text-xs font-bold text-slate-800 block truncate">
                        {pt.dateStr}
                      </span>
                      <span className="text-[10px] text-slate-400 block truncate">
                        {pt.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-emerald-500"></span>
                <span>Projected Cash Surplus (Milestone Inflections)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-rose-400"></span>
                <span>Safety Floor: {formatCompact(safetyFloor)}</span>
              </span>
            </div>
          </div>
        )}

        {/* View 3: Scrollable 30-Day Daily Bar Grid (Safely Contained in overflow-x-auto) */}
        {chartMode === 'daily_bars' && (
          <div className="space-y-3">
            <div className="overflow-x-auto pb-3 pt-1 border-b border-slate-200">
              <div className="h-56 min-w-[820px] flex items-end justify-between gap-1.5 px-2">
                {forecastPoints.map((pt, idx) => {
                  const heightPct = Math.max(25, Math.min(95, (pt.projectedCash / maxVal) * 100));
                  const isSelected = activePoint?.day === pt.day;
                  const showLabel = isSelected || pt.day === 1 || pt.day === 15 || pt.day === 30 || pt.eventTitle;

                  return (
                    <div 
                      key={idx}
                      onClick={() => setSelectedPoint(pt)}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group cursor-pointer min-w-[24px]"
                    >
                      {/* Projected Cash Surplus - Shown on active/event days to keep pristine spacing */}
                      <div className="h-5 flex items-center justify-center">
                        {showLabel ? (
                          <span className={`text-[10px] font-mono font-bold px-1 rounded-sm whitespace-nowrap ${
                            isSelected 
                              ? 'text-blue-800 bg-blue-100 ring-1 ring-blue-300' 
                              : 'text-slate-600 bg-slate-100'
                          }`}>
                            {formatCompact(pt.projectedCash)}
                          </span>
                        ) : (
                          <span className="w-1 h-1 rounded-full bg-slate-300 group-hover:bg-blue-500"></span>
                        )}
                      </div>

                      {/* Bar */}
                      <div className="w-full max-w-[28px] bg-slate-100 rounded-t-sm relative overflow-hidden flex items-end h-[135px]">
                        <div 
                          className={`w-full transition-all rounded-t-sm ${
                            isSelected 
                              ? 'bg-blue-600 shadow-md ring-2 ring-blue-300' 
                              : pt.projectedCash < safetyFloor
                              ? 'bg-rose-500 hover:bg-rose-600'
                              : 'bg-emerald-500 hover:bg-emerald-600'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        ></div>
                      </div>

                      {/* Date label */}
                      <div className="text-center">
                        <span className="text-[10px] font-medium text-slate-600 block">
                          {pt.day}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Scroll horizontally to inspect all 30 consecutive business days.</span>
              <span className="text-blue-600 font-medium">Click any bar to lock inspection details</span>
            </div>
          </div>
        )}

        {/* Selected Day Event Inspection Panel */}
        {selectedPoint && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/90 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/70 pb-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-bold text-slate-900">
                  {selectedPoint.dateStr} ({selectedPoint.label})
                  {selectedPoint.eventTitle && ` — ${convertText(selectedPoint.eventTitle)}`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                  selectedPoint.projectedCash >= safetyFloor * 1.5
                    ? 'text-emerald-800 bg-emerald-100 border-emerald-200'
                    : selectedPoint.projectedCash >= safetyFloor
                    ? 'text-blue-800 bg-blue-100 border-blue-200'
                    : 'text-rose-800 bg-rose-100 border-rose-200'
                }`}>
                  Closing Cash Surplus: {formatCompact(selectedPoint.projectedCash)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
                <span className="text-slate-400 block text-[11px] uppercase tracking-wider font-semibold">
                  Scheduled Inflow
                </span>
                <span className="text-base font-bold text-emerald-700 font-mono mt-0.5 block">
                  +{formatCompact(selectedPoint.inflow, 2)}
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Client disbursements & TReDS
                </span>
              </div>

              <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
                <span className="text-slate-400 block text-[11px] uppercase tracking-wider font-semibold">
                  Scheduled Outflow
                </span>
                <span className="text-base font-bold text-rose-700 font-mono mt-0.5 block">
                  -{formatCompact(selectedPoint.outflow, 2)}
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Payroll, GST & operating costs
                </span>
              </div>

              <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
                <span className="text-slate-400 block text-[11px] uppercase tracking-wider font-semibold">
                  Net Liquidity Shift
                </span>
                <span className={`text-base font-bold font-mono mt-0.5 block ${
                  selectedPoint.netFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}>
                  {formatSignedCompact(selectedPoint.netFlow, 2)}
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Impact on daily operating float
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Detailed 30-Day Cash Flow & Transactions Ledger */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                Cash Flow & Transactions Schedule
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Daily deterministic transaction log of expected receipts, statutory remittances, and closing liquidity.
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search transaction..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 w-36 sm:w-48"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setTxFilter('all')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  txFilter === 'all' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All (30)
              </button>
              <button
                onClick={() => setTxFilter('milestones')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  txFilter === 'milestones' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Key Events
              </button>
              <button
                onClick={() => setTxFilter('inflow')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  txFilter === 'inflow' ? 'bg-white text-emerald-800 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Surplus Inflows
              </button>
              <button
                onClick={() => setTxFilter('outflow')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  txFilter === 'outflow' ? 'bg-white text-rose-800 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Outflows
              </button>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200 text-[10px]">
              <tr>
                <th className="py-3 px-4">Day & Date</th>
                <th className="py-3 px-4">Transaction / Event Description</th>
                <th className="py-3 px-4 text-right">Inflow</th>
                <th className="py-3 px-4 text-right">Outflow</th>
                <th className="py-3 px-4 text-right">Net Shift</th>
                <th className="py-3 px-4 text-right">Projected Cash Surplus</th>
                <th className="py-3 px-4 text-center">Buffer Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No transactions matching filter criteria.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((pt, idx) => {
                  const isSelected = selectedPoint?.day === pt.day;
                  const isSafe = pt.projectedCash >= safetyFloor;

                  return (
                    <tr 
                      key={idx}
                      onClick={() => setSelectedPoint(pt)}
                      className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                        isSelected ? 'bg-blue-50/60' : ''
                      }`}
                    >
                      {/* Day & Date */}
                      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 text-slate-400 font-mono text-[11px]">D{pt.day}</span>
                          <span>{pt.dateStr}</span>
                        </div>
                      </td>

                      {/* Description */}
                      <td className="py-3 px-4 max-w-[280px]">
                        <div className="font-medium text-slate-900 truncate">
                          {pt.eventTitle ? convertText(pt.eventTitle) : "Daily Operational Working Capital Flow"}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {pt.eventTitle ? "Deterministic Scheduled Milestone" : "Operational receipts & petty expense"}
                        </span>
                      </td>

                      {/* Inflow */}
                      <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-700 whitespace-nowrap">
                        +{formatCompact(pt.inflow, 2)}
                      </td>

                      {/* Outflow */}
                      <td className="py-3 px-4 text-right font-mono font-semibold text-rose-700 whitespace-nowrap">
                        -{formatCompact(pt.outflow, 2)}
                      </td>

                      {/* Net Shift */}
                      <td className={`py-3 px-4 text-right font-mono font-bold whitespace-nowrap ${
                        pt.netFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}>
                        {formatSignedCompact(pt.netFlow, 2)}
                      </td>

                      {/* Projected Cash Surplus */}
                      <td className="py-3 px-4 text-right font-mono font-extrabold text-slate-900 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md inline-block ${
                          isSelected ? 'bg-blue-100 text-blue-900' : 'bg-slate-100 text-slate-900'
                        }`}>
                          {formatCompact(pt.projectedCash)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {isSafe ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Safe Buffer
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                            Below Covenant
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPoint(pt);
                          }}
                          className={`text-[11px] font-semibold px-2 py-1 rounded-md transition-colors ${
                            isSelected 
                              ? 'bg-blue-600 text-white' 
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          {isSelected ? 'Active' : 'Inspect'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

