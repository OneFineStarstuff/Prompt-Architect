import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  X,
  ArrowRight,
  Check,
  Wand2,
  ShieldCheck,
  Play,
} from 'lucide-react';
import { Persona } from '../../types';
import { logComplianceInteraction } from '../../utils/complianceAuditLogger';
import { useToast } from './Toast';

export interface PromptFeedbackSuggestion {
  id: string;
  dimension: 'Clarity' | 'Context' | 'Constraints' | string;
  title: string;
  issue: string;
  suggestion: string;
  patchBlock: string;
  prepend: boolean;
}

interface PromptFeedbackResult {
  clarityScore: number;
  contextScore: number;
  overallAssessment: string;
  suggestions: PromptFeedbackSuggestion[];
  model: string;
}

interface PromptFeedbackGateModalProps {
  isOpen: boolean;
  promptText: string;
  templateName?: string;
  activePersona?: Persona | null;
  linkedRagCount?: number;
  actionLabel: string;
  onClose: () => void;
  onProceedWithPrompt: (updatedPrompt: string, appliedTitles: string[]) => void;
}

export const PromptFeedbackGateModal: React.FC<PromptFeedbackGateModalProps> = ({
  isOpen,
  promptText,
  templateName = 'Active Prompt Draft',
  activePersona,
  linkedRagCount = 0,
  actionLabel,
  onClose,
  onProceedWithPrompt,
}) => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<PromptFeedbackResult | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !promptText.trim()) return;
    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);
    setSelectedIds([]);

    void (async () => {
      try {
        const res = await fetch('/api/prompt-feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            promptText,
            activePersona: activePersona?.name || '',
            templateName,
            linkedRagCount,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Failed to evaluate prompt clarity & context.');
        }
        if (cancelled) return;
        setFeedback(data as PromptFeedbackResult);
        logComplianceInteraction({
          page: 'PromptArchitect',
          action: 'AI_FEEDBACK_GATE_EVALUATED',
          target: templateName,
          actor: activePersona?.name || 'Lead Prompt Architect',
          details: `Pre-execution clarity (${data.clarityScore}/100) & context (${data.contextScore}/100) evaluation via ${data.model}.`,
        });
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to evaluate prompt feedback.';
        setErrorMsg(msg);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, promptText, activePersona?.name, templateName, linkedRagCount]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleSuggestion = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applySuggestionsToPrompt = (chosenIds: string[]): { nextText: string; titles: string[] } => {
    if (!feedback || chosenIds.length === 0) {
      return { nextText: promptText, titles: [] };
    }
    let nextText = promptText;
    const titles: string[] = [];
    feedback.suggestions.forEach((sug) => {
      if (!chosenIds.includes(sug.id)) return;
      titles.push(sug.title);
      const block = sug.patchBlock.trim();
      if (!block) return;
      if (nextText.includes(block)) return;
      if (sug.prepend) {
        nextText = `${block}\n\n${nextText.trimStart()}`;
      } else {
        nextText = `${nextText.trimEnd()}\n\n${block}`;
      }
    });
    return { nextText, titles };
  };

  const handleApplyAndContinue = (idsToApply: string[]) => {
    const { nextText, titles } = applySuggestionsToPrompt(idsToApply);
    if (titles.length > 0) {
      addToast(`Applied ${titles.length} AI clarity/context refinement(s) before execution.`, 'success');
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'AI_FEEDBACK_REFINEMENTS_APPLIED',
        target: templateName,
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Applied suggestions: ${titles.join('; ')}.`,
      });
    }
    onProceedWithPrompt(nextText, titles);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-800/80 text-cyan-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-100 truncate">
                Pre-Execution AI Feedback &amp; Clarity Evaluation
              </h3>
              <p className="text-[11px] font-mono text-slate-400 truncate">
                Evaluating clarity and context for &quot;{templateName}&quot; before {actionLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close AI feedback modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-300">
              <Loader2 className="w-7 h-7 animate-spin text-cyan-400" />
              <div className="text-xs font-mono text-center">
                AI reviewer is evaluating prompt clarity, context completeness, and structural constraints…
              </div>
            </div>
          ) : errorMsg ? (
            <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-800 text-xs text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold">Evaluation Service Unavailable</div>
                <p className="text-rose-200/80">{errorMsg}</p>
              </div>
            </div>
          ) : feedback ? (
            <>
              {/* Score Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Clarity Score</div>
                  <div
                    className={`text-lg font-bold font-mono tabular-nums ${
                      feedback.clarityScore >= 80
                        ? 'text-emerald-400'
                        : feedback.clarityScore >= 65
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {feedback.clarityScore}/100
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Context Completeness</div>
                  <div
                    className={`text-lg font-bold font-mono tabular-nums ${
                      feedback.contextScore >= 80
                        ? 'text-cyan-300'
                        : feedback.contextScore >= 65
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {feedback.contextScore}/100
                  </div>
                </div>
                <div className="sm:col-span-1 flex items-center justify-end text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{feedback.model}</span>
                  </span>
                </div>
                <p className="sm:col-span-3 text-xs text-slate-300 leading-relaxed border-t border-slate-800/80 pt-2">
                  {feedback.overallAssessment}
                </p>
              </div>

              {/* 3 Specific Refinement Suggestions */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>3 Specific Refinement Suggestions</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIds(
                        selectedIds.length === feedback.suggestions.length
                          ? []
                          : feedback.suggestions.map((s) => s.id)
                      )
                    }
                    className="text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                  >
                    {selectedIds.length === feedback.suggestions.length ? 'Clear Selection' : 'Select All 3'}
                  </button>
                </div>

                {feedback.suggestions.map((sug, idx) => {
                  const isSelected = selectedIds.includes(sug.id);
                  return (
                    <div
                      key={sug.id}
                      onClick={() => toggleSuggestion(sug.id)}
                      className={`p-3.5 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                        isSelected
                          ? 'bg-indigo-950/35 border-indigo-500/80'
                          : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-indigo-600 border-indigo-500 text-white'
                                : 'bg-slate-900 border-slate-700'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-100 flex items-center gap-2 flex-wrap">
                              <span className="text-cyan-400 font-mono">#{idx + 1}</span>
                              <span>{sug.title}</span>
                              <span className="text-[10px] font-mono uppercase text-amber-300">
                                · {sug.dimension}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1">
                              <strong className="text-slate-300">Finding:</strong> {sug.issue}
                            </p>
                            <p className="text-xs text-emerald-300/95 mt-1">
                              <strong className="text-emerald-200">Recommendation:</strong> {sug.suggestion}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApplyAndContinue([sug.id]);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-[11px] font-mono font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Apply &amp; Run
                        </button>
                      </div>

                      <pre className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300 whitespace-pre-wrap overflow-x-auto">
                        {sug.prepend ? '[Prepend] ' : '[Append] '}
                        {sug.patchBlock.trim()}
                      </pre>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              disabled={loading}
              onClick={() => onProceedWithPrompt(promptText, [])}
              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 text-slate-300" />
              <span>Proceed Without Changes</span>
            </button>

            {feedback && (
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  handleApplyAndContinue(
                    selectedIds.length > 0
                      ? selectedIds
                      : feedback.suggestions.map((s) => s.id)
                  )
                }
                className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {selectedIds.length > 0
                    ? `Apply Selected (${selectedIds.length}) & Continue`
                    : 'Apply All 3 Refinements & Continue'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
