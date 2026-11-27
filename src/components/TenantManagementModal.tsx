import React, { useState } from 'react';
import { 
  Building2, 
  X, 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  Mail, 
  FileText,
  Lock,
  Layers
} from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';
import { useAuth } from '../contexts/AuthContext';
import { AppRole, ROLES } from '../lib/rbac';

interface TenantManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessNotification?: (msg: string) => void;
}

export const TenantManagementModal: React.FC<TenantManagementModalProps> = ({
  isOpen,
  onClose,
  onSuccessNotification
}) => {
  const { 
    currentTenant, 
    inviteTenantMember, 
    updateMemberRole, 
    removeMember,
    updateCurrentTenant 
  } = useTenant();
  const { currentRole } = useAuth();

  const [activeTab, setActiveTab] = useState<'members' | 'profile' | 'security'>('members');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<AppRole>('analyst');
  const [isInviting, setIsInviting] = useState(false);

  // Edit profile state
  const [tenantName, setTenantName] = useState(currentTenant.name);
  const [tenantCin, setTenantCin] = useState(currentTenant.cin);
  const [tenantIndustry, setTenantIndustry] = useState(currentTenant.industry);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  if (!isOpen) return null;

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setIsInviting(true);
    try {
      await inviteTenantMember(inviteEmail.trim(), inviteName.trim(), inviteRole);
      setInviteEmail('');
      setInviteName('');
      if (onSuccessNotification) {
        onSuccessNotification(`Invitation dispatched to ${inviteEmail} with ${ROLES[inviteRole].name} role!`);
      }
    } catch (err) {
      console.error("Invite error:", err);
    } finally {
      setIsInviting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await updateCurrentTenant({
        name: tenantName.trim(),
        cin: tenantCin.trim(),
        industry: tenantIndustry.trim()
      });
      if (onSuccessNotification) {
        onSuccessNotification("Tenant entity profile updated successfully!");
      }
    } catch (err) {
      console.error("Save profile error:", err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-black text-sm text-white shadow-xs">
              {currentTenant.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-tight">{currentTenant.name}</h2>
                <span className="text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded-full">
                  Tenant ID: {currentTenant.id}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {currentTenant.industry} • {currentTenant.tier}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-6">
          <button
            onClick={() => setActiveTab('members')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'members'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Team Members & Roles ({currentTenant.members.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Entity Profile & CIN</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'security'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Tenant Isolation & Firestore</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {activeTab === 'members' && (
            <div className="space-y-5">
              {/* Existing Members List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Assigned Personnel & Entitlements
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Roles are scoped strictly within this tenant
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden bg-white shadow-2xs">
                  {currentTenant.members.map((member) => (
                    <div key={member.id} className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">
                          {member.displayName.substring(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">{member.displayName}</span>
                            {member.status === 'invited' && (
                              <span className="text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded">
                                Invited
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                            <Mail className="w-3 h-3" />
                            <span>{member.email}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Role Selector */}
                        <select
                          value={member.role}
                          onChange={(e) => updateMemberRole(member.id, e.target.value as AppRole)}
                          className="text-xs font-semibold py-1 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:ring-1 focus:ring-blue-500 cursor-pointer"
                        >
                          <option value="cfo">Chief Financial Officer (CFO)</option>
                          <option value="analyst">Financial Analyst</option>
                          <option value="observer">Statutory Auditor (Observer)</option>
                          <option value="admin">System Administrator</option>
                        </select>

                        {/* Remove Member button (keep at least 1) */}
                        {currentTenant.members.length > 1 && (
                          <button
                            onClick={() => removeMember(member.id)}
                            title="Remove member from tenant"
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Invite Form */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-3">
                  <UserPlus className="w-4 h-4 text-blue-600" />
                  <span>Invite Teammate or Auditor to {currentTenant.name}</span>
                </div>

                <form onSubmit={handleInvite} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="teammate@company.com"
                    className="text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500"
                  />

                  <input
                    type="text"
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="Full Name (optional)"
                    className="text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="flex items-center gap-2">
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as AppRole)}
                      className="text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 flex-1"
                    >
                      <option value="cfo">CFO (Sign-off)</option>
                      <option value="analyst">Analyst (What-If)</option>
                      <option value="observer">Auditor (Read-Only)</option>
                      <option value="admin">Admin</option>
                    </select>

                    <button
                      type="submit"
                      disabled={isInviting || !inviteEmail.trim()}
                      className="px-3 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isInviting ? 'Inviting...' : 'Invite'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Entity Legal Name
                </label>
                <input
                  type="text"
                  required
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Corporate Identity Number (CIN)
                  </label>
                  <input
                    type="text"
                    value={tenantCin}
                    onChange={(e) => setTenantCin(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Industry Domain
                  </label>
                  <input
                    type="text"
                    value={tenantIndustry}
                    onChange={(e) => setTenantIndustry(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs text-slate-600">
                <span>Enterprise Tier: <strong>{currentTenant.tier}</strong></span>
                <span>Currency: <strong>{currentTenant.currency}</strong></span>
                <span>Created: <strong>{currentTenant.createdAt}</strong></span>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSavingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4 text-xs text-slate-600">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-900 text-sm">Tenant Data Segregation Enforced</h4>
                  <p className="text-emerald-800 text-xs mt-1">
                    All financial balances, receivables, health indicators, and AI governed action queues for <strong>{currentTenant.name}</strong> reside within the isolated partition <code className="bg-emerald-100 px-1 py-0.5 rounded font-mono">/tenants/{currentTenant.id}</code>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                    <Lock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Firestore Membership Rules</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Access is checked at the document level via <code className="text-blue-700 font-mono">isTenantMember(tenantId)</code>. Non-members cannot read balance sheets or invoices across organizational boundaries.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Tenant-Scoped RBAC</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    A user can hold the <strong>CFO</strong> role in Entity A while acting strictly as an <strong>Observer</strong> in Entity B. Privileges dynamically adapt upon tenant switching.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
