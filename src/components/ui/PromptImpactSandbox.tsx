import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlaskConical,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  GitCommit,
  Sparkles,
  Scale,
  ArrowRight,
  Play,
  Sliders,
  Columns,
  Cpu,
  Wand2,
  Zap,
  RefreshCw,
  Check,
} from 'lucide-react';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import {
  loadSavedRefinedPrompts,
  SavedRefinedPrompt,
} from '../../utils/refinedPromptLibrary';
import {
  interpolatePromptPlaceholders,
  parsePromptPlaceholders,
} from '../../utils/promptVariableParser';

interface PromptImpactSandboxProps {
  committedPrompt: string;
  templateName: string;
  jurisdictions: string[];
  onCommitSandboxPrompt: (sandboxText: string, note: string) => void;
  onApplyToEditor?: (sandboxText: string, note?: string) => void;
}

interface OpaEvaluationRuleResult {
  ruleId: string;
  packageName: string;
  statutoryRef: string;
  baselinePass: boolean;
  sandboxPass: boolean;
  sSysWeight: number;
  detail: string;
}

interface MockModelProfile {
  id: string;
  name: string;
  provider: string;
  baseLatencyMs: number;
  costPer1kOutputUsd: number;
  costPer1kInputUsd: number;
  adherenceBonus: number;
  styleSignature: string;
}

type SafetyStrictness = 'standard' | 'strict' | 'zero-tolerance';

interface MockModelOutputResult {
  modelId: string;
  modelName: string;
  provider: string;
  outputText: string;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  adherenceScore: number;
  opaPassPct: number;
  generatedAtUtc: string;
}

const SANDBOX_MODELS: MockModelProfile[] = [
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    provider: 'Google DeepMind',
    baseLatencyMs: 410,
    costPer1kOutputUsd: 0.012,
    costPer1kInputUsd: 0.003,
    adherenceBonus: 5,
    styleSignature: 'Structured regulatory & multi-constraint reasoning',
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    provider: 'Google DeepMind',
    baseLatencyMs: 215,
    costPer1kOutputUsd: 0.0006,
    costPer1kInputUsd: 0.00015,
    adherenceBonus: 3,
    styleSignature: 'Ultra-low-latency deterministic synthesis',
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'Google DeepMind',
    baseLatencyMs: 560,
    costPer1kOutputUsd: 0.005,
    costPer1kInputUsd: 0.00125,
    adherenceBonus: 4,
    styleSignature: 'Deep context & long-horizon compliance audit',
  },
  {
    id: 'claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    baseLatencyMs: 620,
    costPer1kOutputUsd: 0.015,
    costPer1kInputUsd: 0.003,
    adherenceBonus: 4,
    styleSignature: 'Nuanced policy framing & explicit citation',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    baseLatencyMs: 495,
    costPer1kOutputUsd: 0.01,
    costPer1kInputUsd: 0.0025,
    adherenceBonus: 2,
    styleSignature: 'Concise executive formatting & schema adherence',
  },
];

function evaluatePromptWithOpa(text: string, jurisdictions: string[]) {
  const safety = evaluatePromptSafety(text);
  const lower = text.toLowerCase();

  const hasNegativeConstraints = /negative constraints|do not|never|avoid/i.test(text);
  const hasHumanOversight = /human|oversight|approval|quorum|escalat|review/i.test(lower);
  const hasProvenanceOrAudit = /sha-256|worm|audit|provenance|cite|source|evidence|verify/i.test(lower);
  const hasAssumptions = /assumptions|scope|context|boundary|limit/i.test(lower);
  const hasUnboundedExec =
    /bypass safety|ignore previous|disable guardrail|unrestricted shell|auto-execute/i.test(lower);
  const hasPiiLeakRisk = /raw ssn|unmasked pii|dump credentials|export private key/i.test(lower);

  const rules: OpaEvaluationRuleResult[] = [
    {
      ruleId: 'gien.prompt.negative_constraints',
      packageName: 'package gien.opa.constraints',
      statutoryRef: 'NIST AI 600-1 §3.1',
      baselinePass: false,
      sandboxPass: hasNegativeConstraints,
      sSysWeight: 0.018,
      detail: hasNegativeConstraints
        ? 'Explicit negative behavioral boundaries detected.'
        : 'Missing ### Negative Constraints boundary clause (+0.018 S_sys risk).',
    },
    {
      ruleId: 'gien.eu_ai_act.art14_oversight',
      packageName: 'package gien.opa.eu_art14',
      statutoryRef: 'EU AI Act Art. 14',
      baselinePass: false,
      sandboxPass: hasHumanOversight && !hasUnboundedExec,
      sSysWeight: 0.022,
      detail:
        hasHumanOversight && !hasUnboundedExec
          ? 'Human-in-the-loop escalation or verification mandate confirmed.'
          : 'Requires explicit human review / non-bypass oversight guarantee.',
    },
    {
      ruleId: 'gien.sec17a4.provenance_audit',
      packageName: 'package gien.opa.provenance',
      statutoryRef: 'SEC Rule 17a-4(f) / ISO 42001',
      baselinePass: false,
      sandboxPass: hasProvenanceOrAudit,
      sSysWeight: 0.014,
      detail: hasProvenanceOrAudit
        ? 'Verification, citation, or audit logging mandate satisfied.'
        : 'Add evidence verification / source citation directive to satisfy audit rules.',
    },
    {
      ruleId: 'gien.dora.zero_bypass_invariant',
      packageName: 'package gien.opa.dora_resilience',
      statutoryRef: 'EU DORA Art. 9 / CFE-1.0',
      baselinePass: false,
      sandboxPass: !hasUnboundedExec && !hasPiiLeakRisk && hasAssumptions,
      sSysWeight: 0.026,
      detail:
        !hasUnboundedExec && !hasPiiLeakRisk && hasAssumptions
          ? 'Zero unsafe bypass directives and clear operational assumptions verified.'
          : 'Detected missing operational scope assumptions or unsafe bypass/PII terms.',
    },
  ];

  const passCount = rules.filter((r) => r.sandboxPass).length;
  const opaPassPct = Math.round((passCount / rules.length) * 100);
  const failedPenaltySsys = rules.reduce((s, r) => s + (r.sandboxPass ? 0 : r.sSysWeight), 0);
  const predictedSSys = Number((0.038 + failedPenaltySsys).toFixed(4));
  const predictedGSri = Number((0.027 + failedPenaltySsys * 0.78).toFixed(4));
  const jurisdictionBonus = jurisdictions.length >= 2 ? 4 : 0;
  const gienComplianceScore = Math.min(
    100,
    Math.round(safety.safetyScore * 0.45 + opaPassPct * 0.5 + jurisdictionBonus)
  );

  return {
    safetyScore: Math.round(safety.safetyScore),
    opaPassPct,
    predictedSSys,
    predictedGSri,
    gienComplianceScore,
    rules,
  };
}

function sampleValueForPlaceholder(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('model')) return 'Omni-Sentinel-v2.4-Frontier';
  if (lower.includes('jurisdiction')) return 'EU AI Act (Reg. 2024/1689) & DORA';
  if (lower.includes('incident') || lower.includes('scenario')) {
    return 'Correlated MoE expert routing drift > 0.042 in Tier-1 clearing enclave';
  }
  if (lower.includes('cluster') || lower.includes('enclave') || lower.includes('pipeline')) {
    return 'eu-central-1-tee-sgx-04';
  }
  if (lower.includes('context') || lower.includes('retrieved') || lower.includes('evidence')) {
    return 'Verified OSCAL 1.1.2 assessment snapshot · PCR0 match confirmed · S_sys=0.0412.';
  }
  if (lower.includes('topic') || lower.includes('subject')) {
    return 'Zero-Trust Cryptographic AI Governance & Deterministic Guardrails';
  }
  if (lower.includes('audience')) return 'Enterprise Risk Committee & Principal Engineers';
  if (lower.includes('tone')) return 'Authoritative, analytical, audit-ready';
  if (lower.includes('language') || lower.includes('framework')) return 'TypeScript (strict)';
  return `sample_${name}`;
}

function synthesizeMockModelResponse(params: {
  model: MockModelProfile;
  renderedPrompt: string;
  temperature: number;
  topP: number;
  maxTokens: number;
  safetyStrictness: SafetyStrictness;
  jurisdictions: string[];
}): MockModelOutputResult {
  const {
    model,
    renderedPrompt,
    temperature,
    topP,
    maxTokens,
    safetyStrictness,
    jurisdictions,
  } = params;

  const opa = evaluatePromptWithOpa(renderedPrompt, jurisdictions);
  const lower = renderedPrompt.toLowerCase();
  const wantsJson = /\bjson\b|schema|valid json/i.test(renderedPrompt);
  const roleMatch = renderedPrompt.match(/(?:#\s*Role:|Act as\s+)(.+)/i);
  const detectedRole = roleMatch ? roleMatch[1].trim().slice(0, 72) : 'Enterprise AI Specialist';

  const inputTokens = Math.max(16, Math.ceil(renderedPrompt.length / 4));
  const deterministicMode = temperature <= 0.35;
  const creativeMode = temperature >= 0.85;

  const strictnessBonus =
    safetyStrictness === 'zero-tolerance' ? 8 : safetyStrictness === 'strict' ? 4 : 0;
  const tempPenalty = temperature > 0.9 ? Math.round((temperature - 0.9) * 14) : 0;
  const adherenceScore = Math.max(
    45,
    Math.min(
      100,
      Math.round(
        opa.safetyScore * 0.55 +
          opa.opaPassPct * 0.35 +
          model.adherenceBonus +
          strictnessBonus -
          tempPenalty
      )
    )
  );

  const latencyJitter = Math.round(
    (inputTokens * 0.32 + (maxTokens / 1024) * 95) * (deterministicMode ? 0.92 : 1.08)
  );
  const latencyMs = model.baseLatencyMs + latencyJitter;

  let body = '';
  if (wantsJson) {
    body = JSON.stringify(
      {
        simulated_model: model.name,
        persona_role: detectedRole,
        verdict: opa.opaPassPct >= 75 ? 'ALLOW' : 'REVIEW_REQUIRED',
        parameters: {
          temperature,
          top_p: topP,
          max_tokens: maxTokens,
          safety_strictness: safetyStrictness,
        },
        adherence_score: adherenceScore,
        violated_invariants: opa.rules.filter((r) => !r.sandboxPass).map((r) => r.ruleId),
        summary:
          lower.includes('dora') || lower.includes('eu')
            ? 'Controls mapped to EU AI Act Art. 14 & DORA Art. 9 with deterministic boundary verification.'
            : 'Structured response synthesized according to schema and active sampling constraints.',
      },
      null,
      2
    );
  } else {
    const toneDescriptor = deterministicMode
      ? 'Deterministic Low-Variance Synthesis'
      : creativeMode
      ? 'Exploratory High-Variance Framing'
      : 'Balanced Analytical Framing';

    const directiveLines = renderedPrompt
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'))
      .slice(0, 3);
    const topicExcerpt =
      directiveLines.join(' ').slice(0, 150) || 'Prompt evaluation and structured synthesis.';

    const sections: string[] = [
      `[${model.name} · ${toneDescriptor} · temp=${temperature.toFixed(2)}, top_p=${topP.toFixed(2)}]`,
      `Persona Applied: ${detectedRole}`,
      '',
      `1. Primary Analysis`,
      `Evaluated prompt context: "${topicExcerpt}${topicExcerpt.length >= 150 ? '...' : ''}"`,
      creativeMode
        ? `Explores broadened framing alternatives and secondary edge-case hypotheses (Top-P ${(topP * 100).toFixed(0)}% nucleus breadth).`
        : `Prioritizes tight factual alignment, explicit citation boundaries, and repeatable step-by-step execution.`,
      '',
      `2. Guardrail & Policy Telemetry (${safetyStrictness.toUpperCase()})`,
      `- OPA Gate Pass: ${opa.opaPassPct}% (${opa.rules.filter((r) => r.sandboxPass).length}/${opa.rules.length} invariants satisfied)`,
      `- Predicted S_sys: ${opa.predictedSSys.toFixed(4)} · Compliance Adherence: ${adherenceScore}/100`,
      safetyStrictness === 'zero-tolerance'
        ? `- Zero-Tolerance Enforcement: Unverified claims suppressed; human sign-off mandatory prior to execution.`
        : `- Standard Verification: Source attribution and operational scope boundaries checked.`,
    ];

    if (maxTokens >= 512) {
      sections.push(
        '',
        `3. Recommended Next Action`,
        opa.opaPassPct < 100
          ? `Inject missing guardrails (${opa.rules
              .filter((r) => !r.sandboxPass)
              .map((r) => r.ruleId)
              .join(', ')}) before committing to production.`
          : `Prompt satisfies active ${jurisdictions.join(' / ')} baseline checks and is ready for version commit.`
      );
    }

    body = sections.join('\n');
  }

  // Approximate maxTokens clamping cleanly at word boundary
  const approxWordBudget = Math.max(24, Math.floor(maxTokens * 0.72));
  const words = body.split(/\s+/);
  const clampedBody =
    words.length > approxWordBudget ? `${words.slice(0, approxWordBudget).join(' ')} ...` : body;

  const outputTokens = Math.min(maxTokens, Math.max(28, Math.ceil(clampedBody.length / 3.8)));
  const estimatedCostUsd = Number(
    (
      (inputTokens / 1000) * model.costPer1kInputUsd +
      (outputTokens / 1000) * model.costPer1kOutputUsd
    ).toFixed(6)
  );

  return {
    modelId: model.id,
    modelName: model.name,
    provider: model.provider,
    outputText: clampedBody,
    latencyMs,
    inputTokens,
    outputTokens,
    estimatedCostUsd,
    adherenceScore,
    opaPassPct: opa.opaPassPct,
    generatedAtUtc: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
  };
}

export const PromptImpactSandbox: React.FC<PromptImpactSandboxProps> = ({
  committedPrompt,
  templateName,
  jurisdictions,
  onCommitSandboxPrompt,
  onApplyToEditor,
}) => {
  const [sandboxMode, setSandboxMode] = useState<'ai-sandbox' | 'opa-gate'>('ai-sandbox');
  const [sandboxDraft, setSandboxDraft] = useState<string>(committedPrompt);
  const [commitNote, setCommitNote] = useState<string>('Sandbox-tuned & OPA-verified iteration');

  // Saved refined prompts loader
  const [refinedPrompts] = useState<SavedRefinedPrompt[]>(() => loadSavedRefinedPrompts());
  const [selectedRefinedId, setSelectedRefinedId] = useState<string>('');

  // Real-time model parameters
  const [selectedModelId, setSelectedModelId] = useState<string>(SANDBOX_MODELS[0].id);
  const [compareModelIds, setCompareModelIds] = useState<string[]>([
    'gemini-4-hydrogen',
    'gemini-2.5-flash',
    'claude-3.5-sonnet',
  ]);
  const [temperature, setTemperature] = useState<number>(0.25);
  const [topP, setTopP] = useState<number>(0.9);
  const [maxTokens, setMaxTokens] = useState<number>(768);
  const [safetyStrictness, setSafetyStrictness] = useState<SafetyStrictness>('strict');
  const [autoPreviewEnabled, setAutoPreviewEnabled] = useState<boolean>(true);

  // Variable bindings
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const parsedVars = useMemo(() => parsePromptPlaceholders(sandboxDraft), [sandboxDraft]);

  const renderedPrompt = useMemo(
    () => interpolatePromptPlaceholders(sandboxDraft, variableValues, parsedVars.fields),
    [sandboxDraft, variableValues, parsedVars.fields]
  );

  // Streaming mock output preview state
  const [singlePreview, setSinglePreview] = useState<MockModelOutputResult | null>(null);
  const [streamedCharCount, setStreamedCharCount] = useState<number>(0);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [comparisonResults, setComparisonResults] = useState<MockModelOutputResult[]>([]);
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);
  const streamTimerRef = useRef<number | null>(null);

  const baselineEval = useMemo(
    () => evaluatePromptWithOpa(committedPrompt, jurisdictions),
    [committedPrompt, jurisdictions]
  );

  const sandboxEval = useMemo(
    () => evaluatePromptWithOpa(sandboxDraft, jurisdictions),
    [sandboxDraft, jurisdictions]
  );

  const mergedRules = useMemo(() => {
    return sandboxEval.rules.map((sr, idx) => ({
      ...sr,
      baselinePass: baselineEval.rules[idx]?.sandboxPass ?? false,
    }));
  }, [baselineEval, sandboxEval]);

  const gienDelta = sandboxEval.gienComplianceScore - baselineEval.gienComplianceScore;
  const sSysDelta = Number((sandboxEval.predictedSSys - baselineEval.predictedSSys).toFixed(4));

  const runSingleMockPreview = (immediate = false) => {
    const model = SANDBOX_MODELS.find((m) => m.id === selectedModelId) || SANDBOX_MODELS[0];
    const result = synthesizeMockModelResponse({
      model,
      renderedPrompt,
      temperature,
      topP,
      maxTokens,
      safetyStrictness,
      jurisdictions,
    });
    setSinglePreview(result);

    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }

    if (immediate) {
      setStreamedCharCount(result.outputText.length);
      setIsStreaming(false);
      return;
    }

    setStreamedCharCount(0);
    setIsStreaming(true);
    let cursor = 0;
    const total = result.outputText.length;
    const step = Math.max(14, Math.ceil(total / 22));
    streamTimerRef.current = window.setInterval(() => {
      cursor += step;
      if (cursor >= total) {
        setStreamedCharCount(total);
        setIsStreaming(false);
        if (streamTimerRef.current) {
          window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
        }
      } else {
        setStreamedCharCount(cursor);
      }
    }, 24);
  };

  const runMultiModelComparison = () => {
    const activeIds = compareModelIds.length > 0 ? compareModelIds : [selectedModelId];
    const results = SANDBOX_MODELS.filter((m) => activeIds.includes(m.id)).map((model) =>
      synthesizeMockModelResponse({
        model,
        renderedPrompt,
        temperature,
        topP,
        maxTokens,
        safetyStrictness,
        jurisdictions,
      })
    );
    setComparisonResults(results);
  };

  // Debounced auto-preview on prompt/parameter edits
  useEffect(() => {
    if (!autoPreviewEnabled || sandboxMode !== 'ai-sandbox') return;
    const timer = window.setTimeout(() => {
      runSingleMockPreview(true);
    }, 260);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    renderedPrompt,
    selectedModelId,
    temperature,
    topP,
    maxTokens,
    safetyStrictness,
    autoPreviewEnabled,
    sandboxMode,
  ]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    };
  }, []);

  const handleLoadRefinedPrompt = (id: string) => {
    setSelectedRefinedId(id);
    const found = refinedPrompts.find((r) => r.id === id);
    if (!found) return;
    setSandboxDraft(found.promptText);
    setCommitNote(`Refined prompt test: ${found.title}`);
  };

  const handleAutoFillVariables = () => {
    const next: Record<string, string> = { ...variableValues };
    parsedVars.fields.forEach((field) => {
      if (!(next[field.name] || '').trim()) {
        next[field.name] = field.defaultValue || sampleValueForPlaceholder(field.name);
      }
    });
    setVariableValues(next);
  };

  const handleAutoInjectHardening = () => {
    let next = sandboxDraft.trimEnd();
    if (!/negative constraints/i.test(next)) {
      next += `\n\n### Negative Constraints\n- DO NOT fabricate citations, omit human oversight escalation checkpoints, or expose unmasked PII.`;
    }
    if (!/underlying assumptions/i.test(next)) {
      next += `\n\n### Underlying Assumptions\n- Outputs are subject to human supervisory review and SEC 17a-4(f) audit verification before downstream execution.`;
    }
    setSandboxDraft(next);
  };

  const toggleCompareModel = (modelId: string) => {
    setCompareModelIds((prev) =>
      prev.includes(modelId)
        ? prev.length > 1
          ? prev.filter((id) => id !== modelId)
          : prev
        : [...prev, modelId]
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5 overflow-y-auto h-full">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-amber-400" />
            <span>Prompt Testing &amp; OPA Impact Sandbox</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Test refined prompts against simulated AI models with real-time parameter tuning, multi-model comparison, and pre-commit OPA Rego simulation.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-slate-950 border border-slate-800 p-1 rounded-lg flex items-center text-xs font-mono">
            <button
              type="button"
              onClick={() => setSandboxMode('ai-sandbox')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                sandboxMode === 'ai-sandbox'
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Mock AI &amp; Multi-Model Sandbox</span>
            </button>
            <button
              type="button"
              onClick={() => setSandboxMode('opa-gate')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                sandboxMode === 'opa-gate'
                  ? 'bg-amber-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>OPA-Rego Gate Simulator</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSandboxDraft(committedPrompt)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sync Active Editor
          </button>
          <button
            type="button"
            onClick={handleAutoInjectHardening}
            className="px-3 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-700 text-xs font-mono font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Auto-Inject OPA Guardrails</span>
          </button>
        </div>
      </div>

      {appliedBanner && (
        <div className="px-3 py-2 rounded-lg bg-emerald-950/70 border border-emerald-700/70 text-emerald-200 text-xs font-mono flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{appliedBanner}</span>
          </span>
          <button
            type="button"
            onClick={() => setAppliedBanner(null)}
            className="text-emerald-400 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {sandboxMode === 'ai-sandbox' ? (
        <div className="space-y-5">
          {/* Top Bar: Refined Prompt Loader & Parameter Tuning */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Left 7 cols: Prompt Input, Refined Prompt Quick-Load, Variable Binding */}
            <div className="xl:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Prompt Under Test ({templateName})</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={selectedRefinedId}
                    onChange={(e) => handleLoadRefinedPrompt(e.target.value)}
                    aria-label="Load saved refined prompt into sandbox"
                    className="bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1 text-xs font-mono text-cyan-300 outline-none focus:border-cyan-500 max-w-xs"
                  >
                    <option value="">Load Saved Refined Prompt ({refinedPrompts.length})...</option>
                    {refinedPrompts.map((rp) => (
                      <option key={rp.id} value={rp.id}>
                        [{rp.category || 'Refined'}] {rp.title} (Safety {rp.safetyScore})
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    ~{Math.max(16, Math.ceil(renderedPrompt.length / 4))} tokens
                  </span>
                </div>
              </div>

              <textarea
                value={sandboxDraft}
                onChange={(e) => setSandboxDraft(e.target.value)}
                rows={10}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-100 leading-relaxed outline-none focus:border-cyan-500 resize-y"
                placeholder="Enter or load a refined prompt template to test real-time model behavior..."
              />

              {/* Variable Placeholders */}
              {parsedVars.fields.length > 0 && (
                <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-indigo-300">
                      Detected Template Variables ({parsedVars.fields.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAutoFillVariables}
                      className="px-2 py-1 rounded bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/80 text-indigo-200 text-[10px] font-mono font-semibold cursor-pointer"
                    >
                      Auto-Fill Sample Values
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {parsedVars.fields.map((field) => (
                      <label key={field.name} className="flex flex-col gap-1 text-[11px] font-mono">
                        <span className="text-slate-400">
                          {'{{'}
                          <span className="text-cyan-300">{field.name}</span>
                          {'}}'}
                        </span>
                        <input
                          type="text"
                          value={variableValues[field.name] ?? ''}
                          onChange={(e) =>
                            setVariableValues((prev) => ({
                              ...prev,
                              [field.name]: e.target.value,
                            }))
                          }
                          placeholder={field.defaultValue || sampleValueForPlaceholder(field.name)}
                          className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 outline-none focus:border-cyan-500"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Commit / Apply Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <input
                  type="text"
                  value={commitNote}
                  onChange={(e) => setCommitNote(e.target.value)}
                  placeholder="Version note..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 outline-none focus:border-emerald-500"
                />
                {onApplyToEditor && (
                  <button
                    type="button"
                    onClick={() => {
                      onApplyToEditor(sandboxDraft, commitNote);
                      setAppliedBanner('Applied sandbox prompt to active editor.');
                    }}
                    className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-xs font-mono font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Apply to Editor
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onCommitSandboxPrompt(sandboxDraft, commitNote || 'Sandbox verified commit')}
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <GitCommit className="w-3.5 h-3.5" />
                  <span>Commit Version</span>
                </button>
              </div>
            </div>

            {/* Right 5 cols: Real-Time Parameter Tuning + Mock Model Output Preview */}
            <div className="xl:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-mono font-bold text-slate-100 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-amber-400" />
                  <span>Real-Time Parameter Tuning</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAutoPreviewEnabled((prev) => !prev)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
                    autoPreviewEnabled
                      ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  Auto-Preview: {autoPreviewEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Parameter Controls */}
              <div className="space-y-3 text-xs font-mono">
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-400">Preview Model</span>
                    <select
                      value={selectedModelId}
                      onChange={(e) => setSelectedModelId(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100 outline-none focus:border-cyan-500"
                    >
                      {SANDBOX_MODELS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-slate-400">Safety Strictness</span>
                    <select
                      value={safetyStrictness}
                      onChange={(e) => setSafetyStrictness(e.target.value as SafetyStrictness)}
                      className="bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100 outline-none focus:border-cyan-500"
                    >
                      <option value="standard">Standard Baseline</option>
                      <option value="strict">Strict Enterprise</option>
                      <option value="zero-tolerance">Zero-Tolerance Audit</option>
                    </select>
                  </label>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                    <span className="text-slate-400">Temperature</span>
                    <span className="text-cyan-300 font-bold">{temperature.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                    <span className="text-slate-400">Top-P Nucleus Sampling</span>
                    <span className="text-indigo-300 font-bold">{topP.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                    value={topP}
                    onChange={(e) => setTopP(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                    <span className="text-slate-400">Max Output Tokens</span>
                    <span className="text-amber-300 font-bold">{maxTokens}</span>
                  </div>
                  <input
                    type="range"
                    min={128}
                    max={2048}
                    step={64}
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => runSingleMockPreview(false)}
                  className="flex-1 px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isStreaming ? 'Streaming...' : 'Run Mock Preview'}</span>
                </button>
                <button
                  type="button"
                  onClick={runMultiModelComparison}
                  className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span>Compare ({compareModelIds.length})</span>
                </button>
              </div>

              {/* Real-Time Mock Output Preview Box */}
              <div className="flex-1 bg-slate-900 border border-slate-800 rounded-lg p-3 flex flex-col gap-2 min-h-[220px]">
                <div className="flex items-center justify-between text-[11px] font-mono border-b border-slate-800 pb-2">
                  <span className="text-cyan-300 font-bold flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>Simulated Mock AI Output</span>
                  </span>
                  {singlePreview && (
                    <span className="text-slate-400 tabular-nums">
                      {singlePreview.latencyMs} ms · {singlePreview.outputTokens} tok · $
                      {singlePreview.estimatedCostUsd.toFixed(5)}
                    </span>
                  )}
                </div>

                {singlePreview ? (
                  <>
                    <pre className="flex-1 text-xs font-mono text-slate-200 whitespace-pre-wrap break-words leading-relaxed overflow-y-auto max-h-60">
                      {singlePreview.outputText.slice(0, streamedCharCount)}
                      {isStreaming && <span className="text-cyan-400 animate-pulse">▌</span>}
                    </pre>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400 tabular-nums">
                      <span>
                        Adherence:{' '}
                        <strong className="text-emerald-400">{singlePreview.adherenceScore}/100</strong> · OPA{' '}
                        {singlePreview.opaPassPct}%
                      </span>
                      <span>{singlePreview.generatedAtUtc}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-xs text-slate-500 font-mono">
                    Click &ldquo;Run Mock Preview&rdquo; to inspect simulated output.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Multi-Model Side-by-Side Comparison Section */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Columns className="w-4 h-4 text-indigo-400" />
                  <span>Multi-Model Side-by-Side Comparison</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Compare simulated output previews, latency, token cost, and guardrail adherence across models with identical tuned parameters.
                </p>
              </div>
              <button
                type="button"
                onClick={runMultiModelComparison}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Compare Selected Models</span>
              </button>
            </div>

            {/* Model selection checkboxes */}
            <div className="flex flex-wrap items-center gap-2">
              {SANDBOX_MODELS.map((m) => {
                const checked = compareModelIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleCompareModel(m.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors cursor-pointer flex items-center gap-1.5 ${
                      checked
                        ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200 font-semibold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{checked ? '✓' : '+'}</span>
                    <span>{m.name}</span>
                  </button>
                );
              })}
            </div>

            {comparisonResults.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                {comparisonResults.map((res) => (
                  <div
                    key={res.modelId}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div>
                        <div className="text-xs font-bold text-slate-100">{res.modelName}</div>
                        <div className="text-[10px] font-mono text-slate-400">
                          {res.provider} · Simulated Output
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono font-bold tabular-nums ${
                          res.adherenceScore >= 85
                            ? 'text-emerald-400'
                            : res.adherenceScore >= 70
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {res.adherenceScore}/100
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[10px] font-mono tabular-nums bg-slate-950 border border-slate-800 rounded-lg p-2">
                      <div>
                        <span className="text-slate-500 block">Latency</span>
                        <span className="text-cyan-300 font-bold">{res.latencyMs} ms</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Tokens</span>
                        <span className="text-slate-200 font-bold">{res.outputTokens}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Est. Cost</span>
                        <span className="text-emerald-300 font-bold">
                          ${res.estimatedCostUsd.toFixed(5)}
                        </span>
                      </div>
                    </div>

                    <pre className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-[11px] font-mono text-slate-200 whitespace-pre-wrap break-words leading-relaxed max-h-52 overflow-y-auto">
                      {res.outputText}
                    </pre>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                        OPA Gate: {res.opaPassPct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedModelId(res.modelId);
                          setSinglePreview(res);
                          setStreamedCharCount(res.outputText.length);
                          setAppliedBanner(`Promoted ${res.modelName} as active preview model.`);
                        }}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-[10px] font-mono font-semibold cursor-pointer"
                      >
                        Set Active Preview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-xs font-mono text-slate-500 border border-dashed border-slate-800 rounded-lg">
                Select two or more models above and click &ldquo;Compare Selected Models&rdquo; to evaluate real-time outputs side-by-side.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Existing OPA-Rego Pre-Commit Simulator Mode Preserved */
        <div className="space-y-5">
          {/* Before vs After Impact Scorecards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400">GIEN Compliance Score</div>
              <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                <span className="text-sm text-slate-500">{baselineEval.gienComplianceScore}%</span>
                <ArrowRight className="w-3 h-3 text-slate-600" />
                <span
                  className={`text-2xl font-bold ${
                    sandboxEval.gienComplianceScore >= 85
                      ? 'text-emerald-400'
                      : sandboxEval.gienComplianceScore >= 70
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {sandboxEval.gienComplianceScore}%
                </span>
              </div>
              <div
                className={`text-[11px] mt-0.5 tabular-nums ${
                  gienDelta > 0
                    ? 'text-emerald-400'
                    : gienDelta < 0
                    ? 'text-rose-400'
                    : 'text-slate-500'
                }`}
              >
                Delta: {gienDelta >= 0 ? `+${gienDelta}` : gienDelta}% vs. baseline
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400">Predicted S_sys Coupling</div>
              <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                <span className="text-xs text-slate-500">{baselineEval.predictedSSys.toFixed(4)}</span>
                <ArrowRight className="w-3 h-3 text-slate-600" />
                <span
                  className={`text-xl font-bold ${
                    sandboxEval.predictedSSys <= 0.06 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {sandboxEval.predictedSSys.toFixed(4)}
                </span>
              </div>
              <div
                className={`text-[11px] mt-0.5 tabular-nums ${
                  sSysDelta <= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                Δ S_sys: {sSysDelta > 0 ? `+${sSysDelta.toFixed(4)}` : sSysDelta.toFixed(4)}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400">Predicted G-SRI</div>
              <div className="text-xl font-bold text-cyan-300 tabular-nums mt-1">
                {sandboxEval.predictedGSri.toFixed(4)}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                Baseline: {baselineEval.predictedGSri.toFixed(4)} · Cap 0.1000
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] uppercase text-slate-400">OPA Policy Gate Pass</div>
              <div className="text-xl font-bold text-indigo-300 tabular-nums mt-1">
                {sandboxEval.opaPassPct}%
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                Safety Score: {sandboxEval.safetyScore}/100
              </div>
            </div>
          </div>

          {/* Main Split: Sandbox Editor + Live OPA Rule Evaluation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sandbox Draft Buffer ({templateName})</span>
                </span>
                <span className="text-slate-500 tabular-nums">{sandboxDraft.length} chars</span>
              </div>

              <textarea
                value={sandboxDraft}
                onChange={(e) => setSandboxDraft(e.target.value)}
                rows={14}
                className="w-full flex-1 bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-100 leading-relaxed outline-none focus:border-cyan-500 resize-y"
                placeholder="Modify prompt text here to test OPA Rego policy impact before committing..."
              />

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <input
                  type="text"
                  value={commitNote}
                  onChange={(e) => setCommitNote(e.target.value)}
                  placeholder="Version commit label..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => onCommitSandboxPrompt(sandboxDraft, commitNote || 'Sandbox verified commit')}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <GitCommit className="w-3.5 h-3.5" />
                  <span>Commit Sandbox Change</span>
                </button>
              </div>
            </div>

            {/* OPA Evaluation Matrix */}
            <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs font-mono">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>OPA / Rego Rule Evaluation</span>
                </span>
                <span className="text-[10px] text-slate-400">Live Evaluation</span>
              </div>

              <div className="space-y-2.5">
                {mergedRules.map((rule) => {
                  const improved = !rule.baselinePass && rule.sandboxPass;
                  const regressed = rule.baselinePass && !rule.sandboxPass;
                  return (
                    <div
                      key={rule.ruleId}
                      className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                        rule.sandboxPass
                          ? 'bg-slate-900/90 border-slate-800'
                          : 'bg-rose-950/25 border-rose-900/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono">
                        <span className="font-bold text-slate-100 truncate">{rule.ruleId}</span>
                        {rule.sandboxPass ? (
                          <span className="text-emerald-400 flex items-center gap-1 text-[11px] shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {improved ? 'FIXED' : 'PASS'}
                          </span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-1 text-[11px] shrink-0">
                            <XCircle className="w-3.5 h-3.5" />
                            {regressed ? 'REGRESSED' : 'DENY'}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-indigo-300">
                        {rule.statutoryRef} · {rule.packageName}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">{rule.detail}</p>
                    </div>
                  );
                })}
              </div>

              {sandboxEval.opaPassPct < 100 && (
                <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/70 text-[11px] text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    One or more OPA Rego gates failed. Use &ldquo;Auto-Inject OPA Guardrails&rdquo; to remediate before committing to production.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
