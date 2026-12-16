import React, { useEffect, useState } from 'react';
import {
  X,
  MessageSquarePlus,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Check,
  Copy,
  BookmarkPlus,
  Sparkles,
  UserCheck,
  SlidersHorizontal,
  ShieldAlert,
  RotateCcw,
} from 'lucide-react';
import { Persona } from '../../types';
import {
  SavedRefinedPrompt,
  REFINED_PROMPT_CATEGORIES,
  inferRefinedPromptCategory,
} from '../../utils/refinedPromptLibrary';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import { logComplianceInteraction } from '../../utils/complianceAuditLogger';
import { useToast } from './Toast';

interface ClarifyingQuestion {
  id: string;
  dimension: 'persona' | 'tone' | 'constraints' | string;
  label: string;
  question: string;
  suggestedAnswers: string[];
  placeholder: string;
}

interface SynthesisResult {
  refinedPrompt: string;
  suggestedTitle: string;
  suggestedUseCase: string;
  suggestedTags: string[];
  improvements: string[];
}

interface PromptClarifyOptimizerModalProps {
  isOpen: boolean;
  initialPrompt: string;
  activePersona?: Persona | null;
  targetAudience?: string;
  onClose: () => void;
  onApplyToEditor: (refinedPrompt: string, note: string, initialIdea: string) => void;
  onSaveToRefinedLibrary?: (
    entry: Omit<SavedRefinedPrompt, 'id' | 'createdAtUTC' | 'updatedAtUTC'>
  ) => void;
}

export const PromptClarifyOptimizerModal: React.FC<PromptClarifyOptimizerModalProps> = ({
  isOpen,
  initialPrompt,
  activePersona,
  targetAudience = 'Technical & Regulatory Stakeholders',
  onClose,
  onApplyToEditor,
  onSaveToRefinedLibrary,
}) => {
  const { addToast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [ideaDraft, setIdeaDraft] = useState(initialPrompt || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [understandingSummary, setUnderstandingSummary] = useState('');
  const [questions, setQuestions] = useState<ClarifyingQuestion[]>([]);
  const [answers, setAnswers] = useState<{
    persona: string;
    tone: string;
    constraints: string;
  }>({
    persona: activePersona?.name || '',
    tone: activePersona?.tone || '',
    constraints: '',
  });
  const [synthesis, setSynthesis] = useState<SynthesisResult | null>(null);
  const [saveTitle, setSaveTitle] = useState('');
  const [saveCategory, setSaveCategory] = useState<string>('AI Governance');
  const [saveUseCase, setSaveUseCase] = useState('');
  const [saveTags, setSaveTags] = useState('');
  const [copied, setCopied] = useState(false);

  const runQuestionGeneration = async (promptSource: string) => {
    const source = promptSource.trim();
    if (!source) {
      setStep(1);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const resp = await fetch('/api/prompt-clarify-refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'questions',
          initialIdea: source,
          activePersona: activePersona ? `${activePersona.name} (${activePersona.tone})` : '',
          targetAudience,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || `HTTP ${resp.status}`);
      }
      setUnderstandingSummary(data.understandingSummary || '');
      const rawQuestions: ClarifyingQuestion[] = Array.isArray(data.questions)
        ? data.questions
        : [];
      const fallbackSlots: ClarifyingQuestion[] = [
        {
          id: 'q_persona',
          dimension: 'persona',
          label: 'Persona & Authority',
          question: 'Which expert role or authoritative perspective should the system prompt adopt?',
          suggestedAnswers: [
            activePersona?.name || 'Principal AI Governance Architect',
            'Senior DevSecOps & Regulatory Auditor',
            'Executive Risk Committee Advisor',
            'Domain Systems Specialist',
          ],
          placeholder: 'e.g., Principal EU AI Act Conformity Assessor',
        },
        {
          id: 'q_tone',
          dimension: 'tone',
          label: 'Tone & Register',
          question: 'What communication style, clarity, and formality level best fit the audience?',
          suggestedAnswers: [
            activePersona?.tone || 'Formal, regulator-ready, and concise',
            'Forensic engineering specification',
            'Executive board briefing',
            'Clear, analytical, zero-filler prose',
          ],
          placeholder: 'e.g., Authoritative, objective, deterministic',
        },
        {
          id: 'q_constraints',
          dimension: 'constraints',
          label: 'Scope & Specific Constraints',
          question: 'What output format, length bounds, or compliance guardrails must be enforced?',
          suggestedAnswers: [
            'Structured Markdown dossier + explicit citations',
            'Strict JSON schema with zero ungrounded metrics',
            'Preserve {{variables}} and sandbox untrusted inputs',
            'Include Negative Constraints & Assumptions sections',
          ],
          placeholder: 'e.g., Under 500 words, cite control IDs, preserve {{variables}}',
        },
      ];
      const nextQuestions: ClarifyingQuestion[] = fallbackSlots.map((slot, idx) => {
        const match =
          rawQuestions.find(
            (q) => String(q?.dimension || '').toLowerCase() === slot.dimension
          ) || rawQuestions[idx];
        return match && match.question
          ? {
              ...slot,
              ...match,
              dimension: slot.dimension,
              suggestedAnswers:
                Array.isArray(match.suggestedAnswers) && match.suggestedAnswers.length > 0
                  ? match.suggestedAnswers.slice(0, 4)
                  : slot.suggestedAnswers,
            }
          : slot;
      });
      setQuestions(nextQuestions);
      setStep(2);
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'MODAL_3Q_QUESTIONS_GENERATED',
        target: activePersona?.name || '3-Question Optimizer Modal',
        actor: activePersona?.name || 'Prompt Architect',
        details: `Modal analyzed initial user prompt (${source.length} chars) and generated 3 questions (persona, tone, constraints).`,
      });
    } catch (err: any) {
      const msg = err?.message || 'Unable to generate 3 clarifying questions.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setIdeaDraft(initialPrompt || '');
    setSynthesis(null);
    setErrorMsg(null);
    setCopied(false);
    setAnswers({
      persona: activePersona?.name || '',
      tone: activePersona?.tone || '',
      constraints: '',
    });
    if (initialPrompt && initialPrompt.trim().length > 0) {
      void runQuestionGeneration(initialPrompt);
    } else {
      setStep(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSynthesize = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const resp = await fetch('/api/prompt-clarify-refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'synthesize',
          initialIdea: ideaDraft,
          answers,
          activePersona: activePersona ? `${activePersona.name} (${activePersona.tone})` : '',
          targetAudience,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || `HTTP ${resp.status}`);
      }
      const result: SynthesisResult = {
        refinedPrompt: data.refinedPrompt,
        suggestedTitle: data.suggestedTitle || 'Optimized System Prompt',
        suggestedUseCase: data.suggestedUseCase || 'Structured production prompt execution',
        suggestedTags: Array.isArray(data.suggestedTags) ? data.suggestedTags : ['optimized', '3q-modal'],
        improvements: Array.isArray(data.improvements) ? data.improvements : [],
      };
      setSynthesis(result);
      setSaveTitle(result.suggestedTitle);
      setSaveUseCase(result.suggestedUseCase);
      setSaveTags(result.suggestedTags.join(', '));
      setSaveCategory(
        inferRefinedPromptCategory({
          title: result.suggestedTitle,
          intendedUseCase: result.suggestedUseCase,
          tags: result.suggestedTags,
        })
      );
      setStep(3);
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'MODAL_3Q_SYNTHESIZED',
        target: result.suggestedTitle,
        actor: activePersona?.name || 'Prompt Architect',
        details: 'Synthesized optimized system prompt from interactive modal 3-question flow.',
      });
    } catch (err: any) {
      const msg = err?.message || 'Failed to synthesize optimized system prompt.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!synthesis) return;
    try {
      await navigator.clipboard.writeText(synthesis.refinedPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      addToast('Copied optimized system prompt to clipboard.', 'success');
    } catch {
      addToast('Clipboard write permission denied.', 'error');
    }
  };

  const handleSave = () => {
    if (!synthesis || !onSaveToRefinedLibrary) return;
    const tags = saveTags
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/\s+/g, '-'))
      .filter(Boolean);
    const safety = Math.round(evaluatePromptSafety(synthesis.refinedPrompt).safetyScore);
    const resolvedTitle = saveTitle.trim() || synthesis.suggestedTitle;
    onSaveToRefinedLibrary({
      title: resolvedTitle,
      category: saveCategory,
      promptText: synthesis.refinedPrompt,
      tags: tags.length > 0 ? Array.from(new Set(tags)) : ['optimized'],
      intendedUseCase: saveUseCase.trim() || synthesis.suggestedUseCase,
      persona: answers.persona.trim() || undefined,
      tone: answers.tone.trim() || undefined,
      constraints: answers.constraints.trim() || undefined,
      sourceMode: 'iterative-3q',
      safetyScore: safety,
    });
    logComplianceInteraction({
      page: 'PromptArchitect',
      action: 'MODAL_3Q_SAVED_LIBRARY',
      target: resolvedTitle,
      actor: activePersona?.name || 'Prompt Architect',
      details: `Saved modal-optimized prompt (${saveCategory}) to library.`,
    });
    addToast(`Saved "${resolvedTitle}" (${saveCategory}) to Refined Prompt Library.`, 'success');
  };

  const getDimMeta = (dim: string) => {
    const lower = dim.toLowerCase();
    if (lower === 'persona') {
      return { key: 'persona' as const, icon: UserCheck, color: 'text-cyan-300', border: 'border-cyan-800/70' };
    }
    if (lower === 'tone') {
      return { key: 'tone' as const, icon: Sparkles, color: 'text-indigo-300', border: 'border-indigo-800/70' };
    }
    return { key: 'constraints' as const, icon: SlidersHorizontal, color: 'text-emerald-300', border: 'border-emerald-800/70' };
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clarify-optimizer-modal-title"
    >
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageSquarePlus className="w-5 h-5 text-indigo-400 shrink-0" />
            <div className="min-w-0">
              <h3
                id="clarify-optimizer-modal-title"
                className="text-sm font-bold text-slate-100 font-sans truncate"
              >
                Interactive 3-Question System Prompt Optimizer
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                Refine persona, tone, and specific constraints before generating the optimized system prompt.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono">
              {[
                { num: 1, label: '1. Input' },
                { num: 2, label: '2. 3 Questions' },
                { num: 3, label: '3. Optimized Prompt' },
              ].map((s) => (
                <span
                  key={s.num}
                  className={`px-2 py-0.5 rounded border whitespace-nowrap ${
                    step === s.num
                      ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                      : step > s.num
                      ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  {s.label}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Close optimizer modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-700 text-xs font-mono text-rose-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {loading && step !== 2 && step !== 3 && (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-xs font-mono text-slate-300">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
              <span>Analyzing initial prompt and formulating 3 clarifying questions...</span>
            </div>
          )}

          {!loading && step === 1 && (
            <div className="space-y-3">
              <label className="block text-xs font-mono text-slate-300">
                Initial User Prompt / Rough Draft (supports {'{{variables}}'}):
              </label>
              <textarea
                value={ideaDraft}
                onChange={(e) => setIdeaDraft(e.target.value)}
                rows={5}
                placeholder="Enter your initial system prompt or goal..."
                className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-slate-100 outline-none focus:border-indigo-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono cursor-pointer whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void runQuestionGeneration(ideaDraft)}
                  disabled={!ideaDraft.trim()}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Ask 3 Clarifying Questions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {understandingSummary && (
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
                  <strong className="text-indigo-300">Prompt Intent Summary:</strong> {understandingSummary}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {questions.map((q, index) => {
                  const meta = getDimMeta(q.dimension);
                  const Icon = meta.icon;
                  const val = answers[meta.key];
                  return (
                    <div
                      key={q.id || index}
                      className={`p-3.5 rounded-xl bg-slate-950 border ${meta.border} flex flex-col justify-between gap-3`}
                    >
                      <div className="space-y-2">
                        <div className={`text-xs font-mono font-bold flex items-center gap-1.5 ${meta.color}`}>
                          <Icon className="w-4 h-4" />
                          <span>
                            Q{index + 1}. {q.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed">{q.question}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {q.suggestedAnswers.map((option, optIdx) => (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [meta.key]: option,
                                }))
                              }
                              className={`px-2 py-1 rounded text-[10px] font-mono text-left border cursor-pointer transition-colors ${
                                val === option
                                  ? 'bg-indigo-600 border-indigo-400 text-white font-bold'
                                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={val}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [meta.key]: e.target.value,
                          }))
                        }
                        placeholder={q.placeholder || `Specify ${meta.key}...`}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono text-slate-100 outline-none focus:border-indigo-500"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Edit Initial Prompt</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSynthesize()}
                  disabled={loading}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Optimized Prompt...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generate Optimized System Prompt</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 3 && synthesis && (
            <div className="space-y-3.5">
              {synthesis.improvements.length > 0 && (
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                  <div className="text-[11px] font-mono font-bold text-emerald-300">
                    Applied Refinements (Persona, Tone &amp; Constraints)
                  </div>
                  <ul className="text-[11px] font-mono text-slate-300 space-y-0.5 list-disc pl-4">
                    {synthesis.improvements.map((imp, idx) => (
                      <li key={idx}>{imp}</li>
                    ))}
                  </ul>
                </div>
              )}

              <pre className="p-3.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-slate-100 whitespace-pre-wrap max-h-60 overflow-y-auto leading-relaxed">
                {synthesis.refinedPrompt}
              </pre>

              {onSaveToRefinedLibrary && (
                <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 space-y-2 text-[11px] font-mono">
                  <div className="font-bold text-slate-300">Library Metadata (before saving)</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={saveTitle}
                      onChange={(e) => setSaveTitle(e.target.value)}
                      placeholder="Template Title"
                      className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
                    />
                    <select
                      value={saveCategory}
                      onChange={(e) => setSaveCategory(e.target.value)}
                      className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
                    >
                      {REFINED_PROMPT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={saveTags}
                      onChange={(e) => setSaveTags(e.target.value)}
                      placeholder="Tags (comma-separated)"
                      className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <input
                    type="text"
                    value={saveUseCase}
                    onChange={(e) => setSaveUseCase(e.target.value)}
                    placeholder="Intended Use Case"
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Revise Answers</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Start Over</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>

                  {onSaveToRefinedLibrary && (
                    <button
                      type="button"
                      onClick={handleSave}
                      className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>Save to Library</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onApplyToEditor(
                        synthesis.refinedPrompt,
                        `Applied 3-Q Modal optimization (${saveTitle || 'Clarified'})`,
                        ideaDraft
                      );
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Apply to Editor</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
