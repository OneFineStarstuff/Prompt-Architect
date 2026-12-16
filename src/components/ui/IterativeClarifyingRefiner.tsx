import React, { useEffect, useState } from 'react';
import {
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
import { SavedRefinedPrompt } from '../../utils/refinedPromptLibrary';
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

interface IterativeClarifyingRefinerProps {
  editorPromptText: string;
  activePersona?: Persona | null;
  targetAudience: string;
  onApplyToEditor: (refinedPrompt: string, note: string, initialIdea: string) => void;
  onSaveToRefinedLibrary: (
    entry: Omit<SavedRefinedPrompt, 'id' | 'createdAtUTC' | 'updatedAtUTC'>
  ) => void;
}

export const IterativeClarifyingRefiner: React.FC<IterativeClarifyingRefinerProps> = ({
  editorPromptText,
  activePersona,
  targetAudience,
  onApplyToEditor,
  onSaveToRefinedLibrary,
}) => {
  const { addToast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [initialIdea, setInitialIdea] = useState(editorPromptText || '');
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
  const [saveUseCase, setSaveUseCase] = useState('');
  const [saveTags, setSaveTags] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (step === 1 && !initialIdea.trim() && editorPromptText.trim()) {
      setInitialIdea(editorPromptText);
    }
  }, [editorPromptText, step, initialIdea]);

  const handleGenerateQuestions = async () => {
    const source = initialIdea.trim() || editorPromptText.trim();
    if (!source) {
      addToast('Enter an initial prompt idea first.', 'warning');
      return;
    }
    setInitialIdea(source);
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
          question: 'Which expert role or authoritative perspective should the AI adopt?',
          suggestedAnswers: [
            activePersona?.name || 'Principal AI Governance Architect',
            'Senior DevSecOps & Compliance Auditor',
            'Executive Risk Committee Advisor',
            'Technical Domain Specialist',
          ],
          placeholder: 'e.g., Lead EU AI Act & DORA Compliance Counsel',
        },
        {
          id: 'q_tone',
          dimension: 'tone',
          label: 'Tone & Register',
          question: 'What communication style and formality level best fit your audience?',
          suggestedAnswers: [
            activePersona?.tone || 'Formal, regulator-ready, and concise',
            'Pragmatic engineering specification',
            'Board-level executive briefing',
            'Clear, pedagogical, and structured',
          ],
          placeholder: 'e.g., Authoritative, objective, zero hype',
        },
        {
          id: 'q_constraints',
          dimension: 'constraints',
          label: 'Scope & Constraints',
          question: 'What output format, length bounds, or verification guardrails must be enforced?',
          suggestedAnswers: [
            'Structured Markdown table + concise length cap',
            'Strict JSON schema with explicit citations',
            'Step-by-step verification checklist',
            'Preserve {variables} and flag unverified claims',
          ],
          placeholder: 'e.g., Under 400 words, cite specific articles, no assumptions',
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
        action: 'INTERACTIVE_3Q_QUESTIONS_GENERATED',
        target: activePersona?.name || 'Interactive 3-Q Refiner',
        actor: activePersona?.name || 'Prompt Architect',
        details: `Analyzed initial prompt (${source.length} chars) and generated ${nextQuestions.length} targeted clarifying questions.`,
      });
    } catch (err: any) {
      const msg = err?.message || 'Failed to generate clarifying questions.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSynthesizePrompt = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const resp = await fetch('/api/prompt-clarify-refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'synthesize',
          initialIdea,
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
        suggestedTitle: data.suggestedTitle || 'Clarified Refined Prompt',
        suggestedUseCase: data.suggestedUseCase || 'Structured task execution',
        suggestedTags: Array.isArray(data.suggestedTags) ? data.suggestedTags : ['refined'],
        improvements: Array.isArray(data.improvements) ? data.improvements : [],
      };
      setSynthesis(result);
      setSaveTitle(result.suggestedTitle);
      setSaveUseCase(result.suggestedUseCase);
      setSaveTags(result.suggestedTags.join(', '));
      setStep(3);
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'INTERACTIVE_3Q_SYNTHESIZED',
        target: result.suggestedTitle,
        actor: activePersona?.name || 'Prompt Architect',
        details: `Synthesized optimized prompt incorporating Persona, Tone, and Constraints clarifications.`,
      });
      addToast('Synthesized refined prompt from your 3 clarifications.', 'success');
    } catch (err: any) {
      const msg = err?.message || 'Failed to synthesize refined prompt.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopySynthesis = async () => {
    if (!synthesis) return;
    try {
      await navigator.clipboard.writeText(synthesis.refinedPrompt);
      setCopied(true);
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'INTERACTIVE_3Q_COPIED',
        target: saveTitle.trim() || synthesis.suggestedTitle,
        actor: activePersona?.name || 'Prompt Architect',
        details: 'Copied synthesized prompt from interactive 3-question optimizer to clipboard.',
      });
      addToast('Copied refined prompt to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      addToast('Clipboard write permission denied.', 'error');
    }
  };

  const handleSaveToLibrary = () => {
    if (!synthesis) return;
    const tags = saveTags
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/\s+/g, '-'))
      .filter(Boolean);
    const safety = Math.round(evaluatePromptSafety(synthesis.refinedPrompt).safetyScore);
    const resolvedTitle = saveTitle.trim() || synthesis.suggestedTitle;

    onSaveToRefinedLibrary({
      title: resolvedTitle,
      promptText: synthesis.refinedPrompt,
      tags: tags.length > 0 ? Array.from(new Set(tags)) : ['iterative-3q'],
      intendedUseCase: saveUseCase.trim() || synthesis.suggestedUseCase,
      persona: answers.persona.trim() || undefined,
      tone: answers.tone.trim() || undefined,
      constraints: answers.constraints.trim() || undefined,
      sourceMode: 'iterative-3q',
      safetyScore: safety,
    });
    logComplianceInteraction({
      page: 'PromptArchitect',
      action: 'INTERACTIVE_3Q_SAVED_LIBRARY',
      target: resolvedTitle,
      actor: activePersona?.name || 'Prompt Architect',
      details: `Saved refined prompt to library (safety=${safety}/100, tags=${tags.join(',')}).`,
    });
    addToast(`Saved "${resolvedTitle}" to Refined Prompt Library.`, 'success');
  };

  const getDimensionMeta = (dimension: string) => {
    const dim = dimension.toLowerCase();
    if (dim === 'persona') {
      return {
        key: 'persona' as const,
        icon: UserCheck,
        color: 'text-cyan-300',
        border: 'border-cyan-800/70',
      };
    }
    if (dim === 'tone') {
      return {
        key: 'tone' as const,
        icon: Sparkles,
        color: 'text-indigo-300',
        border: 'border-indigo-800/70',
      };
    }
    return {
      key: 'constraints' as const,
      icon: SlidersHorizontal,
      color: 'text-emerald-300',
      border: 'border-emerald-800/70',
    };
  };

  return (
    <div className="bg-slate-950 border border-indigo-800/60 rounded-xl p-4 space-y-3.5">
      {/* Header & Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-800">
        <div>
          <h4 className="text-xs font-mono font-bold text-indigo-300 flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-indigo-400" />
            <span>Iterative 3-Question Refiner (Persona · Tone · Specific Constraints)</span>
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Provide an initial idea, answer 3 AI-tailored clarifying questions, then apply or archive directly into your Refined Prompt Library.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono shrink-0">
          {[
            { num: 1, label: '1. Idea' },
            { num: 2, label: '2. 3 Questions' },
            { num: 3, label: '3. Refined Output' },
          ].map((item) => (
            <span
              key={item.num}
              className={`px-2 py-1 rounded border whitespace-nowrap ${
                step === item.num
                  ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                  : step > item.num
                  ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-700 text-xs font-mono text-rose-200 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1: Initial Idea */}
      {step === 1 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <span>Initial Rough Idea or Draft Prompt (supports {'{variables}'}):</span>
            <button
              type="button"
              onClick={() => setInitialIdea(editorPromptText)}
              className="text-cyan-400 hover:text-cyan-300 cursor-pointer underline"
            >
              Sync from Editor
            </button>
          </div>
          <textarea
            value={initialIdea}
            onChange={(e) => setInitialIdea(e.target.value)}
            rows={3}
            placeholder="e.g., Write a security audit checklist for our new {service_name} before EU launch..."
            className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-100 outline-none focus:border-indigo-500"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleGenerateQuestions()}
              disabled={loading}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Formulating 3 Questions...</span>
                </>
              ) : (
                <>
                  <span>Generate 3 Clarifying Questions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: 3 Clarifying Questions */}
      {step === 2 && (
        <div className="space-y-3">
          {understandingSummary && (
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300">
              <strong className="text-indigo-300">Goal Detected:</strong> {understandingSummary}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {questions.map((q, index) => {
              const meta = getDimensionMeta(q.dimension);
              const Icon = meta.icon;
              const currentValue = answers[meta.key];
              return (
                <div
                  key={q.id || index}
                  className={`p-3 rounded-lg bg-slate-900 border ${meta.border} flex flex-col justify-between gap-2.5`}
                >
                  <div className="space-y-2">
                    <div className={`text-[11px] font-mono font-bold flex items-center gap-1.5 ${meta.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                      <span>
                        Q{index + 1}. {q.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 leading-snug">{q.question}</p>

                    <div className="flex flex-wrap gap-1">
                      {q.suggestedAnswers.map((option, optIdx) => {
                        const isSelected = currentValue === option;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [meta.key]: option,
                              }))
                            }
                            className={`px-2 py-1 rounded text-[10px] font-mono text-left cursor-pointer border transition-colors ${
                              isSelected
                                ? 'bg-indigo-600 border-indigo-400 text-white font-bold'
                                : 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-slate-300'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={currentValue}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [meta.key]: e.target.value,
                      }))
                    }
                    placeholder={q.placeholder || `Custom ${meta.key}...`}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Edit Idea</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSynthesizePrompt()}
              disabled={loading}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing Refined Prompt...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Synthesize Refined Prompt</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Synthesized Result + Save to Refined Prompt Library */}
      {step === 3 && synthesis && (
        <div className="space-y-3">
          {synthesis.improvements.length > 0 && (
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[11px] font-mono font-bold text-emerald-300 uppercase">
                Integrated Clarifications &amp; Enhancements
              </div>
              <ul className="text-[11px] font-mono text-slate-300 space-y-0.5 list-disc pl-4">
                {synthesis.improvements.map((imp, idx) => (
                  <li key={idx}>{imp}</li>
                ))}
              </ul>
            </div>
          )}

          <pre className="p-3 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-100 whitespace-pre-wrap max-h-56 overflow-y-auto leading-relaxed">
            {synthesis.refinedPrompt}
          </pre>

          {/* Editable Metadata for Saving to Library */}
          <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 space-y-2 text-[11px] font-mono">
            <div className="font-bold text-slate-300">Library Save Metadata (editable before saving)</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input
                type="text"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                placeholder="Template Title"
                className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                value={saveTags}
                onChange={(e) => setSaveTags(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
            <input
              type="text"
              value={saveUseCase}
              onChange={(e) => setSaveUseCase(e.target.value)}
              placeholder="Intended Use Case"
              className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Revise Answers</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setSynthesis(null);
                }}
                className="px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start Over</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopySynthesis()}
                className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveToLibrary}
                className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Save to Refined Library</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  logComplianceInteraction({
                    page: 'PromptArchitect',
                    action: 'INTERACTIVE_3Q_APPLIED_EDITOR',
                    target: saveTitle || synthesis.suggestedTitle,
                    actor: activePersona?.name || 'Prompt Architect',
                    details: 'Applied synthesized 3-question prompt directly to active editor.',
                  });
                  onApplyToEditor(
                    synthesis.refinedPrompt,
                    `Applied 3-question iterative refinement (${saveTitle || 'Clarified'})`,
                    initialIdea
                  );
                }}
                className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Apply to Editor</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
