import React, { useState, useRef, useEffect } from 'react';
import { 
  Building2, 
  ChevronDown, 
  PlusCircle, 
  Users, 
  Check, 
  Shield, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';
import { useAuth } from '../contexts/AuthContext';

interface TenantSwitcherProps {
  onOpenCreateTenant: () => void;
  onOpenManageTenant: () => void;
}

export const TenantSwitcher: React.FC<TenantSwitcherProps> = ({
  onOpenCreateTenant,
  onOpenManageTenant
}) => {
  const { tenants, currentTenant, switchTenant } = useTenant();
  const { currentRole } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getHealthBadge = (score: number) => {
    if (score >= 80) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          {score}/100 • Low Risk
        </span>
      );
    }
    if (score >= 65) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          {score}/100 • Medium
        </span>
      );
    }
    if (score >= 50) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          {score}/100 • High Risk
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-800 bg-rose-100 border border-rose-300 px-1.5 py-0.5 rounded">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
        {score}/100 • Critical
      </span>
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'indigo':
        return 'bg-indigo-600 text-white border-indigo-700';
      case 'emerald':
        return 'bg-emerald-600 text-white border-emerald-700';
      case 'amber':
        return 'bg-amber-600 text-white border-amber-700';
      case 'purple':
        return 'bg-purple-600 text-white border-purple-700';
      case 'rose':
        return 'bg-rose-600 text-white border-rose-700';
      case 'blue':
      default:
        return 'bg-blue-600 text-white border-blue-700';
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        id="tenant-switcher-trigger"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition-all cursor-pointer text-left group"
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Switch Organization / Company Entity"
      >
        {/* Organization Avatar Initials */}
        <div className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-black shadow-2xs ${getColorClasses(currentTenant.logoColor || 'blue')}`}>
          {getInitials(currentTenant.name)}
        </div>

        {/* Organization Details */}
        <div className="max-w-[210px] sm:max-w-[260px] truncate">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-900 truncate">
              {currentTenant.name}
            </span>
            {currentTenant.isCustom && (
              <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-800 px-1 rounded">
                Custom
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 truncate">
            <span className="truncate">{currentTenant.industry}</span>
            <span className="text-slate-300">•</span>
            <span className="font-mono text-slate-700 font-semibold">{currentTenant.summary.formattedCashBalance}</span>
          </div>
        </div>

        <ChevronDown className={`w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          id="tenant-switcher-dropdown"
          className="origin-top-left absolute left-0 mt-1.5 w-84 sm:w-96 rounded-xl shadow-xl bg-white ring-1 ring-black/5 border border-slate-200 z-50 divide-y divide-slate-100 animate-in fade-in zoom-in-95 duration-100"
        >
          {/* Header */}
          <div className="p-3 bg-slate-50/80 rounded-t-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Multi-Tenant Workspaces</span>
              </div>
              <span className="text-[10px] font-semibold text-slate-400 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                {tenants.length} Entities
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Switch corporate entities to inspect isolated balance sheets, invoices, and AI governed queues.
            </p>
          </div>

          {/* Tenants List */}
          <div className="p-1.5 max-h-96 overflow-y-auto space-y-1">
            {tenants.map((t) => {
              const isActive = t.id === currentTenant.id;
              return (
                <button
                  key={t.id}
                  id={`tenant-option-${t.id}`}
                  onClick={() => {
                    switchTenant(t.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg flex items-start gap-3 transition-colors cursor-pointer ${
                    isActive 
                      ? 'bg-blue-50/70 text-blue-900 border border-blue-200/80 shadow-2xs' 
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {/* Entity Initials Badge */}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 shadow-2xs ${getColorClasses(t.logoColor || 'blue')}`}>
                    {getInitials(t.name)}
                  </div>

                  {/* Entity Summary */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {t.name}
                      </span>
                      {isActive && (
                        <span className="shrink-0 flex items-center gap-1 text-[10px] font-extrabold text-blue-700 bg-blue-100/80 px-1.5 py-0.5 rounded">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {t.industry}
                    </div>

                    {/* Metrics row */}
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      {getHealthBadge(t.summary.healthScore)}
                      <span className="text-[10px] text-slate-600 font-mono">
                        Cash: <strong className="text-slate-800">{t.summary.formattedCashBalance}</strong>
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Runway: <strong className="text-slate-800">{t.summary.runwayDays}d</strong>
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Actions Footer */}
          <div className="p-2 bg-slate-50/60 rounded-b-xl flex items-center justify-between gap-2">
            <button
              id="btn-open-manage-tenant"
              onClick={() => {
                setIsOpen(false);
                onOpenManageTenant();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>Manage Entity & Team</span>
            </button>

            <button
              id="btn-open-create-tenant"
              onClick={() => {
                setIsOpen(false);
                onOpenCreateTenant();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>+ New Company</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
