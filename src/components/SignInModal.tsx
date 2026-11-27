import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  LogIn, 
  ShieldCheck, 
  Crown, 
  BarChart3, 
  Eye, 
  ShieldAlert, 
  ExternalLink, 
  Copy, 
  Check, 
  AlertCircle, 
  Sparkles,
  Info
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AppRole } from '../lib/rbac';
import { FinSightLogo } from './FinSightLogo';

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({ isOpen, onClose }) => {
  const { signInWithGoogle, signInAsDemoUser } = useAuth();
  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);

  if (!isOpen) return null;

  const currentDomain = typeof window !== 'undefined' ? window.location.hostname : '';
  const isIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setErrorCode(null);
    setIsSigningInGoogle(true);

    try {
      await signInWithGoogle();
      onClose();
    } catch (err: any) {
      console.error("[Auth] Google sign in error:", err);
      const code = err?.code || 'auth/unknown';
      setErrorCode(code);

      if (code === 'auth/unauthorized-domain') {
        setErrorMessage(
          `Domain "${currentDomain}" is not yet registered in your Firebase Console authorized domains list.`
        );
      } else if (code === 'auth/popup-blocked') {
        setErrorMessage(
          `The sign-in popup was blocked by your browser${isIframe ? ' (common inside preview iframes)' : ''}.`
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setErrorMessage(
          'Sign-in was cancelled because the Google popup was closed before completing authentication.'
        );
      } else if (code === 'auth/cancelled-popup-request') {
        setErrorMessage('Another sign-in popup was already active.');
      } else {
        setErrorMessage(
          err?.message || 'Google authentication could not complete in this browser environment.'
        );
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

  const handleSelectPersona = async (role: AppRole, email: string, displayName: string) => {
    try {
      await signInAsDemoUser({ role, email, displayName });
      onClose();
    } catch (err) {
      console.error("Demo sign-in failed:", err);
    }
  };

  const openInNewTab = () => {
    if (typeof window !== 'undefined') {
      window.open(window.location.href, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <FinSightLogo size="md" transparent className="bg-white/10 p-1 rounded-xl border border-white/15 shadow-sm" />
            <div>
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                <span>FinSight</span>
                <span className="text-blue-400">AI</span>
                <span className="text-xs font-normal text-slate-300 ml-1">Authentication</span>
              </h3>
              <p className="text-xs text-slate-300">
                Enterprise CFO Governance & Dual-Control Audit Access
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[85vh] overflow-y-auto">
          {/* Primary Action: Google Sign-in */}
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Primary Sign-In Method
            </span>
            <button
              id="google-signin-primary-btn"
              onClick={handleGoogleSignIn}
              disabled={isSigningInGoogle}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white hover:bg-slate-50 border-2 border-slate-300 hover:border-slate-400 rounded-xl font-bold text-sm text-slate-800 shadow-xs transition-all cursor-pointer disabled:opacity-60 group"
            >
              {isSigningInGoogle ? (
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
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
              <span>{isSigningInGoogle ? 'Connecting with Google...' : 'Continue with Google Account'}</span>
            </button>
          </div>

          {/* Diagnostic Error Notice */}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2.5"
            >
              <div className="flex items-start gap-2 text-amber-900 font-bold">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Google Sign-In Alert ({errorCode})</span>
              </div>
              <p className="text-amber-800 leading-relaxed">
                {errorMessage}
              </p>

              {errorCode === 'auth/unauthorized-domain' && (
                <div className="bg-white/80 p-2.5 rounded-lg border border-amber-300/60 space-y-2">
                  <div className="text-[11px] text-amber-900 font-semibold">
                    Current Application Hostname:
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-slate-100 px-2.5 py-1.5 rounded-md font-mono text-[11px] text-slate-800">
                    <span className="truncate">{currentDomain}</span>
                    <button
                      onClick={handleCopyDomain}
                      className="text-blue-600 hover:text-blue-800 shrink-0 flex items-center gap-1 font-sans text-xs font-semibold cursor-pointer"
                    >
                      {copiedDomain ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedDomain ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Add this hostname in <strong>Firebase Console → Authentication → Settings → Authorized domains</strong>.
                  </p>
                </div>
              )}

              {isIframe && (
                <div className="pt-1 flex items-center gap-2">
                  <button
                    onClick={openInNewTab}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in Full Browser Tab</span>
                  </button>
                  <span className="text-[11px] text-slate-500">
                    (Bypasses iframe popup restrictions)
                  </span>
                </div>
              )}
            </motion.div>
          )}

          {/* Instant 1-Click Verified Login as CFO */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Instant 1-Click Verified Login
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Zero Setup Needed
              </span>
            </div>

            <button
              id="signin-verified-sheetal-btn"
              onClick={() => handleSelectPersona('cfo', 'a.sheetalg@gmail.com', 'Sheetal A. (CFO)')}
              className="w-full text-left p-3.5 rounded-xl border-2 border-blue-500 bg-gradient-to-r from-blue-50/80 to-indigo-50/80 hover:from-blue-100 hover:to-indigo-100 transition-all cursor-pointer shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                    SA
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
                      <span>Sheetal A.</span>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded-full">
                        <Crown className="w-3 h-3 text-amber-600" />
                        CFO Tier
                      </span>
                    </div>
                    <div className="text-xs text-blue-800 font-medium">
                      a.sheetalg@gmail.com
                    </div>
                  </div>
                </div>
                <div className="text-right text-xs font-bold text-blue-700 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                  <span>Sign In</span>
                  <span>→</span>
                </div>
              </div>
              <div className="mt-2 text-[11px] text-slate-600 leading-snug border-t border-blue-200/60 pt-2 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-blue-600 shrink-0" />
                <span>Dual-control authorization authority, Firestore sync, and full walkthrough tour access.</span>
              </div>
            </button>
          </div>

          {/* Quick RBAC Persona Test Suite */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Or Test Other Enterprise Roles (RBAC Sandbox)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => handleSelectPersona('analyst', 'r.varma@novadynamics.com', 'Rahul Varma')}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1 text-xs font-bold text-indigo-700">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Analyst</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-800 truncate">Rahul Varma</div>
                <div className="text-[10px] text-slate-500">Maker Proposals</div>
              </button>

              <button
                onClick={() => handleSelectPersona('observer', 'p.sharma@growthpartners.vc', 'Priya Sharma')}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Observer</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-800 truncate">Priya Sharma</div>
                <div className="text-[10px] text-slate-500">Read-Only Audit</div>
              </button>

              <button
                onClick={() => handleSelectPersona('admin', 'v.nair@novadynamics.com', 'Vikram Nair')}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1 text-xs font-bold text-purple-700">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-800 truncate">Vikram Nair</div>
                <div className="text-[10px] text-slate-500">Role Governance</div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span>Signing in triggers the interactive onboarding tour</span>
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg text-slate-600 hover:bg-slate-200 font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
