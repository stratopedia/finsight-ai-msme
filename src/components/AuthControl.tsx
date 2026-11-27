import React, { useState, useRef, useEffect } from 'react';
import { 
  LogIn, 
  LogOut, 
  User as UserIcon, 
  ShieldCheck, 
  Cloud, 
  CheckCircle2, 
  Sparkles,
  ChevronDown,
  Crown,
  BarChart3,
  Eye,
  ShieldAlert,
  SlidersHorizontal,
  TableProperties,
  Compass,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ROLES, AppRole } from '../lib/rbac';
import { RoleMatrixModal } from './RoleMatrixModal';
import { SignInModal } from './SignInModal';

export const AuthControl: React.FC = () => {
  const { 
    currentUser, 
    userProfile, 
    loading, 
    signInWithGoogle, 
    logout, 
    currentRole, 
    switchRole,
    startTour,
    resetTour,
    isSignInModalOpen,
    setIsSignInModalOpen
  } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isMatrixOpen, setIsMatrixOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignIn = () => {
    setIsOpen(false);
    setIsSignInModalOpen(true);
  };

  const getRoleIcon = (role: AppRole, className = "w-3.5 h-3.5") => {
    switch (role) {
      case 'cfo': return <Crown className={className} />;
      case 'analyst': return <BarChart3 className={className} />;
      case 'observer': return <Eye className={className} />;
      case 'admin': return <ShieldAlert className={className} />;
    }
  };

  const activeRoleConfig = ROLES[currentRole];

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-500 text-xs font-medium animate-pulse">
        <div className="w-4 h-4 rounded-full border-2 border-slate-400 border-t-transparent animate-spin" />
        <span>Syncing RBAC...</span>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2" ref={dropdownRef}>
        
        {/* Quick Role Switcher Pill (Always visible for testing RBAC) */}
        <div className="relative">
          <button
            id="rbac-role-pill-btn"
            onClick={() => setIsOpen(!isOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer shadow-2xs ${activeRoleConfig.color.bg} ${activeRoleConfig.color.text} ${activeRoleConfig.color.border} hover:opacity-90`}
            title="Current RBAC Role. Click to switch roles or inspect permissions."
          >
            {getRoleIcon(currentRole, "w-3.5 h-3.5")}
            <span>{activeRoleConfig.shortTitle}</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown Menu for Role Switching & Auth Profile */}
          {isOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              
              {/* Profile Header Block */}
              <div className="px-4 py-2.5 border-b border-slate-100">
                {currentUser ? (
                  <div className="flex items-center gap-3">
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.displayName || 'User'}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                        {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {currentUser.displayName || 'Enterprise User'}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono truncate">
                        {currentUser.email}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Local Simulation User</span>
                      <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                        Demo Mode
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Switch roles below to test RBAC restrictions.
                    </p>
                  </div>
                )}
              </div>

              {/* Role Selection Section */}
              <div className="px-3 py-2.5 border-b border-slate-100 space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Select Active Role
                  </span>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      setIsMatrixOpen(true);
                    }}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    <TableProperties className="w-3 h-3" />
                    <span>View Matrix</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  {(['cfo', 'analyst', 'observer', 'admin'] as AppRole[]).map((rKey) => {
                    const r = ROLES[rKey];
                    const isSelected = currentRole === rKey;

                    return (
                      <button
                        key={rKey}
                        onClick={() => {
                          switchRole(rKey);
                        }}
                        className={`w-full text-left p-2 rounded-xl text-xs transition-all flex items-center justify-between cursor-pointer border ${
                          isSelected
                            ? `${r.color.bg} ${r.color.border} ring-1 ring-blue-500/20 shadow-2xs`
                            : 'bg-slate-50/70 hover:bg-slate-100 border-transparent text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`p-1.5 rounded-lg ${r.color.bg} ${r.color.text} border ${r.color.border} shrink-0`}>
                            {getRoleIcon(rKey, "w-3.5 h-3.5")}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{r.name}</span>
                              {isSelected && (
                                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-blue-600 text-white">
                                  Active
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 truncate max-w-[190px]">
                              {r.tier}
                            </div>
                          </div>
                        </div>

                        {isSelected ? (
                          <div className="w-2 h-2 rounded-full bg-blue-600 shrink-0"></div>
                        ) : (
                          <div className="w-2 h-2 rounded-full border border-slate-300 shrink-0"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status & Cloud info */}
              <div className="px-4 py-2 text-[11px] text-slate-600 border-b border-slate-100 space-y-1">
                <div className="flex items-center justify-between text-slate-500">
                  <span>Cloud Persistence</span>
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {currentUser ? 'Firestore Synced' : 'Local Memory'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>RBAC Enforcement</span>
                  <span className="font-mono text-slate-700 font-medium">Deterministic Guard</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="px-3 pt-2 space-y-1.5">
                <button
                  id="auth-take-tour-btn"
                  onClick={() => {
                    setIsOpen(false);
                    startTour();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer border border-blue-200"
                >
                  <Compass className="w-3.5 h-3.5 text-blue-600" />
                  <span>{userProfile?.hasCompletedTour ? 'Replay Product Tour' : 'Take Product Tour'}</span>
                </button>

                <button
                  onClick={() => {
                    setIsOpen(false);
                    setIsMatrixOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer border border-slate-200"
                >
                  <TableProperties className="w-3.5 h-3.5 text-slate-500" />
                  <span>Inspect Full Permissions Matrix</span>
                </button>

                {currentUser ? (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      handleSignIn();
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign in with Google</span>
                  </button>
                )}
              </div>

            </div>
          )}
        </div>

        {/* If not logged in, show Google Sign-in button alongside role pill */}
        {!currentUser && (
          <button
            id="header-sign-in-btn"
            onClick={handleSignIn}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 hover:border-slate-400 px-3 py-1.5 rounded-full text-xs font-semibold shadow-2xs transition-all cursor-pointer group"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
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
            <span>Sign in</span>
          </button>
        )}

      </div>

      {/* Permissions Matrix Modal */}
      <RoleMatrixModal isOpen={isMatrixOpen} onClose={() => setIsMatrixOpen(false)} />

      {/* Google & Verified Authentication Modal */}
      <SignInModal isOpen={isSignInModalOpen} onClose={() => setIsSignInModalOpen(false)} />
    </>
  );
};
