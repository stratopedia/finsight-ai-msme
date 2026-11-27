import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import rawConfig from '../../firebase-applet-config.json';

// Resolve configuration preferring environment variables with fallback to config file
const env = (import.meta as any).env || {};
const resolvedConfig = {
  apiKey: (env.VITE_FIREBASE_API_KEY as string) || rawConfig.apiKey || '',
  authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN as string) || rawConfig.authDomain || '',
  projectId: (env.VITE_FIREBASE_PROJECT_ID as string) || rawConfig.projectId || '',
  storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET as string) || rawConfig.storageBucket || '',
  messagingSenderId: (env.VITE_FIREBASE_MESSAGING_SENDER_ID as string) || rawConfig.messagingSenderId || '',
  appId: (env.VITE_FIREBASE_APP_ID as string) || rawConfig.appId || '',
  firestoreDatabaseId: (env.VITE_FIREBASE_DATABASE_ID as string) || rawConfig.firestoreDatabaseId || '',
};

const hasValidApiKey = Boolean(resolvedConfig.apiKey && resolvedConfig.apiKey.trim().length > 10);
const hasValidProjectId = Boolean(resolvedConfig.projectId && resolvedConfig.projectId.trim().length > 0);

export const isFirebaseConfigured = hasValidApiKey && hasValidProjectId;

let app: FirebaseApp | undefined;
let auth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    app = !getApps().length ? initializeApp(resolvedConfig) : getApp();
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });

    db = resolvedConfig.firestoreDatabaseId && resolvedConfig.firestoreDatabaseId !== '(default)'
      ? getFirestore(app, resolvedConfig.firestoreDatabaseId)
      : getFirestore(app);
  } catch (err) {
    console.warn("[Firebase] Initialization error, falling back to simulated mode:", err);
    auth = null;
    googleProvider = null;
    db = null;
  }
} else {
  console.info("[Firebase] No active API key found in configuration. Operating in simulated MSME sandbox mode.");
}

export { app, auth, googleProvider, db };
export default app;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
