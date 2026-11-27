import React, { useState } from 'react';
import { 
  PieChart, 
  AlertTriangle, 
  Clock, 
  Send, 
  Sparkles, 
  ArrowUpRight, 
  ShieldAlert, 
  CheckCircle2, 
  Filter,
  DollarSign,
  FileCheck,
  Search,
  X,
  Lock,
  Eye,
  ShieldCheck
} from 'lucide-react';
import { InvoiceItem, HealthStatus } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../lib/rbac';

interface InvoicesReceivablesViewProps {
  invoices: InvoiceItem[];
  onAskAgent: (query: string) => void;
  onExecuteInvoiceAction: (invoice: InvoiceItem, actionType: string) => void;
}

export const InvoicesReceivablesView: React.FC<InvoicesReceivablesViewProps> = ({
  invoices,
  onAskAgent,
  onExecuteInvoiceAction
}) => {
  const { formatCompact, formatFull, convertText } = useCurrency();
  const { currentRole, can } = useAuth();
  const [filterBucket, setFilterBucket] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const canExecute = can('execute_invoice_actions');
  const roleConfig = ROLES[currentRole];

  const totalOutstanding = invoices.reduce((s, i) => s + (i.status !== 'paid' ? i.amount : 0), 0);
  const totalOverdue = invoices.reduce((s, i) => s + (i.overdueDays > 0 ? i.amount : 0), 0);

  const filteredInvoices = invoices.filter(inv => {
    // 1. Bucket filter
    if (filterBucket === 'overdue' && inv.overdueDays <= 0) return false;
    if (filterBucket === 'critical_red' && inv.riskStatus !== 'red') return false;
    if (filterBucket !== 'all' && filterBucket !== 'overdue' && filterBucket !== 'critical_red' && inv.agingBucket !== filterBucket) {
      return false;
    }

    // 2. Search query filter (matches customer name or invoice number)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchCustomer = inv.customerName.toLowerCase().includes(q);
      const matchInvoice = inv.invoiceNumber.toLowerCase().includes(q);
      if (!matchCustomer && !matchInvoice) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Header Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Total Outstanding Receivables
          </span>
          <span className="text-3xl font-extrabold text-slate-900 font-mono mt-1 block">
            {formatCompact(totalOutstanding)}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            6 Active Customer Accounts
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-rose-200 bg-rose-50/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
              Overdue Receivables (&gt; 60 Days)
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
          </div>
          <span className="text-3xl font-extrabold text-rose-700 font-mono mt-1 block">
            {formatCompact(totalOverdue)}
          </span>
          <span className="text-xs text-rose-800 font-medium mt-1 block">
            🔴 Critical Indicator REC-08 • 23.4% of total AR
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Average Collection Period (DSO)
          </span>
          <span className="text-3xl font-extrabold text-amber-700 font-mono mt-1 block">
            68 Days
          </span>
          <span className="text-xs text-amber-800 font-medium mt-1 block">
            🟠 Orange Indicator DSO-05 • 23 days above benchmark
          </span>
        </div>
      </div>

      {/* 2. Aging Distribution Visualizer */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Receivables Aging Portfolio Distribution
            </h3>
            <p className="text-xs text-slate-500">
              Aging breakdown by days past contractual due date.
            </p>
          </div>
          <button
            onClick={() => onAskAgent("What actions can we take to clear all overdue invoices within 7 days?")}
            className="text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Invoicing Remediation Plan</span>
          </button>
        </div>

        {/* Multi-segment Progress Bar */}
        <div className="space-y-2">
          <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
            {/* Current Not Due */}
            <div 
              style={{ width: '53.7%' }} 
              className="bg-emerald-500 h-full"
              title={convertText("Not Due: ₹33.3L (53.7%)")}
            ></div>
            {/* <30d */}
            <div 
              style={{ width: '22.9%' }} 
              className="bg-amber-400 h-full"
              title={convertText("<30d: ₹14.2L (22.9%)")}
            ></div>
            {/* 31-60d */}
            <div 
              style={{ width: '15.8%' }} 
              className="bg-orange-500 h-full"
              title={convertText("31-60d: ₹9.8L (15.8%)")}
            ></div>
            {/* 61-90d */}
            <div 
              style={{ width: '7.6%' }} 
              className="bg-rose-600 h-full"
              title={convertText("61-90d: ₹4.7L (7.6%)")}
            ></div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500"></span>
              <span className="text-slate-600">Current (Not Due): <strong>{formatCompact(3330000)}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-400"></span>
              <span className="text-slate-600">&lt; 30 Days: <strong>{formatCompact(1420000)}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-orange-500"></span>
              <span className="text-slate-600">31-60 Days: <strong>{formatCompact(980000)}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-600"></span>
              <span className="text-slate-600">61-90 Days: <strong>{formatCompact(470000)}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Invoices Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900">Active Invoices</span>
            <span className="text-xs text-slate-500">
              ({filteredInvoices.length} of {invoices.length} invoices)
            </span>
          </div>

          {/* Search and Bucket Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer or invoice #..."
                className="w-full text-xs pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Bucket Filter Buttons */}
            <div className="flex items-center gap-1 text-xs shrink-0">
              <button
                onClick={() => setFilterBucket('all')}
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  filterBucket === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterBucket('overdue')}
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  filterBucket === 'overdue' ? 'bg-rose-700 text-white' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                }`}
              >
                Overdue
              </button>
              <button
                onClick={() => setFilterBucket('critical_red')}
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  filterBucket === 'critical_red' ? 'bg-rose-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                🔴 High Risk
              </button>
            </div>
          </div>
        </div>

        {/* RBAC Advisory Banner if not CFO */}
        {!canExecute && (
          <div className="mx-4 my-3 p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>{roleConfig.name} Entitlement:</strong> TReDS discounting, statutory legal notices, and cash rebates require executive CFO signing authority.
              </span>
            </div>
            <span className="text-[11px] font-semibold text-amber-800 shrink-0 bg-amber-100/70 px-2 py-0.5 rounded">
              {currentRole === 'analyst' ? 'Proposal Mode' : 'Read-Only Audit'}
            </span>
          </div>
        )}

        <div className="overflow-x-auto">
          {filteredInvoices.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-700">No invoices match your search or filter</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {searchQuery ? `No records found for "${searchQuery}".` : 'No invoices in this status bucket.'}
              </p>
              <div className="pt-2">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setFilterBucket('all');
                  }}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                >
                  Reset all filters
                </button>
              </div>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Invoice & Customer</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Due Date & Overdue</th>
                  <th className="py-3 px-4">Default Risk</th>
                  <th className="py-3 px-4">Health Status</th>
                  <th className="py-3 px-4 text-right">Governed Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => {
                  const isRed = inv.riskStatus === 'red';
                  const isOrange = inv.riskStatus === 'orange';

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{inv.customerName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{inv.invoiceNumber} • {inv.customerTier}</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-sm">
                        <div>{formatCompact(inv.amount, 2)}</div>
                        <div className="text-[10px] text-slate-400 font-normal font-sans">{formatFull(inv.amount)}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-slate-700 font-medium">Due: {inv.dueDate}</div>
                        {inv.overdueDays > 0 ? (
                          <div className="text-[11px] font-bold text-rose-600">
                            {inv.overdueDays} days overdue ({inv.agingBucket})
                          </div>
                        ) : (
                          <div className="text-[11px] text-emerald-600 font-medium">
                            On Schedule
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-bold font-mono ${inv.probabilityOfDefault > 20 ? 'text-rose-600' : 'text-slate-700'}`}>
                            {inv.probabilityOfDefault}%
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">Pred: {inv.predictedPaymentDate}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          isRed ? 'bg-rose-100 text-rose-800' : isOrange ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isRed ? 'bg-rose-500' : isOrange ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}></span>
                          {isRed ? '🔴 Critical' : isOrange ? '🟠 Attention' : '🟢 Good'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {inv.actionAvailable === 'trede_discount' && (
                          <button
                            onClick={() => onExecuteInvoiceAction(inv, 'trede_discount')}
                            className={`text-xs font-bold border px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                              canExecute 
                                ? 'text-blue-700 bg-blue-50 hover:bg-blue-100 border-blue-200' 
                                : currentRole === 'analyst'
                                ? 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border-indigo-200'
                                : 'text-slate-600 bg-slate-50 hover:bg-slate-100 border-slate-200'
                            }`}
                          >
                            {!canExecute && <Lock className="w-3 h-3 text-slate-400" />}
                            <span>
                              {canExecute 
                                ? 'Discount on TReDS' 
                                : currentRole === 'analyst' 
                                ? 'Propose TReDS' 
                                : 'View TReDS Terms'}
                            </span>
                          </button>
                        )}
                        {inv.actionAvailable === 'draft_notice' && (
                          <button
                            onClick={() => onExecuteInvoiceAction(inv, 'draft_notice')}
                            className={`text-xs font-bold border px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                              canExecute 
                                ? 'text-rose-700 bg-rose-50 hover:bg-rose-100 border-rose-200' 
                                : currentRole === 'analyst'
                                ? 'text-amber-800 bg-amber-50 hover:bg-amber-100 border-amber-200'
                                : 'text-slate-600 bg-slate-50 hover:bg-slate-100 border-slate-200'
                            }`}
                          >
                            {!canExecute && <Lock className="w-3 h-3 text-slate-400" />}
                            <span>
                              {canExecute 
                                ? 'Send Demand Notice' 
                                : currentRole === 'analyst' 
                                ? 'Draft Notice' 
                                : 'Inspect Notice'}
                            </span>
                          </button>
                        )}
                        {inv.actionAvailable === 'offer_discount' && (
                          <button
                            onClick={() => onExecuteInvoiceAction(inv, 'offer_discount')}
                            className={`text-xs font-bold border px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                              canExecute 
                                ? 'text-amber-800 bg-amber-50 hover:bg-amber-100 border-amber-200' 
                                : currentRole === 'analyst'
                                ? 'text-teal-800 bg-teal-50 hover:bg-teal-100 border-teal-200'
                                : 'text-slate-600 bg-slate-50 hover:bg-slate-100 border-slate-200'
                            }`}
                          >
                            {!canExecute && <Lock className="w-3 h-3 text-slate-400" />}
                            <span>
                              {canExecute 
                                ? 'Offer 1.25% Rebate' 
                                : currentRole === 'analyst' 
                                ? 'Propose Rebate' 
                                : 'Inspect Rebate'}
                            </span>
                          </button>
                        )}
                        {!inv.actionAvailable && (
                          <span className="text-[11px] text-slate-400">Regular Monitoring</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Synthetic Data Disclaimer Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200/80 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            🛡️ <strong>Data Disclaimer:</strong> Customer names, invoice figures, and counterparty records are synthetic simulation data designed for offline MSME decision intelligence modeling.
          </span>
          <span className="text-slate-400 font-mono">
            Non-live simulated ledger
          </span>
        </div>
      </div>
    </div>
  );
};
