import React from 'react';
import { X, Command, Keyboard, ArrowRight, Layers, Activity, PieChart, TrendingUp, AlertTriangle, Sliders, Bot, Presentation, Download, HelpCircle } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tabId: string) => void;
  onOpenExportModal?: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
  onOpenExportModal
}) => {
  if (!isOpen) return null;

  const navigationShortcuts = [
    { key: 'G', altKey: 'O', label: 'Executive Overview', tabId: 'overview', icon: Layers, desc: 'Primary KPI cockpit, risk drivers & audit trail' },
    { key: 'H', label: 'Health Indicators', tabId: 'health_indicators', icon: Activity, desc: 'Deterministic 3-tier matrix (CR-01, DSCR, DSO)' },
    { key: 'R', label: 'Invoices & Receivables', tabId: 'receivables', icon: PieChart, desc: 'Aging buckets, default probability & recovery' },
    { key: 'C', label: 'Cash Flow & Projections', tabId: 'cashflow', icon: TrendingUp, desc: '30-day forecast & liquidity stress testing' },
    { key: 'S', altKey: 'K', label: 'Risk Signals', tabId: 'risks', icon: AlertTriangle, desc: 'Concentration, margin erosion & supplier risk' },
    { key: 'W', altKey: 'M', label: 'What-If Simulator', tabId: 'simulator', icon: Sliders, desc: 'Customer delay shock & price hike stress' },
    { key: 'A', label: 'AI CFO Decision Studio', tabId: 'agent_studio', icon: Bot, desc: 'Autonomous reasoning, prompt actions & queries' },
    { key: 'D', label: 'Demo Walkthrough & Script', tabId: 'demo_walkthrough', icon: Presentation, desc: 'Pitch decks, script and live presentation' },
    { key: 'F', label: 'Frequently Asked Questions', tabId: 'faq', icon: HelpCircle, desc: 'Data sources, metrics, simulation & RBAC help' }
  ];

  const actionShortcuts = [
    { key: 'E', label: 'Export Quarterly Reports', action: () => { onClose(); onOpenExportModal?.(); }, icon: Download, desc: 'Download quarterly CSV or JSON audit files' },
    { key: '?', label: 'Toggle Shortcuts Guide', action: onClose, icon: Keyboard, desc: 'Open or close this shortcuts help modal' },
    { key: 'Esc', label: 'Close Modals & Dialogs', action: onClose, icon: X, desc: 'Dismiss any open slide-over or modal dialog' }
  ];

  const handleSelectNav = (tabId: string) => {
    onNavigateTab(tabId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-modal-title"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-xl text-white">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h3 id="shortcuts-modal-title" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Global Keyboard Shortcuts</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/30 text-blue-300 border border-blue-400/30">
                  Quick Nav
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Press any single key anytime from anywhere in the app for instant navigation.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close shortcuts dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Navigation Section */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Tab Navigation Shortcuts
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {navigationShortcuts.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.tabId}
                    type="button"
                    onClick={() => handleSelectNav(item.tabId)}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50 hover:border-blue-300 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="w-4 h-4 text-slate-500 group-hover:text-blue-600 shrink-0" />
                      <div className="truncate">
                        <div className="text-xs font-bold text-slate-800 group-hover:text-blue-900 truncate">
                          {item.label}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {item.desc}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      <kbd className="px-2 py-1 text-xs font-mono font-bold bg-white text-slate-800 rounded border border-slate-300 shadow-2xs group-hover:border-blue-400 group-hover:text-blue-700">
                        {item.key}
                      </kbd>
                      {item.altKey && (
                        <span className="text-[10px] text-slate-400 font-mono">
                          /{item.altKey}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Actions Section */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Quick Actions & Modals
            </h4>
            <div className="space-y-1.5">
              {actionShortcuts.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.key}
                    type="button"
                    onClick={action.action}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 transition-all text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-slate-500" />
                      <div>
                        <div className="text-xs font-bold text-slate-800">
                          {action.label}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {action.desc}
                        </div>
                      </div>
                    </div>

                    <kbd className="px-2.5 py-1 text-xs font-mono font-bold bg-white text-slate-800 rounded border border-slate-300 shadow-2xs">
                      {action.key}
                    </kbd>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footnote */}
          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200/60 text-xs text-blue-900 flex items-center gap-2">
            <span className="font-bold">Tip:</span>
            <span>Shortcuts are automatically disabled when typing in text fields or chat boxes.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
