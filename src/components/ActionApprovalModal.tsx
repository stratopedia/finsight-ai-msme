import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  Lock,
  FileCheck,
  ShieldAlert
} from 'lucide-react';
import { GovernedAction } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../lib/rbac';

interface ActionApprovalModalProps {
  action: GovernedAction | null;
  onClose: () => void;
  onAuthorize: (actionId: string, decision: 'approved' | 'rejected', notes?: string) => void;
}

export const ActionApprovalModal: React.FC<ActionApprovalModalProps> = ({
  action,
  onClose,
  onAuthorize
}) => {
  const { convertText } = useCurrency();
  const { currentRole, can, switchRole } = useAuth();
  const [notes, setNotes] = useState('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  if (!action) return null;

  const canApprove = can('approve_actions');
  const roleConfig = ROLES[currentRole];

  const handleConfirm = async (decision: 'approved' | 'rejected') => {
    if (!canApprove) return;
    setIsAuthorizing(true);
    await onAuthorize(action.id, decision, notes);
    setIsAuthorizing(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Governed Decision Authorization
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">
                Action Ref: {action.id} • {action.category}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                action.urgency === 'Immediate' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {action.urgency}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500 font-medium">{action.timestamp}</span>
            </div>
            <h4 className="text-base font-bold text-slate-900">
              {convertText(action.title)}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              {convertText(action.description)}
            </p>
          </div>

          {/* Cash & Risk Impact Box */}
          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 uppercase">Estimated Cash Effect</span>
              <span className="text-base font-extrabold text-emerald-800 font-mono">
                {convertText(action.formattedCashImpact)}
              </span>
            </div>
            <p className="text-xs text-emerald-800 font-medium">
              {convertText(action.riskReduction)}
            </p>
          </div>

          {/* RBAC Warning Banner if user is Analyst or Observer */}
          {!canApprove && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
              <div className="flex items-start gap-2.5 text-xs text-amber-900">
                <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">
                    Execution Privilege Required ({roleConfig.name})
                  </p>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Under enterprise financial governance, only Chief Financial Officers (CFO) and System Admins possess execution authorization for financial disbursements, factoring, or legal demand notices.
                  </p>
                </div>
              </div>
              <div className="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => switchRole('cfo')}
                  className="text-[11px] font-bold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                >
                  <span>Switch to CFO Role to Test</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* CFO Sign-off input */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-slate-700">
              Audit Trail Note / Sign-off Comments:
            </label>
            <textarea
              rows={2}
              value={notes}
              disabled={!canApprove}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={canApprove ? "e.g. Authorized under MSME liquidity preservation protocol Q3" : "Sign-off disabled for current role"}
              className={`w-full text-xs p-2.5 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 ${
                canApprove 
                  ? 'bg-slate-50 border-slate-200 text-slate-800' 
                  : 'bg-slate-100/70 border-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            />
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {canApprove 
                ? 'Action will execute real-time ledger dispatch and update cash balances.' 
                : 'Current role is view-only for executive decision queues.'}
            </span>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2.5">
          <div className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            <span>Role: {roleConfig.shortTitle}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleConfirm('rejected')}
              disabled={isAuthorizing || !canApprove}
              className={`text-xs font-semibold px-4 py-2 rounded-lg border transition-colors ${
                canApprove
                  ? 'text-slate-600 hover:text-slate-800 border-slate-200 hover:bg-slate-100 cursor-pointer'
                  : 'text-slate-400 border-slate-200 bg-slate-100 cursor-not-allowed opacity-60'
              }`}
            >
              Decline Action
            </button>

            <button
              onClick={() => handleConfirm('approved')}
              disabled={isAuthorizing || !canApprove}
              title={canApprove ? "Authorize and execute action" : "Requires CFO or Admin role"}
              className={`text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-xs flex items-center gap-1.5 ${
                canApprove
                  ? 'text-white bg-blue-600 hover:bg-blue-700 cursor-pointer'
                  : 'text-slate-400 bg-slate-200 cursor-not-allowed opacity-75'
              }`}
            >
              {canApprove ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>{isAuthorizing ? 'Authorizing...' : 'Authorize & Execute'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>CFO Approval Required</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
