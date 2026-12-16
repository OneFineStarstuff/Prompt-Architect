import React, { useMemo, useState } from 'react';
import {
  Gauge,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Wand2,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from 'lucide-react';
import { evaluatePromptQuality } from '../../utils/promptQualityEvaluator';
import { useToast } from './Toast';

interface PromptEvaluationScorecardProps {
  promptText: string;
  hasPersona: boolean;
  personaTone?: string;
  onApplySuggestion: (updatedPrompt: string, note: string) => void;
}

interface ScorecardSuggestion {
  id: string;
  dimension: 'Clarity' | 'Tone' | 'Effectiveness';
  title: string;
  rationale: string;
  patchLabel: string;
  applyPatch: (text: string) => string;
}

const TARGET_TONES = [
  'Institutional & Regulator-Grade',
  'Executive & Concise',
  'Technical & Deterministic',
  'Clinical & Neutral',
] as const;

export const PromptEvaluationScorecard: React.FC<PromptEvaluationScorecardProps> = ({
  promptText,
  hasPersona,
  personaTone,
  onApplySuggestion,
}) => {
  const { addToast } = useToast();
  const [targetTone, setTargetTone] = useState<string>(
    personaTone || 'Institutional & Regulator-Grade'
  );
  const [expanded, setExpanded] = useState<boolean>(true);

  const analysis = useMemo(() => {
    const base = evaluatePromptQuality(promptText, hasPersona);
    const trimmed = promptText.trim();

    // Tone Calibration Heuristic
    const informalHits =
      trimmed.match(
        /\b(hey|cool|awesome|super|stuff|maybe|kinda|sort of|please try|honestly|lol|just make it)\b/gi
      ) || [];
    const institutionalHits =
      trimmed.match(
        /\b(shall|must|verify|attest|audit|evidence|deterministic|statutory|pursuant|strictly|threshold|compliance|quantify)\b/gi
      ) || [];
    const hedgingHits =
      trimmed.match(/\b(perhaps|might|possibly|roughly|approximately|feels like|as needed)\b/gi) || [];

    let toneScore = 76;
    if (institutionalHits.length >= 4) toneScore += 18;
    else if (institutionalHits.length >= 2) toneScore += 10;
    else if (trimmed.length > 0) toneScore -= 8;

    toneScore -= Math.min(30, informalHits.length * 9);
    toneScore -= Math.min(20, hedgingHits.length * 6);
    if (trimmed.length === 0) toneScore = 0;
    toneScore = Math.max(0, Math.min(100, Math.round(toneScore)));

    const detectedToneProfile =
      trimmed.length === 0
        ? 'Empty Draft'
        : informalHits.length > 1
        ? 'Casual / Hedge-Prone'
        : institutionalHits.length >= 4
        ? 'Institutional & Directive'
        : institutionalHits.length >= 2
        ? 'Structured Analytical'
        : 'Neutral / Underspecified';

    // Overall Effectiveness Score combining Clarity, Tone, Specificity & Completeness
    const effectivenessScore =
      trimmed.length === 0
        ? 0
        : Math.max(
            0,
            Math.min(
              100,
              Math.round(
                base.clarity.score * 0.32 +
                  toneScore * 0.24 +
                  base.specificity.score * 0.24 +
                  base.completeness.score * 0.20
              )
            )
          );

    const suggestions: ScorecardSuggestion[] = [];

    if (!base.hasRoleOrPersona || base.clarity.score < 85) {
      suggestions.push({
        id: 'fix-clarity-directive',
        dimension: 'Clarity',
        title: 'Anchor Imperative Role & Evaluation Objective',
        rationale:
          base.clarity.deductions[0]?.issue ||
          'Open the prompt with a direct imperative instruction and bound domain role.',
        patchLabel: 'Prepend Role & Action Anchor',
        applyPatch: (t) =>
          `You are an authoritative AI Governance Architect. Analyze and verify the submitted payload using deterministic criteria.\n\n${t.trim()}`,
      });
    }

    if (toneScore < 85) {
      suggestions.push({
        id: 'fix-tone-calibration',
        dimension: 'Tone',
        title: `Calibrate Voice to "${targetTone}"`,
        rationale:
          informalHits.length > 0
            ? `Detected ${informalHits.length} informal/hedging terms (${informalHits.slice(0, 2).join(', ')}). Enforce objective register.`
            : 'Add an explicit tone & evidence-citation standard to prevent conversational filler.',
        patchLabel: 'Apply Tone Calibration',
        applyPatch: (t) =>
          `${t.trim()}\n\n### Tone & Register Standard\nMaintain a ${targetTone.toLowerCase()} tone. Avoid speculative qualifiers, colloquialisms, or filler; substantiate every assertion with verifiable evidence.`,
      });
    }

    if (!base.hasOutputSchema || !base.hasNegativeConstraints || !base.hasFallbackBehavior) {
      suggestions.push({
        id: 'fix-effectiveness-guardrails',
        dimension: 'Effectiveness',
        title: 'Harden Structured Output & Abstention Bounds',
        rationale:
          !base.hasOutputSchema
            ? 'Adding an explicit output format and negative constraints lifts execution determinism.'
            : 'Add explicit fallback handling when source telemetry or context variables are incomplete.',
        patchLabel: 'Inject Effectiveness Guardrails',
        applyPatch: (t) =>
          `${t.trim()}\n\n### Execution Effectiveness & Fallback Contract\n- Output Format: Return a strict Markdown summary followed by a machine-parseable JSON verification object.\n- Negative Constraints: Never fabricate metrics, timestamps, or statutory citations.\n- Fallback: If required input variables are empty or conflicting, output STATUS: INSUFFICIENT_EVIDENCE and list missing fields.`,
      });
    }

    if (suggestions.length === 0 && trimmed.length > 0) {
      suggestions.push({
        id: 'fix-effectiveness-ci-gate',
        dimension: 'Effectiveness',
        title: 'Optional: Add Quantitative Epistemic Confidence Bound',
        rationale:
          'Prompt scores high across clarity, tone, and structure. Adding an explicit confidence floor strengthens automated CI gating.',
        patchLabel: 'Append Confidence Floor',
        applyPatch: (t) =>
          `${t.trim()}\n\n### Confidence Threshold\nReport EPISTEMIC_CI (0.00–1.00); flag any claim below 0.85 for mandatory human supervisory sign-off.`,
      });
    }

    return {
      clarityScore: base.clarity.score,
      toneScore,
      effectivenessScore,
      detectedToneProfile,
      wordCount: base.wordCount,
      tokenCount: base.tokenCount,
      suggestions: suggestions.slice(0, 3),
    };
  }, [promptText, hasPersona, targetTone]);

  const scoreToneColor = (score: number) =>
    score >= 85 ? 'text-emerald-400' : score >= 65 ? 'text-amber-400' : 'text-rose-400';

  const barColor = (score: number) =>
    score >= 85 ? 'bg-emerald-500' : score >= 65 ? 'bg-amber-500' : 'bg-rose-500';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-100">
            Real-Time Prompt Evaluation Scorecard
          </h3>
          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
            {analysis.wordCount} words &middot; ~{analysis.tokenCount} tok &middot; Profile:{' '}
            <span className="text-cyan-300">{analysis.detectedToneProfile}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
            <MessageSquare className="w-3 h-3 text-indigo-400" />
            <span>Target Tone:</span>
            <select
              value={targetTone}
              onChange={(e) => setTargetTone(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded px-2 py-0.5 text-[11px] text-slate-200 outline-none focus:border-cyan-500"
            >
              {TARGET_TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 text-[11px] font-mono flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            <span>{expanded ? 'Collapse' : 'Expand'}</span>
          </button>
        </div>
      </div>

      {/* 3-Pillar Real-Time Score Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
        {[
          { label: 'Clarity Score', value: analysis.clarityScore, desc: 'Action verbs & zero hedging' },
          { label: 'Tone Calibration', value: analysis.toneScore, desc: `Alignment vs. ${targetTone.split('&')[0].trim()}` },
          { label: 'Overall Effectiveness', value: analysis.effectivenessScore, desc: 'Combined determinism & schema readiness' },
        ].map((metric) => (
          <div
            key={metric.label}
            className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">{metric.label}</span>
              <span className={`text-sm font-bold tabular-nums ${scoreToneColor(metric.value)}`}>
                {metric.value}/100
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${barColor(metric.value)}`}
                style={{ width: `${metric.value}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-500 font-sans">{metric.desc}</div>
          </div>
        ))}
      </div>

      {/* Specific Actionable Improvement Suggestions */}
      {expanded && analysis.suggestions.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Targeted Improvement Suggestions (Clarity, Tone &amp; Effectiveness)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {analysis.suggestions.map((sug) => (
              <div
                key={sug.id}
                className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-cyan-300 font-bold">{sug.dimension}</span>
                    {analysis.effectivenessScore >= 85 && sug.dimension === 'Effectiveness' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    )}
                  </div>
                  <div className="text-xs font-bold text-slate-100">{sug.title}</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{sug.rationale}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const updated = sug.applyPatch(promptText);
                    onApplySuggestion(updated, `Scorecard fix (${sug.dimension}): ${sug.title}`);
                    addToast(`Applied ${sug.dimension} improvement to active draft.`, 'success');
                  }}
                  className="w-full py-1.5 px-2.5 rounded bg-indigo-950/70 hover:bg-indigo-900 border border-indigo-700/80 text-indigo-200 text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>{sug.patchLabel}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
