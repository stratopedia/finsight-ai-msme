import React, { useState } from 'react';
import { 
  Building2, 
  X, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Coins, 
  TrendingUp, 
  FileText,
  AlertCircle
} from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';

interface CreateTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessNotification?: (msg: string) => void;
}

export const CreateTenantModal: React.FC<CreateTenantModalProps> = ({
  isOpen,
  onClose,
  onSuccessNotification
}) => {
  const { createTenant } = useTenant();

  const [name, setName] = useState('');
  const [cin, setCin] = useState('');
  const [industry, setIndustry] = useState('Precision Engineering & Auto Ancillaries');
  const [tier, setTier] = useState<'Growth MSME' | 'Mid-Market Enterprise' | 'Emerging Enterprise'>('Growth MSME');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [initialCashLakhs, setInitialCashLakhs] = useState<number>(35.0);
  const [monthlyBurnLakhs, setMonthlyBurnLakhs] = useState<number>(16.5);
  const [totalReceivablesLakhs, setTotalReceivablesLakhs] = useState<number>(48.0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a company or subsidiary name.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const initialCash = currency === 'USD' 
        ? Math.round(initialCashLakhs * 1000) 
        : Math.round(initialCashLakhs * 100000);

      const monthlyBurn = currency === 'USD'
        ? Math.round(monthlyBurnLakhs * 1000)
        : Math.round(monthlyBurnLakhs * 100000);

      const totalReceivables = currency === 'USD'
        ? Math.round(totalReceivablesLakhs * 1000)
        : Math.round(totalReceivablesLakhs * 100000);

      const created = await createTenant({
        name: name.trim(),
        cin: cin.trim() || `U${Math.floor(10000 + Math.random() * 90000)}MH2024PTC${Math.floor(100000 + Math.random() * 900000)}`,
        industry,
        tier,
        currency,
        initialCash,
        monthlyBurn,
        totalReceivables
      });

      if (onSuccessNotification) {
        onSuccessNotification(`New tenant workspace "${created.name}" created and activated!`);
      }
      onClose();
    } catch (err: any) {
      console.error("Failed to create tenant:", err);
      setError(err?.message || "Failed to create tenant workspace.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-600/30 border border-blue-400/30 text-blue-300">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Onboard New Business Entity</h2>
              <p className="text-xs text-slate-300">Multi-tenant isolated financial ledger & AI decision workspace</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Company Name & Industry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Company / Legal Entity Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Apex Solar Infrastructure Ltd"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Industry Sector
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="Precision Engineering & Auto Ancillaries">Precision Engineering & Auto Ancillaries</option>
                <option value="Renewable Energy & Solar Installations">Renewable Energy & Solar Installations</option>
                <option value="Specialty Chemicals & Polymers">Specialty Chemicals & Polymers</option>
                <option value="Pharmaceuticals & Biotech MSME">Pharmaceuticals & Biotech MSME</option>
                <option value="Cold-Chain Logistics & Warehousing">Cold-Chain Logistics & Warehousing</option>
                <option value="Industrial Textile & Garment Export">Industrial Textile & Garment Export</option>
                <option value="B2B Software & Industrial IoT">B2B Software & Industrial IoT</option>
              </select>
            </div>
          </div>

          {/* CIN / Tax Identifier & Tier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                CIN / Registration ID (Optional)
              </label>
              <input
                type="text"
                value={cin}
                onChange={(e) => setCin(e.target.value)}
                placeholder="e.g. U40106MH2022PTC381920"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Enterprise Classification
              </label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as any)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="Growth MSME">Growth MSME (&lt; ₹50 Cr Turnover)</option>
                <option value="Mid-Market Enterprise">Mid-Market Enterprise (₹50 - ₹250 Cr)</option>
                <option value="Emerging Enterprise">Emerging Enterprise (&lt; ₹10 Cr)</option>
              </select>
            </div>
          </div>

          {/* Currency & Financial Balances */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                Initial Financial Baseline
              </span>
              <div className="flex items-center gap-1 bg-white p-0.5 rounded-md border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setCurrency('INR')}
                  className={`px-2 py-0.5 rounded font-bold transition-all ${
                    currency === 'INR' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  INR (₹ Lakhs)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`px-2 py-0.5 rounded font-bold transition-all ${
                    currency === 'USD' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  USD ($k)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Cash Balance ({currency === 'INR' ? '₹ Lakhs' : '$k'})
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={initialCashLakhs}
                  onChange={(e) => setInitialCashLakhs(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Monthly Burn / Opex ({currency === 'INR' ? '₹ Lakhs' : '$k'})
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={monthlyBurnLakhs}
                  onChange={(e) => setMonthlyBurnLakhs(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Total Receivables ({currency === 'INR' ? '₹ Lakhs' : '$k'})
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={totalReceivablesLakhs}
                  onChange={(e) => setTotalReceivablesLakhs(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 font-mono font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Privacy & Partitioning notice */}
          <div className="flex items-start gap-2 text-[11px] text-slate-500 bg-blue-50/60 p-2.5 rounded-lg border border-blue-100">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              <strong>Tenant Data Isolation Guaranteed:</strong> Invoices, cash flow forecasts, and AI governed action queues are partitioned strictly under this tenant workspace ID in Cloud Firestore.
            </span>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-200" />
              <span>{isSubmitting ? 'Onboarding Entity...' : 'Onboard Company Workspace'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
