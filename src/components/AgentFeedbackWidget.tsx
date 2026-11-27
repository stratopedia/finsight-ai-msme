import React, { useState } from 'react';
import { 
  ThumbsUp, 
  ThumbsDown, 
  Check, 
  Sparkles, 
  MessageSquare, 
  Database,
  Tag,
  X,
  Loader2
} from 'lucide-react';
import { AgentChatMessage, AgentFeedback } from '../types';
import { submitAgentFeedback } from '../lib/agentFeedbackService';

interface AgentFeedbackWidgetProps {
  message: AgentChatMessage;
  userId: string;
  userEmail?: string | null;
  tenantId?: string;
  initialFeedback?: AgentFeedback;
  onFeedbackChange?: (feedback: AgentFeedback) => void;
}

const HELPFUL_TAGS = [
  'Accurate Diagnosis',
  'Actionable Proposal',
  'Precise Numbers',
  'Identified Root Cause',
];

const UNHELPFUL_TAGS = [
  'Inaccurate Numbers',
  'Too Generic',
  'Unrealistic Remedy',
  'Missing Context',
];

export const AgentFeedbackWidget: React.FC<AgentFeedbackWidgetProps> = ({
  message,
  userId,
  userEmail,
  tenantId,
  initialFeedback,
  onFeedbackChange
}) => {
  const [feedback, setFeedback] = useState<AgentFeedback | undefined>(initialFeedback);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDetailBox, setShowDetailBox] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string>(initialFeedback?.feedbackTag || '');
  const [noteText, setNoteText] = useState<string>(initialFeedback?.feedbackNote || '');
  const [justSaved, setJustSaved] = useState(false);

  const handleRate = async (rating: 'helpful' | 'unhelpful') => {
    setIsSubmitting(true);
    try {
      const saved = await submitAgentFeedback({
        messageId: message.id,
        userId: userId || 'demo-user',
        userEmail: userEmail || null,
        tenantId: tenantId || 'nova-dynamics',
        rating,
        feedbackTag: selectedTag,
        feedbackNote: noteText,
        agentSuggestionSnippet: message.content.slice(0, 300),
        proposedActionId: message.proposedAction?.id,
        model: 'gemini-3.8-flash'
      });
      setFeedback(saved);
      onFeedbackChange?.(saved);
      setShowDetailBox(true);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 3000);
    } catch (err) {
      console.warn('[Feedback] Error saving feedback:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDetails = async () => {
    if (!feedback) return;
    setIsSubmitting(true);
    try {
      const updated = await submitAgentFeedback({
        messageId: message.id,
        userId: userId || 'demo-user',
        userEmail: userEmail || null,
        tenantId: tenantId || 'nova-dynamics',
        rating: feedback.rating,
        feedbackTag: selectedTag,
        feedbackNote: noteText,
        agentSuggestionSnippet: message.content.slice(0, 300),
        proposedActionId: message.proposedAction?.id,
        model: 'gemini-3.8-flash'
      });
      setFeedback(updated);
      onFeedbackChange?.(updated);
      setShowDetailBox(false);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 3000);
    } catch (err) {
      console.warn('[Feedback] Error saving feedback details:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-3 pt-2.5 border-t border-slate-100">
      {/* Primary Rating Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500/80" />
            <span>Did this help?</span>
          </span>

          <div className="inline-flex items-center rounded-lg border border-slate-200/90 bg-slate-50/80 p-0.5 shadow-2xs">
            {/* Helpful / Thumbs Up */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleRate('helpful')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                feedback?.rating === 'helpful'
                  ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-white'
              }`}
              title="Helpful suggestion"
            >
              <ThumbsUp className="w-3 h-3" />
              <span>Yes</span>
            </button>

            {/* Unhelpful / Thumbs Down */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleRate('unhelpful')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                feedback?.rating === 'unhelpful'
                  ? 'bg-rose-600 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-rose-700 hover:bg-white'
              }`}
              title="Needs improvement"
            >
              <ThumbsDown className="w-3 h-3" />
              <span>No</span>
            </button>
          </div>

          {isSubmitting && (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
          )}

          {justSaved && !isSubmitting && (
            <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 animate-fade-in">
              <Check className="w-3 h-3 text-emerald-600" />
              <span>Recorded in Firestore</span>
            </span>
          )}
        </div>

        {/* Firestore Model Refinement Indicator & Detail Toggle */}
        <div className="flex items-center gap-2">
          {feedback && (
            <button
              type="button"
              onClick={() => setShowDetailBox(!showDetailBox)}
              className="text-[10px] text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 underline underline-offset-2 cursor-pointer"
            >
              <MessageSquare className="w-2.5 h-2.5" />
              <span>{showDetailBox ? 'Close details' : feedback.feedbackNote ? 'Edit note' : 'Add details'}</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-1 text-[10px] text-slate-400 font-mono">
            <Database className="w-2.5 h-2.5 text-blue-500" />
            <span>RLHF Refinement</span>
          </div>
        </div>
      </div>

      {/* Expanded Details / Tags / Notes Drawer */}
      {feedback && showDetailBox && (
        <div className="mt-2.5 p-2.5 bg-slate-50/90 rounded-xl border border-slate-200/80 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Tag className="w-3 h-3 text-blue-600" />
              <span>{feedback.rating === 'helpful' ? 'What worked well?' : 'What could be improved?'}</span>
            </span>
            <button
              type="button"
              onClick={() => setShowDetailBox(false)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Preset Tag Chips */}
          <div className="flex flex-wrap gap-1.5">
            {(feedback.rating === 'helpful' ? HELPFUL_TAGS : UNHELPFUL_TAGS).map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(isSelected ? '' : tag)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-100 text-blue-800 border-blue-300 font-semibold'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {/* Optional Note Field */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Optional comment for autonomous policy tuning..."
              className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              maxLength={250}
            />
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSaveDetails}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
