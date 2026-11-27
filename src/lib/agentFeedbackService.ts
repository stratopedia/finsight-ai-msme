import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { db, auth, isFirebaseConfigured, handleFirestoreError, OperationType } from './firebase';
import { AgentFeedback } from '../types';

const LOCAL_STORAGE_KEY = 'finsight_agent_feedback_cache_v1';

/**
 * Reads local cached feedback entries
 */
export function getLocalCachedFeedback(): Record<string, AgentFeedback> {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('[Feedback] Could not read local feedback cache:', err);
  }
  return {};
}

/**
 * Writes feedback entry to local cache
 */
function updateLocalCachedFeedback(feedback: AgentFeedback) {
  try {
    const cache = getLocalCachedFeedback();
    cache[feedback.messageId] = feedback;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cache));
  } catch (err) {
    console.warn('[Feedback] Could not write to local feedback cache:', err);
  }
}

export interface SubmitFeedbackParams {
  messageId: string;
  userId: string;
  userEmail?: string | null;
  tenantId?: string;
  rating: 'helpful' | 'unhelpful';
  feedbackTag?: string;
  feedbackNote?: string;
  agentSuggestionSnippet: string;
  proposedActionId?: string;
  model?: string;
}

/**
 * Stores agent suggestion feedback in Firestore for model refinement
 */
export async function submitAgentFeedback(params: SubmitFeedbackParams): Promise<AgentFeedback> {
  const feedbackId = `fb-${Date.now()}-${params.messageId.replace(/[^a-zA-Z0-9]/g, '').slice(-8)}`;
  const timestamp = new Date().toISOString();

  const effectiveUserId = auth?.currentUser?.uid || params.userId || 'demo-cfo-user';
  const effectiveEmail = auth?.currentUser?.email || params.userEmail || null;

  const feedbackData: AgentFeedback = {
    id: feedbackId,
    messageId: params.messageId,
    userId: effectiveUserId,
    userEmail: effectiveEmail,
    tenantId: params.tenantId || 'nova-dynamics',
    rating: params.rating,
    feedbackTag: params.feedbackTag || '',
    feedbackNote: params.feedbackNote?.trim() || '',
    agentSuggestionSnippet: params.agentSuggestionSnippet.slice(0, 500),
    proposedActionId: params.proposedActionId || '',
    model: params.model || 'gemini-3.8-flash',
    createdAt: timestamp,
  };

  // 1. Instantly update local cache for zero-latency UI
  updateLocalCachedFeedback(feedbackData);

  // 2. Persist to Firestore if available
  if (db && isFirebaseConfigured) {
    const targetPath = `agent_feedback/${feedbackId}`;
    try {
      const globalFeedbackRef = doc(db, 'agent_feedback', feedbackId);
      await setDoc(globalFeedbackRef, feedbackData);
    } catch (err) {
      console.warn('[Feedback] Firestore global write notice:', err);
      // Attempt user-scoped write as fallback
      if (params.userId && auth?.currentUser?.uid === params.userId) {
        const userScopedPath = `users/${params.userId}/agent_feedback/${feedbackId}`;
        try {
          const userFeedbackRef = doc(db, 'users', params.userId, 'agent_feedback', feedbackId);
          await setDoc(userFeedbackRef, feedbackData);
        } catch (subErr) {
          handleFirestoreError(subErr, OperationType.CREATE, userScopedPath);
        }
      } else {
        handleFirestoreError(err, OperationType.CREATE, targetPath);
      }
    }
  }

  return feedbackData;
}

/**
 * Loads recent feedbacks from Firestore for model telemetry and display
 */
export async function loadRecentAgentFeedbacks(limitCount: number = 20): Promise<AgentFeedback[]> {
  const localItems = Object.values(getLocalCachedFeedback());

  if (!db || !isFirebaseConfigured) {
    return localItems.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  try {
    const feedbackColl = collection(db, 'agent_feedback');
    const q = query(feedbackColl, limit(limitCount));
    const snapshot = await getDocs(q);
    const firestoreItems: AgentFeedback[] = [];
    snapshot.forEach(docSnap => {
      firestoreItems.push(docSnap.data() as AgentFeedback);
    });

    // Merge unique by id
    const merged = new Map<string, AgentFeedback>();
    localItems.forEach(item => merged.set(item.id, item));
    firestoreItems.forEach(item => merged.set(item.id, item));

    return Array.from(merged.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (err) {
    console.warn('[Feedback] Could not fetch remote feedbacks, falling back to local:', err);
    return localItems;
  }
}
