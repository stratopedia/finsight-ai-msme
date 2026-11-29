import React, { useState } from 'react';
import {
  Crown,
  BarChart3,
  Eye,
  ShieldAlert,
  Check,
  Lock,
  ArrowRight,
  TableProperties,
  AlertCircle,
  Copy,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  AppRole,
  ROLES,
  PERMISSION_DESCRIPTIONS,
  PermissionKey
} from '../lib/rbac';
import { FinSightLogo } from './FinSightLogo';
import { RoleMatrixModal } from './RoleMatrixModal';

const ROLE_PERSONA_DEFAULTS: Record<
  AppRole,
  { email: string; displayName: string; scopeSummary: string }
> = {
  cfo: {
    email: 'a.sheetalg@gmail.com',
    displayName: 'Sheetal A.',
    scopeSummary: 'Approve & Execute'
  },
  analyst: {
    email: 'r.varma@novadynamics.com',
    displayName: 'Rahul Varma',
    scopeSummary: 'Modeling & Proposals'
  },
  observer: {
    email: 'p.sharma@growthpartners.vc',
    displayName: 'Priya Sharma',
    scopeSummary: 'Read-Only Audit'
  },
  admin: {
    email: 'v.nair@novadynamics.com',
    displayName: 'Vikram Nair',
    scopeSummary: 'Role & System Admin'
  }
};

const ROLE_ORDER: AppRole[] = ['cfo', 'analyst', 'observer', 'admin'];

const FEATURED_PERMISSIONS: PermissionKey[] = [
  'approve_actions',
  'execute_invoice_actions',
  'stage_actions',
  'run_simulations',
  'query_ai_cfo',
  'export_reports',
  'edit_summary_params',
  'manage_roles'
];

export const LoginPage: React.FC = () => {
  const { signInWithGoogle, signInAsDemoUser } = useAuth();

  const [selectedRole, setSelectedRole] = useState<AppRole>('cfo');
  const [displayName, setDisplayName] = useState<string>(ROLE_PERSONA_DEFAULTS.cfo.displayName);
  const [email, setEmail] = useState<string>(ROLE_PERSONA_DEFAULTS.cfo.email);
  const [hasEditedIdentity, setHasEditedIdentity] = useState<boolean>(false);

  const [isSubmittingRole, setIsSubmittingRole] = useState<boolean>(false);
  const [isSigningInGoogle, setIsSigningInGoogle] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<{ code: string; message: string } | null>(null);
  const [copiedDomain, setCopiedDomain] = useState<boolean>(false);
  const [isMatrixOpen, setIsMatrixOpen] = useState<boolean>(false);

  const activeRole = ROLES[selectedRole];
  const currentDomain = typeof window !== 'undefined' ? window.location.hostname : '';
  const currentHref = typeof window !== 'undefined' ? window.location.href : '/';
  const isIframe = typeof window !== 'undefined' && window.self !== window.top;

  const getRoleIcon = (role: AppRole, className = 'w-4 h-4') => {
    switch (role) {
      case 'cfo':
        return <Crown className={className} />;
      case 'analyst':
        return <BarChart3 className={className} />;
      case 'observer':
        return <Eye className={className} />;
      case 'admin':
        return <ShieldAlert className={className} />;
    }
  };

  const handleSelectRole = (role: AppRole) => {
    setSelectedRole(role);
    setFormError(null);
    if (!hasEditedIdentity) {
      setDisplayName(ROLE_PERSONA_DEFAULTS[role].displayName);
      setEmail(ROLE_PERSONA_DEFAULTS[role].email);
    }
  };

  const handleRoleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setGoogleError(null);

    const trimmedEmail = email.trim();
    const trimmedName = displayName.trim();

    if (!trimmedName) {
      setFormError('Please enter your name before signing in.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Please enter a valid work email address.');
      return;
    }

    setIsSubmittingRole(true);
    try {
      await signInAsDemoUser({
        role: selectedRole,
        email: trimmedEmail,
        displayName: `${trimmedName} (${activeRole.shortTitle})`
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to start session.');
    } finally {
      setIsSubmittingRole(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleError(null);
    setIsSigningInGoogle(true);

    try {
      await signInWithGoogle(selectedRole);
    } catch (err: any) {
      const code = err?.code || 'auth/unknown';
      if (code === 'auth/unauthorized-domain') {
        setGoogleError({
          code,
          message: `Domain "${currentDomain}" is not yet authorized in Firebase Console.`
        });
      } else if (code === 'auth/popup-blocked') {
        setGoogleError({
          code,
          message: `Sign-in popup was blocked${isIframe ? ' inside the preview frame' : ''}. Use RBAC sign-in above or open in a full browser tab.`
        });
      } else if (code === 'auth/popup-closed-by-user') {
        setGoogleError({
          code,
          message: 'Google sign-in popup was closed before completing authentication.'
        });
      } else {
        setGoogleError({
          code,
          message: err?.message || 'Google authentication could not complete in this environment.'
        });
      }
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  const handleCopyDomain = () => {
    if (navigator.clipboard && currentDomain) {
      navigator.clipboard.writeText(currentDomain);
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto my-auto">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Brand & Active RBAC Role Access Preview */}
          <div className="lg:col-span-5 bg-slate-900 text-slate-100 p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3.5">
                <FinSightLogo
                  size="md"
                  transparent
                  withGlow={false}
                  className="bg-white/10 p-1 rounded-xl border border-white/15"
                />
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-white">
                    FinSight <span className="text-blue-400">AI</span>
                  </h1>
                  <p className="text-xs text-slate-400">
                    Financial Decision Intelligence for MSMEs
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-6 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>Selected RBAC Role</span>
                  <span className="font-mono text-slate-300">{activeRole.tier}</span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="text-blue-400">{getRoleIcon(selectedRole, 'w-5 h-5')}</span>
                    <span>{activeRole.name}</span>
                  </h2>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {activeRole.description}
                  </p>
                </div>
              </div>

              {/* Role Permission Preview */}
              <div className="border-t border-slate-800 pt-5 space-y-2.5">
                <div className="text-xs font-semibold text-slate-400">
                  Access Permissions for {activeRole.shortTitle}
                </div>
                <ul className="space-y-2">
                  {FEATURED_PERMISSIONS.map((permKey) => {
                    const allowed = activeRole.permissions[permKey];
                    const info = PERMISSION_DESCRIPTIONS[permKey];
                    return (
                      <li
                        key={permKey}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <span className={allowed ? 'text-slate-200' : 'text-slate-500'}>
                          {info.title}
                        </span>
                        {allowed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-medium shrink-0">
                            <Check className="w-3.5 h-3.5" />
                            <span>Allowed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 shrink-0">
                            <Lock className="w-3 h-3" />
                            <span>Restricted</span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-5 flex items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">
                Tenant-isolated · Audit-logged
              </span>
              <button
                type="button"
                onClick={() => setIsMatrixOpen(true)}
                className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <TableProperties className="w-3.5 h-3.5" />
                <span>Compare All Roles</span>
              </button>
            </div>
          </div>

          {/* Right Panel: RBAC Sign-In Form */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Sign in to your workspace
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Choose an access role below to enter FinSight AI with enforced RBAC permissions.
                </p>
              </div>

              <form onSubmit={handleRoleSignIn} className="space-y-5">
                {/* Step 1: Role Selection */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-semibold text-slate-700">
                      1. Select Access Role
                    </label>
                    <span className="text-slate-500">4 Governance Tiers</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ROLE_ORDER.map((rKey) => {
                      const roleCfg = ROLES[rKey];
                      const isSelected = selectedRole === rKey;
                      const defaults = ROLE_PERSONA_DEFAULTS[rKey];

                      return (
                        <button
                          key={rKey}
                          type="button"
                          id={`login-role-${rKey}`}
                          onClick={() => handleSelectRole(rKey)}
                          className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/15'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                          }`}
                        >
                          <span
                            className={`p-1.5 rounded-lg border shrink-0 ${
                              isSelected
                                ? 'bg-blue-600 text-white border-blue-600'
                                : `${roleCfg.color.bg} ${roleCfg.color.text} ${roleCfg.color.border}`
                            }`}
                          >
                            {getRoleIcon(rKey, 'w-4 h-4')}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-slate-900 leading-snug">
                              {roleCfg.shortTitle}
                            </span>
                            <span className="block text-xs text-slate-500 truncate mt-0.5">
                              {defaults.scopeSummary}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Account Identity */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      2. User Identity
                    </span>
                    {hasEditedIdentity && (
                      <button
                        type="button"
                        onClick={() => {
                          setHasEditedIdentity(false);
                          setDisplayName(ROLE_PERSONA_DEFAULTS[selectedRole].displayName);
                          setEmail(ROLE_PERSONA_DEFAULTS[selectedRole].email);
                        }}
                        className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
                      >
                        Reset to role default
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="login-name-input"
                      className="block text-xs font-medium text-slate-600 mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="login-name-input"
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        setHasEditedIdentity(true);
                        setFormError(null);
                      }}
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-email-input"
                      className="block text-xs font-medium text-slate-600 mb-1"
                    >
                      Work Email
                    </label>
                    <input
                      id="login-email-input"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setHasEditedIdentity(true);
                        setFormError(null);
                      }}
                      placeholder="name@company.com"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                  </div>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Primary RBAC Sign-In Action */}
                <button
                  id="login-submit-btn"
                  type="submit"
                  disabled={isSubmittingRole || isSigningInGoogle}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <span>
                    {isSubmittingRole
                      ? 'Signing in...'
                      : `Sign in as ${activeRole.shortTitle}`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Divider */}
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="px-3 text-xs text-slate-400">or</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              {/* Secondary Google SSO with Selected Role */}
              <button
                id="login-google-btn"
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningInGoogle || isSubmittingRole}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 rounded-xl font-semibold text-sm text-slate-800 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {isSigningInGoogle ? (
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                )}
                <span>
                  {isSigningInGoogle
                    ? 'Connecting with Google...'
                    : `Continue with Google (${activeRole.shortTitle})`}
                </span>
              </button>

              {googleError && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2 text-amber-900">
                  <div className="flex items-start gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>Google Sign-In Notice ({googleError.code})</span>
                  </div>
                  <p className="text-amber-800 leading-relaxed">{googleError.message}</p>

                  {googleError.code === 'auth/unauthorized-domain' && currentDomain && (
                    <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-amber-200 font-mono text-[11px] text-slate-800">
                      <span className="truncate">{currentDomain}</span>
                      <button
                        type="button"
                        onClick={handleCopyDomain}
                        className="text-blue-600 hover:text-blue-800 shrink-0 inline-flex items-center gap-1 font-sans text-xs font-semibold cursor-pointer"
                      >
                        {copiedDomain ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedDomain ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}

                  {isIframe && (
                    <a
                      href={currentHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-blue-700 hover:text-blue-800 font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open app in full browser tab</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Footer */}
      <footer className="max-w-5xl w-full mx-auto pt-6 text-center text-xs text-slate-500">
        FinSight AI · See the risk · Simulate the future · Make the decision
      </footer>

      <RoleMatrixModal isOpen={isMatrixOpen} onClose={() => setIsMatrixOpen(false)} />
    </div>
  );
};
