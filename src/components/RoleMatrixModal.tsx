import React from 'react';
import { 
  X, 
  ShieldCheck, 
  Crown, 
  BarChart3, 
  Eye, 
  ShieldAlert, 
  Check, 
  AlertCircle,
  Lock,
  ArrowRight,
  Info
} from 'lucide-react';
import { AppRole, ROLES, PERMISSION_DESCRIPTIONS, PermissionKey } from '../lib/rbac';
import { useAuth } from '../contexts/AuthContext';

interface RoleMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleMatrixModal: React.FC<RoleMatrixModalProps> = ({ isOpen, onClose }) => {
  const { currentRole, switchRole } = useAuth();

  if (!isOpen) return null;

  const roleKeys: AppRole[] = ['cfo', 'analyst', 'observer', 'admin'];
  const permissionKeys = Object.keys(PERMISSION_DESCRIPTIONS) as PermissionKey[];

  const getRoleIcon = (role: AppRole, className = "w-5 h-5") => {
    switch (role) {
      case 'cfo': return <Crown className={className} />;
      case 'analyst': return <BarChart3 className={className} />;
      case 'observer': return <Eye className={className} />;
      case 'admin': return <ShieldAlert className={className} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-start justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/30 border border-blue-400/40 text-blue-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Role-Based Access Control (RBAC) Matrix
                </h2>
                <span className="text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded-full">
                  Enterprise Governance
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Segregation of duties and financial execution authority across MSME leadership tiers
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          
          {/* Quick Active Role Status & Switcher Banner */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Current Active Session Role
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md border ${ROLES[currentRole].color.bg} ${ROLES[currentRole].color.text} ${ROLES[currentRole].color.border}`}>
                  {getRoleIcon(currentRole, "w-3.5 h-3.5")}
                  <span>{ROLES[currentRole].name}</span>
                </span>
                <span className="text-xs text-slate-500">
                  ({ROLES[currentRole].tier})
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-600 max-w-md">
              <span className="font-semibold text-slate-800">Quick Test:</span> Select any role below to instantly simulate the application experience and observe permission enforcement in real time.
            </div>
          </div>

          {/* 4 Role Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {roleKeys.map((rKey) => {
              const r = ROLES[rKey];
              const isActive = currentRole === rKey;

              return (
                <div 
                  key={rKey} 
                  className={`rounded-xl p-4 border transition-all flex flex-col justify-between ${
                    isActive 
                      ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/20 shadow-xs' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg ${r.color.bg} ${r.color.text} border ${r.color.border}`}>
                        {getRoleIcon(rKey, "w-4 h-4")}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {r.shortTitle}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">
                        {r.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        {r.tier}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {r.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-2 border-t border-slate-100">
                    <button
                      onClick={() => switchRole(rKey)}
                      disabled={isActive}
                      className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isActive
                          ? 'bg-blue-600 text-white cursor-default shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Active Role</span>
                        </>
                      ) : (
                        <>
                          <span>Switch to {r.shortTitle}</span>
                          <ArrowRight className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Granular Permissions Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <span>Granular Permissions Matrix</span>
              <span className="text-[10px] text-slate-400 font-normal">
                (Evaluated deterministically in UI and security rules)
              </span>
            </h3>

            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                    <tr>
                      <th className="py-2.5 px-3 sm:px-4">Action / Functional Capability</th>
                      <th className="py-2.5 px-3 text-center">CFO</th>
                      <th className="py-2.5 px-3 text-center">Analyst</th>
                      <th className="py-2.5 px-3 text-center">Observer</th>
                      <th className="py-2.5 px-3 text-center">Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {permissionKeys.map((permKey) => {
                      const desc = PERMISSION_DESCRIPTIONS[permKey];
                      return (
                        <tr key={permKey} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-2.5 px-3 sm:px-4">
                            <div className="font-semibold text-slate-800">{desc.title}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{desc.category}</div>
                          </td>

                          {roleKeys.map((rKey) => {
                            const allowed = ROLES[rKey].permissions[permKey];
                            const isCurrent = currentRole === rKey;

                            return (
                              <td 
                                key={rKey} 
                                className={`py-2.5 px-3 text-center ${
                                  isCurrent ? 'bg-blue-50/40' : ''
                                }`}
                              >
                                {allowed ? (
                                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 mx-auto">
                                    <Check className="w-3.5 h-3.5" />
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-slate-400 mx-auto">
                                    <Lock className="w-3 h-3" />
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Governance Footer Note */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">Principle of Segregation of Duties:</span>
              <p className="text-amber-800 text-[11px] leading-relaxed">
                In compliance with MSME statutory controls, cash disbursements, vendor discount rebates, and bank factoring mandates require primary sign-off by the Chief Financial Officer. Analysts and observers hold exploratory and review entitlements without write privileges to live capital accounts.
              </p>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Active Role: <strong className="text-slate-800">{ROLES[currentRole].name}</strong>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Close Matrix
          </button>
        </div>

      </div>
    </div>
  );
};
