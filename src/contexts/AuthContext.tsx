import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  signInWithPopup, 
  signOut as firebaseSignOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { auth, googleProvider, db } from '../lib/firebase';
import { GovernedAction, CompanyFinancialSummary } from '../types';
import { INITIAL_COMPANY_SUMMARY, INITIAL_GOVERNED_ACTIONS } from '../data/mockFinancialData';
import { AppRole, PermissionKey, hasPermission } from '../lib/rbac';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: AppRole;
  companyName: string;
  lastLoginAt?: string;
  hasCompletedTour?: boolean;
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  currentRole: AppRole;
  switchRole: (newRole: AppRole) => Promise<void>;
  can: (permission: PermissionKey) => boolean;
  signInWithGoogle: (preferredRole?: AppRole) => Promise<void>;
  signInAsDemoUser: (persona?: { email: string; displayName: string; role: AppRole }) => Promise<void>;
  logout: () => Promise<void>;
  userFinancialSummary: CompanyFinancialSummary | null;
  updateUserSummary: (updated: Partial<CompanyFinancialSummary>) => Promise<void>;
  userActions: GovernedAction[];
  saveGovernedAction: (action: GovernedAction) => Promise<void>;
  updateActionStatus: (actionId: string, status: 'approved' | 'rejected', notes?: string) => Promise<void>;
  isTourOpen: boolean;
  setIsTourOpen: (open: boolean) => void;
  startTour: () => void;
  completeTour: () => Promise<void>;
  resetTour: () => Promise<void>;
  isSignInModalOpen: boolean;
  setIsSignInModalOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentRole, setCurrentRole] = useState<AppRole>('cfo');
  const [loading, setLoading] = useState<boolean>(true);
  const [userFinancialSummary, setUserFinancialSummary] = useState<CompanyFinancialSummary | null>(null);
  const [userActions, setUserActions] = useState<GovernedAction[]>(INITIAL_GOVERNED_ACTIONS);
  const [isTourOpen, setIsTourOpen] = useState<boolean>(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState<boolean>(false);

  const can = (permission: PermissionKey): boolean => {
    return hasPermission(currentRole, permission);
  };

  const switchRole = async (newRole: AppRole) => {
    setCurrentRole(newRole);
    if (userProfile) {
      setUserProfile(prev => prev ? { ...prev, role: newRole } : null);
    }
    
    // Update local storage if active session or demo persona is saved
    const saved = localStorage.getItem('finsight_active_demo_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        parsed.role = newRole;
        localStorage.setItem('finsight_active_demo_user', JSON.stringify(parsed));
      } catch {
        // Storage access safety
      }
    }

    // Only attempt Firestore update if authenticated with Firebase Auth
    if (auth.currentUser && currentUser && auth.currentUser.uid === currentUser.uid) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, { role: newRole }, { merge: true });
      } catch (e) {
        console.warn("Could not sync role to Firestore (active in local session):", e);
      }
    }
  };

  // Helper to initialize or fetch profile in Firestore/local
  const syncUserProfile = async (
    user: User,
    preferredRole: AppRole = 'cfo',
    overrideExistingRole: boolean = false
  ) => {
    const tourCompletedKey = `finsight_tour_completed_${user.uid}`;
    const isLocalCompleted = localStorage.getItem(tourCompletedKey) === 'true';
    const isFirebaseAuthed = Boolean(auth?.currentUser && auth.currentUser.uid === user.uid);

    // If running in local demo / unauthenticated persona mode, populate local state directly
    if (!isFirebaseAuthed || !db) {
      const fallbackProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Financial Director',
        photoURL: user.photoURL,
        role: preferredRole,
        companyName: 'Nova Dynamics Industrial Components Pvt Ltd (Simulated)',
        lastLoginAt: new Date().toISOString(),
        hasCompletedTour: isLocalCompleted
      };
      setUserProfile(fallbackProfile);
      setCurrentRole(preferredRole);
      setUserFinancialSummary(INITIAL_COMPANY_SUMMARY);
      setUserActions(INITIAL_GOVERNED_ACTIONS);

      if (!isLocalCompleted) {
        setTimeout(() => {
          setIsTourOpen(true);
        }, 650);
      }
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    try {
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists()) {
        const newProfile: UserProfile = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || 'Financial Director',
          photoURL: user.photoURL,
          role: preferredRole,
          companyName: 'Nova Dynamics Industrial Components Pvt Ltd (Simulated)',
          lastLoginAt: new Date().toISOString(),
          hasCompletedTour: isLocalCompleted
        };
        await setDoc(userDocRef, newProfile);
        setUserProfile(newProfile);
        setCurrentRole(preferredRole);

        // Trigger product tour immediately for first-time sign in
        if (!isLocalCompleted) {
          setTimeout(() => {
            setIsTourOpen(true);
          }, 650);
        }

        // Initialize default financial summary in Firestore
        const summaryDocRef = doc(db, 'users', user.uid, 'financial_summaries', 'primary_summary');
        await setDoc(summaryDocRef, {
          ...INITIAL_COMPANY_SUMMARY,
          userId: user.uid,
          lastUpdated: new Date().toISOString()
        });
        setUserFinancialSummary(INITIAL_COMPANY_SUMMARY);

        // Initialize default governed actions in Firestore
        for (const act of INITIAL_GOVERNED_ACTIONS) {
          const actDocRef = doc(db, 'users', user.uid, 'governed_actions', act.id);
          await setDoc(actDocRef, { ...act, userId: user.uid });
        }
      } else {
        const data = userDoc.data() as UserProfile;
        const resolvedRole = overrideExistingRole ? preferredRole : (data.role || preferredRole);
        const updatedProfile: UserProfile = {
          ...data,
          role: resolvedRole,
          lastLoginAt: new Date().toISOString()
        };
        if (overrideExistingRole && data.role !== preferredRole) {
          await setDoc(userDocRef, { role: preferredRole, lastLoginAt: updatedProfile.lastLoginAt }, { merge: true });
        }
        setUserProfile(updatedProfile);
        setCurrentRole(resolvedRole);

        // Check if user has not yet completed the interactive walkthrough tour
        if (data.hasCompletedTour === false && !isLocalCompleted) {
          setTimeout(() => {
            setIsTourOpen(true);
          }, 650);
        }

        // Listen to summary
        const summaryDocRef = doc(db, 'users', user.uid, 'financial_summaries', 'primary_summary');
        const sumSnap = await getDoc(summaryDocRef);
        if (sumSnap.exists()) {
          setUserFinancialSummary(sumSnap.data() as CompanyFinancialSummary);
        } else {
          setUserFinancialSummary(INITIAL_COMPANY_SUMMARY);
        }
      }
    } catch (e) {
      console.warn("Firestore profile synchronization warning (falling back to local):", e);
      const fallbackProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Financial Director',
        photoURL: user.photoURL,
        role: preferredRole,
        companyName: 'Nova Dynamics Industrial Components Pvt Ltd (Simulated)',
        lastLoginAt: new Date().toISOString(),
        hasCompletedTour: isLocalCompleted
      };
      setUserProfile(fallbackProfile);
      setCurrentRole(preferredRole);
      setUserFinancialSummary(INITIAL_COMPANY_SUMMARY);
    }
  };

  useEffect(() => {
    const handleSignedOutFallback = async () => {
      const savedSession = localStorage.getItem('finsight_active_demo_user');
      if (savedSession) {
        try {
          const parsed = JSON.parse(savedSession);
          const demoUser = {
            uid: parsed.uid,
            email: parsed.email,
            displayName: parsed.displayName,
            photoURL: parsed.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(parsed.displayName || 'User')}`,
            emailVerified: true
          } as unknown as User;

          setCurrentUser(demoUser);
          await syncUserProfile(demoUser, parsed.role || 'cfo');
          return;
        } catch {
          // Fall through to unauthenticated state
        }
      }
      setCurrentUser(null);
      setUserProfile(null);
      setUserFinancialSummary(null);
      setUserActions(INITIAL_GOVERNED_ACTIONS);
    };

    if (!auth) {
      void handleSignedOutFallback().finally(() => setLoading(false));
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const pendingRole = sessionStorage.getItem('finsight_pending_google_role') as AppRole | null;
        if (pendingRole) {
          sessionStorage.removeItem('finsight_pending_google_role');
        }
        setCurrentUser(user);
        await syncUserProfile(user, pendingRole || 'cfo', Boolean(pendingRole));
      } else {
        await handleSignedOutFallback();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Listen to actions subcollection in real-time when authenticated with Firebase
  useEffect(() => {
    if (!currentUser || !auth.currentUser || auth.currentUser.uid !== currentUser.uid) {
      return;
    }

    const actionsCollRef = collection(db, 'users', currentUser.uid, 'governed_actions');
    const unsubscribe = onSnapshot(actionsCollRef, (snapshot) => {
      if (!snapshot.empty) {
        const actionsList: GovernedAction[] = [];
        snapshot.forEach((docSnap) => {
          const actData = docSnap.data() as GovernedAction;
          actionsList.push({
            ...actData,
            id: actData.id || docSnap.id
          });
        });
        setUserActions(actionsList);
      }
    }, (err) => {
      console.warn("Firestore snapshot notice:", err);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const signInWithGoogle = async (preferredRole?: AppRole) => {
    try {
      if (!auth || !googleProvider) {
        throw new Error("Firebase Auth service is unavailable.");
      }
      if (preferredRole) {
        sessionStorage.setItem('finsight_pending_google_role', preferredRole);
      }
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      sessionStorage.removeItem('finsight_pending_google_role');
      console.error("Google sign in failed:", error);
      throw error;
    }
  };

  const signInAsDemoUser = async (persona?: { email: string; displayName: string; role: AppRole }) => {
    const email = persona?.email || 'a.sheetalg@gmail.com';
    const displayName = persona?.displayName || 'Sheetal A. (CFO)';
    const role = persona?.role || 'cfo';
    const uid = 'usr_' + email.replace(/[^a-zA-Z0-9]/g, '_');

    const demoUser = {
      uid,
      email,
      displayName,
      photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}`,
      emailVerified: true
    } as unknown as User;

    localStorage.setItem('finsight_active_demo_user', JSON.stringify({
      uid,
      email,
      displayName,
      role
    }));

    setCurrentUser(demoUser);
    await syncUserProfile(demoUser, role);
  };

  const logout = async () => {
    try {
      localStorage.removeItem('finsight_active_demo_user');
      sessionStorage.removeItem('finsight_pending_google_role');
      setIsTourOpen(false);
      setCurrentUser(null);
      setUserProfile(null);
      setUserFinancialSummary(null);
      setUserActions(INITIAL_GOVERNED_ACTIONS);
      if (auth) {
        await firebaseSignOut(auth);
      }
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  const updateUserSummary = async (updated: Partial<CompanyFinancialSummary>) => {
    if (!currentUser) return;
    const merged = { ...userFinancialSummary, ...updated, lastUpdated: new Date().toISOString() };
    setUserFinancialSummary(merged as CompanyFinancialSummary);

    if (auth.currentUser && currentUser && auth.currentUser.uid === currentUser.uid) {
      try {
        const summaryDocRef = doc(db, 'users', currentUser.uid, 'financial_summaries', 'primary_summary');
        await setDoc(summaryDocRef, merged, { merge: true });
      } catch (e) {
        console.warn("Could not sync summary to Firestore:", e);
      }
    }
  };

  const saveGovernedAction = async (action: GovernedAction) => {
    if (!currentUser) return;
    setUserActions(prev => {
      const exists = prev.some(a => a.id === action.id);
      if (exists) {
        return prev.map(a => a.id === action.id ? action : a);
      }
      return [action, ...prev];
    });

    if (auth.currentUser && currentUser && auth.currentUser.uid === currentUser.uid) {
      try {
        const actDocRef = doc(db, 'users', currentUser.uid, 'governed_actions', action.id);
        await setDoc(actDocRef, { ...action, userId: currentUser.uid, timestamp: new Date().toISOString() });
      } catch (e) {
        console.warn("Could not sync action to Firestore:", e);
      }
    }
  };

  const updateActionStatus = async (actionId: string, decision: 'approved' | 'rejected', notes?: string) => {
    if (!currentUser) return;
    const updatedStatus = decision === 'approved' ? 'executed' : 'rejected';
    const auditNote = notes || (decision === 'approved' ? 'CFO Authorized' : 'Declined by User');
    const updatedAt = new Date().toISOString();

    setUserActions(prev => prev.map(a => {
      if (a.id === actionId) {
        return {
          ...a,
          status: updatedStatus,
          auditNote,
          updatedAt
        };
      }
      return a;
    }));

    if (auth.currentUser && currentUser && auth.currentUser.uid === currentUser.uid) {
      try {
        const actDocRef = doc(db, 'users', currentUser.uid, 'governed_actions', actionId);
        await setDoc(actDocRef, {
          status: updatedStatus,
          auditNote,
          updatedAt
        }, { merge: true });
      } catch (e) {
        console.warn("Could not sync action status to Firestore:", e);
      }
    }
  };

  const startTour = () => {
    setIsTourOpen(true);
  };

  const completeTour = async () => {
    setIsTourOpen(false);
    const key = currentUser ? `finsight_tour_completed_${currentUser.uid}` : 'finsight_tour_completed_guest';
    try {
      localStorage.setItem(key, 'true');
    } catch {
      // Storage access safety
    }
    setUserProfile(prev => prev ? { ...prev, hasCompletedTour: true } : null);

    if (auth.currentUser && currentUser && auth.currentUser.uid === currentUser.uid) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, { hasCompletedTour: true }, { merge: true });
      } catch (e) {
        console.warn("Could not save tour completion to Firestore (persisted locally):", e);
      }
    }
  };

  const resetTour = async () => {
    const key = currentUser ? `finsight_tour_completed_${currentUser.uid}` : 'finsight_tour_completed_guest';
    try {
      localStorage.removeItem(key);
    } catch {
      // Storage access safety
    }
    setUserProfile(prev => prev ? { ...prev, hasCompletedTour: false } : null);

    if (auth.currentUser && currentUser && auth.currentUser.uid === currentUser.uid) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, { hasCompletedTour: false }, { merge: true });
      } catch (e) {
        console.warn("Could not reset tour in Firestore (persisted locally):", e);
      }
    }
    setIsTourOpen(true);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        currentRole,
        switchRole,
        can,
        signInWithGoogle,
        signInAsDemoUser,
        logout,
        userFinancialSummary,
        updateUserSummary,
        userActions,
        saveGovernedAction,
        updateActionStatus,
        isTourOpen,
        setIsTourOpen,
        startTour,
        completeTour,
        resetTour,
        isSignInModalOpen,
        setIsSignInModalOpen
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
