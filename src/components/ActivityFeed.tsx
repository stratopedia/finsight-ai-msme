import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Sliders, 
  Clock, 
  Filter, 
  Search, 
  UserPlus, 
  AlertTriangle,
  ArrowUpRight,
  User,
  Bot,
  Layers,
  ChevronRight
} from 'lucide-react';
import { AuditActivityItem, GovernedAction } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';

interface ActivityFeedProps {
  activities: AuditActivityItem[];
  governedActions?: GovernedAction[];
  onOpenActionModal?: (action: GovernedAction) => void;
  onNavigateTab?: (tabId: string) => void;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities = [],
  governedActions = [],
  onOpenActionModal,
  onNavigateTab
}) => {
  const { convertText } = useCurrency();
  const [activeFilter, setActiveFilter] = useState<'all' | 'approval' | 'proposal' | 'scenario_run' | 'governance'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredActivities = useMemo(() => {
    return activities.filter(item => {
      // Filter tab
      if (activeFilter === 'approval' && item.type !== 'approval' && item.type !== 'execution') return false;
      if (activeFilter === 'proposal' && item.type !== 'proposal') return false;
      if (activeFilter === 'scenario_run' && item.type !== 'scenario_run') return false;
      if (activeFilter === 'governance' && item.category !== 'Governance' && item.type !== 'system_alert') return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const matchesActor = item.actor.name.toLowerCase().includes(q);
        const matchesCat = item.category.toLowerCase().includes(q);
        return matchesTitle || matchesDesc || matchesActor || matchesCat;
      }

      return true;
    });
  }, [activities, activeFilter, searchQuery]);

  const getActorBadge = (actor: AuditActivityItem['actor']) => {
    switch (actor.role) {
      case 'cfo':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
            <User className="w-2.5 h-2.5 text-blue-700" />
            <span>CFO Approval</span>
          </span>
        );
      case 'agent':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
            <Bot className="w-2.5 h-2.5 text-indigo-600" />
            <span>Autonomous Agent</span>
          </span>
        );
      case 'analyst':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
            <Sliders className="w-2.5 h-2.5 text-teal-700" />
            <span>Financial Analyst</span>
          </span>
        );
      case 'observer':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
            <ShieldCheck className="w-2.5 h-2.5 text-amber-700" />
            <span>Statutory Auditor</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            <Activity className="w-2.5 h-2.5 text-slate-500" />
            <span>System Daemon</span>
          </span>
        );
    }
  };

  const getTypeIcon = (type: AuditActivityItem['type']) => {
    switch (type) {
      case 'approval':
      case 'execution':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'rejection':
        return <XCircle className="w-4 h-4 text-rose-600" />;
      case 'proposal':
        return <Sparkles className="w-4 h-4 text-blue-600" />;
      case 'scenario_run':
        return <Sliders className="w-4 h-4 text-purple-600" />;
      case 'member_invited':
        return <UserPlus className="w-4 h-4 text-cyan-600" />;
      case 'system_alert':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      default:
        return <Activity className="w-4 h-4 text-slate-500" />;
    }
  };

  const getStatusBadge = (status: AuditActivityItem['status']) => {
    switch (status) {
      case 'completed':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            Executed
          </span>
        );
      case 'pending':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
            Pending CFO Review
          </span>
        );
      case 'rejected':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
            Declined
          </span>
        );
      case 'simulated':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
            Simulated
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
            Logged
          </span>
        );
    }
  };

  const handleActionClick = (item: AuditActivityItem) => {
    if (item.metadata?.actionId && onOpenActionModal && governedActions.length > 0) {
      const match = governedActions.find(a => a.id === item.metadata?.actionId);
      if (match) {
        onOpenActionModal(match);
        return;
      }
    }
    if (item.type === 'scenario_run' && onNavigateTab) {
      onNavigateTab('simulator');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Activity Feed & Visual Audit Trail
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
              Chronological Log
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time chronological record of autonomous agent recommendations, human CFO authorizations, stress simulations, and system events.
          </p>
        </div>

        {/* Audit Verification Stamp */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-mono text-[11px] font-medium">Immutable Tenant Ledger</span>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Activity ({activities.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('approval')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'approval'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            CFO Approvals
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('proposal')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'proposal'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Agent Proposals
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('scenario_run')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'scenario_run'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Simulations
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('governance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'governance'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Governance & Alerts
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[200px] sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search activity log..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Chronological Timeline Feed */}
      <div className="relative border-l-2 border-slate-100 ml-4 pl-4 sm:pl-6 space-y-6 pt-2">
        {filteredActivities.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
            No activities matching the selected filter or search criteria.
          </div>
        ) : (
          filteredActivities.map((item) => {
            const hasActionLink = item.metadata?.actionId && governedActions.some(a => a.id === item.metadata?.actionId);

            return (
              <div key={item.id} className="relative group">
                {/* Timeline Dot with Type Icon */}
                <div className="absolute -left-[25px] sm:-left-[33px] top-1 p-1 rounded-full bg-white border-2 border-slate-200 group-hover:border-blue-500 transition-colors shadow-2xs">
                  {getTypeIcon(item.type)}
                </div>

                {/* Activity Card */}
                <div className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-xl p-4 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div className="space-y-1 max-w-2xl">
                      {/* Top Meta Line: Badges, Actor, Timestamp */}
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        {getActorBadge(item.actor)}
                        <span className="font-semibold text-slate-700">
                          {item.actor.name}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {item.timestamp}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-[11px] font-medium text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                          {item.category}
                        </span>
                      </div>

                      {/* Title */}
                      <h4 className="text-sm font-bold text-slate-900 pt-0.5">
                        {convertText(item.title)}
                      </h4>

                      {/* Description */}
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {convertText(item.description)}
                      </p>

                      {/* Cash Impact / Metric Delta */}
                      {item.impact && (
                        <div className="pt-1.5 flex items-center gap-2">
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                            Impact: {convertText(item.impact)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Status Badge & Deep-link Action */}
                    <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-2 shrink-0 pt-2 sm:pt-0">
                      {getStatusBadge(item.status)}

                      {hasActionLink && (
                        <button
                          type="button"
                          onClick={() => handleActionClick(item)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-md transition-colors cursor-pointer border border-blue-200/60"
                        >
                          <span>Review Action</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      )}

                      {item.type === 'scenario_run' && onNavigateTab && (
                        <button
                          type="button"
                          onClick={() => onNavigateTab('simulator')}
                          className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-800 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-md transition-colors cursor-pointer border border-purple-200/60"
                        >
                          <span>Open Simulator</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
