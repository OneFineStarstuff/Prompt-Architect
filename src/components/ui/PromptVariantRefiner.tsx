import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Eye,
  Cpu,
  Feather,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { Persona } from '../../types';
import { useToast } from './Toast';

export interface PromptVariantOption {
  id: 'clarity' | 'technical_precision' | 'creative_depth' | string;
  focus: string;
  title: string;
  rationale: string;
  keyChanges: string[];
  improvedPrompt: string;
}

interface PromptVariantRefinerProps {
  editorPromptText: string;
  activePersona?: Persona | null;
  targetAudience: string;
  onSelectAndApplyVariant: (variant: PromptVariantOption, roughPrompt: string) => void;
}

const FOCUS_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    accentText: string;
    activeBorder: string;
    activeBg: string;
    label: string;
  }
> = {
  clarity: {
    icon: Eye,
    accentText: 'text-cyan-400',
    activeBorder: 'border-cyan-500',
    activeBg: 'bg-cyan-950/35',
    label: 'Clarity',
  },
  technical_precision: {
    icon: Cpu,
    accentText: 'text-emerald-400',
    activeBorder: 'border-emerald-500',
    activeBg: 'bg-emerald-950/35',
    label: 'Technical Precision',
  },
  creative_depth: {
    icon: Feather,
    accentText: 'text-fuchsia-400',
    activeBorder: 'border-fuchsia-500',
    activeBg: 'bg-fuchsia-950/35',
    label: 'Creative Depth',
  },
};

function resolveFocusMeta(variant: PromptVariantOption, index: number) {
  const normalized = (variant.id || variant.focus || '').toLowerCase().replace(/\s+/g, '_');
  if (normalized.includes('clarity')) return FOCUS_META.clarity;
  if (normalized.includes('technical') || normalized.includes('precision')) {
    return FOCUS_META.technical_precision;
  }
  if (normalized.includes('creative') || normalized.includes('depth')) {
    return FOCUS_META.creative_depth;
  }
  return [FOCUS_META.clarity, FOCUS_META.technical_precision, FOCUS_META.creative_depth][index % 3];
}

export const PromptVariantRefiner: React.FC<PromptVariantRefinerProps> = ({
  editorPromptText,
  activePersona,
  targetAudience,
  onSelectAndApplyVariant,
}) => {
  const { addToast } = useToast();
  const [roughPrompt, setRoughPrompt] = useState<string>(() => editorPromptText || '');
  const [contextNotes, setContextNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analysisSummary, setAnalysisSummary] = useState<string>('');
  const [variants, setVariants] = useState<PromptVariantOption[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');

  useEffect(() => {
    if (!roughPrompt.trim() && editorPromptText.trim()) {
      setRoughPrompt(editorPromptText);
    }
  }, [editorPromptText, roughPrompt]);

  const handleGenerateThreeVariants = async () => {
    const sourcePrompt = roughPrompt.trim();
    if (!sourcePrompt) {
      addToast('Enter a rough prompt before requesting AI refinement suggestions.', 'warning');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/prompt-variants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roughPrompt: sourcePrompt,
          targetAudience,
          activePersona: activePersona ? `${activePersona.name} (${activePersona.tone})` : '',
          contextNotes: contextNotes.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || `Request failed with status ${response.status}`);
      }

      const nextVariants: PromptVariantOption[] = Array.isArray(data.variants)
        ? data.variants.slice(0, 3)
        : [];
      if (nextVariants.length === 0) {
        throw new Error('AI returned no selectable prompt options.');
      }

      setAnalysisSummary(data.analysisSummary || '');
      setVariants(nextVariants);
      setSelectedVariantId(nextVariants[0].id || 'clarity');
      addToast(
        'Generated 3 AI refinement options: Clarity, Technical Precision, and Creative Depth.',
        'success'
      );
    } catch (err: any) {
      const message = err instanceof Error ? err.message : 'Unable to generate prompt refinements.';
      setErrorMsg(message);
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3.5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI 3-Option Refinement Workflow (Clarity · Technical Precision · Creative Depth)</span>
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Input a rough prompt and let Gemini analyze it into three distinct selectable improvements while preserving {'{variable}'} placeholders.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRoughPrompt(editorPromptText)}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-mono flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            title="Copy current editor prompt into the rough prompt input"
          >
            <RefreshCw className="w-3 h-3 text-cyan-400" />
            <span>Pull from Editor</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerateThreeVariants()}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Suggest 3 Options</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Rough Prompt Input */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-8 space-y-1">
          <label
            htmlFor="rough-prompt-input"
            className="text-[11px] font-mono font-semibold text-slate-300 block"
          >
            Rough Prompt Input
          </label>
          <textarea
            id="rough-prompt-input"
            rows={3}
            value={roughPrompt}
            onChange={(e) => setRoughPrompt(e.target.value)}
            placeholder="e.g., Summarize {topic} for our compliance review in a {tone} tone and flag key risks."
            className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 text-xs text-slate-100 font-mono outline-none resize-y"
          />
        </div>
        <div className="lg:col-span-4 space-y-1">
          <label
            htmlFor="rough-prompt-notes"
            className="text-[11px] font-mono font-semibold text-slate-300 block"
          >
            Goal / Constraint Notes (Optional)
          </label>
          <textarea
            id="rough-prompt-notes"
            rows={3}
            value={contextNotes}
            onChange={(e) => setContextNotes(e.target.value)}
            placeholder="e.g., Enforce JSON output, preserve {topic} & {tone}, zero hallucinated citations."
            className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 text-xs text-slate-200 font-mono outline-none resize-y"
          />
        </div>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/80 text-xs text-rose-200 flex items-start gap-2 font-mono">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* AI Diagnostic + 3 Selectable Option Cards */}
      {variants.length > 0 && (
        <div className="space-y-3 pt-1">
          {analysisSummary && (
            <div className="text-xs text-slate-300 bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2">
              <span className="font-mono font-bold text-cyan-300 mr-2">Diagnostic:</span>
              <span>{analysisSummary}</span>
            </div>
          )}

          <div
            role="radiogroup"
            aria-label="Selectable AI prompt refinements"
            className="grid grid-cols-1 lg:grid-cols-3 gap-3"
          >
            {variants.map((variant, idx) => {
              const meta = resolveFocusMeta(variant, idx);
              const Icon = meta.icon;
              const isSelected = selectedVariant?.id === variant.id;
              const tokenEstimate = Math.max(1, Math.ceil((variant.improvedPrompt || '').length / 4));
              return (
                <button
                  key={`${variant.id}-${idx}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? `${meta.activeBg} ${meta.activeBorder}`
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-mono font-bold flex items-center gap-1.5 ${meta.accentText}`}>
                        <Icon className="w-3.5 h-3.5" />
                        <span>{variant.focus || meta.label}</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        ~{tokenEstimate} tok
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-slate-100">{variant.title}</div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{variant.rationale}</p>

                    {variant.keyChanges && variant.keyChanges.length > 0 && (
                      <ul className="space-y-1 text-[11px] font-mono text-slate-300 pt-1">
                        {variant.keyChanges.slice(0, 3).map((change, cIdx) => (
                          <li key={cIdx} className="flex items-start gap-1.5">
                            <CheckCircle2 className={`w-3 h-3 shrink-0 mt-0.5 ${meta.accentText}`} />
                            <span className="line-clamp-2">{change}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                    <span className={isSelected ? `${meta.accentText} font-bold` : 'text-slate-400'}>
                      {isSelected ? 'Selected Option' : 'Click to Select'}
                    </span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedVariantId(variant.id);
                        onSelectAndApplyVariant(variant, roughPrompt);
                      }}
                      className="text-emerald-300 hover:text-emerald-200 font-semibold"
                    >
                      Apply Direct &rarr;
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedVariant && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono">
                  <span className="font-bold text-slate-100">
                    Selected: {selectedVariant.focus}
                  </span>
                  <span className="text-slate-500 mx-2">&middot;</span>
                  <span className="text-slate-400">{selectedVariant.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectAndApplyVariant(selectedVariant, roughPrompt)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Apply Selected Option to Editor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-200 whitespace-pre-wrap max-h-56 overflow-y-auto leading-relaxed">
                {selectedVariant.improvedPrompt}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
