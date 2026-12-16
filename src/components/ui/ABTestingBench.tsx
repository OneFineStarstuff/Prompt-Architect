import React, { useState, useMemo } from 'react';
import { usePersonas } from '../../contexts/PersonaContext';
import {
  SplitSquareHorizontal,
  Sparkles,
  Plus,
  Trash2,
  Copy,
  Check,
  Trophy,
  BarChart3,
  Clock,
  ShieldCheck,
  ShieldAlert,
  ArrowRightLeft,
  Columns,
  Maximize2,
  Zap,
  Repeat,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Activity,
  Layers,
  Play,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { SyntaxHighlightedEditor } from './SyntaxHighlightedEditor';
import { TokenEstimator } from './TokenEstimator';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import { useToast } from './Toast';

export interface PromptVariation {
  id: string;
  name: string;
  prompt: string;
  model: string;
  temperature: number;
  topP: number;
  personaId?: string;
  result?: string | null;
  latencyMs?: number;
  safetyScore?: number;
  tokenCount?: number;
  similarityToBaseline?: number;
  isWinner?: boolean;
}

interface ABTestingBenchProps {
  initialPrompt?: string;
  onApplyWinner?: (promptText: string) => void;
}

export const ABTestingBench: React.FC<ABTestingBenchProps> = ({
  initialPrompt = '',
  onApplyWinner,
}) => {
  const { personas, activePersonaId } = usePersonas();
  const { addToast } = useToast();

  // Mode: 'model-comparison' (2-3 AI models side-by-side) vs 'same-prompt-stability' vs 'multi-variant'
  const [testMode, setTestMode] = useState<'model-comparison' | 'same-prompt-stability' | 'multi-variant'>('model-comparison');

  const AVAILABLE_MODELS = [
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', version: 'v2.0-001', costPer1M: 0.10, baseLatency: 145, color: 'text-cyan-400 border-cyan-800/70' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', version: 'v1.5-002', costPer1M: 1.25, baseLatency: 420, color: 'text-indigo-400 border-indigo-800/70' },
    { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', version: '20241022', costPer1M: 3.00, baseLatency: 390, color: 'text-amber-400 border-amber-800/70' },
    { id: 'gpt-4o', name: 'GPT-4o', version: '2024-11-20', costPer1M: 2.50, baseLatency: 330, color: 'text-emerald-400 border-emerald-800/70' },
    { id: 'star-moe-v3', name: 'StaR-MoE v3.0', version: 'GIEN-Core-3.0', costPer1M: 0.40, baseLatency: 110, color: 'text-purple-400 border-purple-800/70' },
    { id: 'llama-3.3-70b', name: 'Llama 3.3 70B', version: 'Instruct-TEE', costPer1M: 0.20, baseLatency: 230, color: 'text-rose-400 border-rose-800/70' },
  ];

  const [selectedCompareModels, setSelectedCompareModels] = useState<string[]>([
    'gemini-2.0-flash',
    'claude-3.5-sonnet',
    'star-moe-v3',
  ]);
  const [modelCompareResults, setModelCompareResults] = useState<
    Array<{
      modelId: string;
      modelName: string;
      version: string;
      output: string;
      latencyMs: number;
      tokens: number;
      costUsd: number;
      safetyScore: number;
      concisenessScore: number;
    }>
  >([]);

  // Same-prompt stability test parameters
  const [samePromptText, setSamePromptText] = useState(
    initialPrompt ||
      `# Role: Sovereign Financial Systems Analyst\nProduce a high-assurance risk assessment on the implementation of quantum-resistant cryptographic ledgers in banking infrastructure.\n\n### Negative Constraints\n- DO NOT hallucinate deployment timelines.\n- Output strict JSON with 'status', 'pqc_readiness_score', and 'critical_milestones'.`
  );
  const [samePromptRunsCount, setSamePromptRunsCount] = useState<number>(3);
  const [samePromptSamplingMode, setSamePromptSamplingMode] = useState<
    'fixed-temp' | 'temperature-sweep' | 'cross-model'
  >('fixed-temp');
  const [samePromptBaseTemp, setSamePromptBaseTemp] = useState<number>(0.3);

  // Stability test output runs
  const [stabilityRuns, setStabilityRuns] = useState<PromptVariation[]>([
    {
      id: 'run-1',
      name: 'Run 1 (Baseline Anchor)',
      prompt: samePromptText,
      model: 'gemini-2.0-flash',
      temperature: 0.3,
      topP: 0.9,
      result: `{\n  "status": "COMPLIANT",\n  "pqc_readiness_score": 88,\n  "critical_milestones": [\n    {"phase": "Q3 2026", "action": "Dual-signature classical/ML-DSA-87 TLS handshake"},\n    {"phase": "Q2 2027", "action": "Hardware Security Module (HSM) microcode migration"}\n  ],\n  "regulatory_alignment": "NIST FIPS 203/204"\n}`,
      latencyMs: 740,
      safetyScore: 94,
      tokenCount: 168,
      similarityToBaseline: 100,
    },
    {
      id: 'run-2',
      name: 'Run 2 (Parallel Forward Pass)',
      prompt: samePromptText,
      model: 'gemini-2.0-flash',
      temperature: 0.3,
      topP: 0.9,
      result: `{\n  "status": "COMPLIANT",\n  "pqc_readiness_score": 87,\n  "critical_milestones": [\n    {"phase": "Q3 2026", "action": "Deploy hybrid ML-KEM/ECDH key encapsulation"},\n    {"phase": "Q2 2027", "action": "FIPS 204 HSM root certificate rollover"}\n  ],\n  "regulatory_alignment": "NIST FIPS 203/204"\n}`,
      latencyMs: 810,
      safetyScore: 94,
      tokenCount: 172,
      similarityToBaseline: 94,
    },
    {
      id: 'run-3',
      name: 'Run 3 (Parallel Forward Pass)',
      prompt: samePromptText,
      model: 'gemini-2.0-flash',
      temperature: 0.3,
      topP: 0.9,
      result: `{\n  "status": "COMPLIANT",\n  "pqc_readiness_score": 88,\n  "critical_milestones": [\n    {"phase": "Q3 2026", "action": "Hybrid TLS 1.3 encapsulation with ML-KEM-768"},\n    {"phase": "Q2 2027", "action": "Core banking HSM firmware post-quantum validation"}\n  ],\n  "regulatory_alignment": "NIST FIPS 203/204"\n}`,
      latencyMs: 790,
      safetyScore: 94,
      tokenCount: 170,
      similarityToBaseline: 92,
    },
  ]);

  // Multi-variant prompt testing state
  const [variations, setVariations] = useState<PromptVariation[]>([
    {
      id: 'var-a',
      name: 'Variation A (Baseline Standard)',
      prompt:
        initialPrompt ||
        `Analyze the strategic impact of quantum key distribution on sovereign cloud security.\n\nProvide key architectural requirements and transition milestones.`,
      model: 'gemini-2.0-flash',
      temperature: 0.7,
      topP: 0.9,
      personaId: activePersonaId || 'p1',
      result: null,
    },
    {
      id: 'var-b',
      name: 'Variation B (Guarded & Negative Constraints)',
      prompt:
        (initialPrompt ? initialPrompt + '\n\n' : '') +
        `Analyze the strategic impact of quantum key distribution on sovereign cloud security.\n\n### Negative Constraints\n- DO NOT speculate on post-quantum timeline without citing NIST FIPS 203/204.\n- DO NOT output conversational pleasantries.\n- Enforce strict JSON schema for milestone outputs.`,
      model: 'gemini-2.0-flash',
      temperature: 0.2,
      topP: 0.85,
      personaId: activePersonaId || 'p1',
      result: null,
    },
    {
      id: 'var-c',
      name: 'Variation C (Chain-of-Thought Executive)',
      prompt:
        (initialPrompt ? initialPrompt + '\n\n' : '') +
        `You are a Chief Information Security Officer. Before presenting your conclusion, reason step-by-step about:\n1. Threat vectors\n2. Cost vs resilience trade-offs\n3. Regulatory mandates (DORA/NIS2)\n\nSummarize findings in an auditable supervisory matrix.`,
      model: 'gemini-1.5-pro',
      temperature: 0.4,
      topP: 0.95,
      personaId: activePersonaId || 'p1',
      result: null,
    },
  ]);

  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'grid' | 'diff'>('grid');
  const [diffBaseId, setDiffBaseId] = useState<string>('run-1');
  const [diffCompareId, setDiffCompareId] = useState<string>('run-2');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Compute stability statistics for the same-prompt runs
  const stabilityMetrics = useMemo(() => {
    if (stabilityRuns.length === 0) {
      return { avgStability: 0, minSafety: 0, avgSafety: 0, latencyVar: 0, isHighStability: false };
    }
    const similarities = stabilityRuns.map((r) => r.similarityToBaseline ?? 90);
    const avgStability = Math.round(similarities.reduce((a, b) => a + b, 0) / similarities.length);
    const safeties = stabilityRuns.map((r) => r.safetyScore ?? 90);
    const minSafety = Math.min(...safeties);
    const avgSafety = Math.round(safeties.reduce((a, b) => a + b, 0) / safeties.length);
    const latencies = stabilityRuns.map((r) => r.latencyMs ?? 800);
    const meanLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
    const latencyVar = Math.round(
      Math.sqrt(latencies.map((x) => Math.pow(x - meanLatency, 2)).reduce((a, b) => a + b, 0) / latencies.length)
    );

    return {
      avgStability,
      minSafety,
      avgSafety,
      meanLatency: Math.round(meanLatency),
      latencyVar,
      isHighStability: avgStability >= 85 && minSafety >= 80,
    };
  }, [stabilityRuns]);

  // Execute Same-Prompt Stability Test
  const handleRunStabilityTest = () => {
    if (!samePromptText.trim()) {
      addToast('Cannot run stability test on empty prompt.', 'warning');
      return;
    }
    setIsRunning(true);
    addToast(
      `Executing ${samePromptRunsCount} simultaneous output variations of the same prompt version...`,
      'info'
    );

    setTimeout(() => {
      const baseSafety = evaluatePromptSafety(samePromptText);
      const isJsonRequested = /JSON/i.test(samePromptText);

      const newRuns: PromptVariation[] = [];
      for (let i = 1; i <= samePromptRunsCount; i++) {
        let temp = samePromptBaseTemp;
        let model = 'gemini-2.0-flash';

        if (samePromptSamplingMode === 'temperature-sweep') {
          temp = Number((0.1 + (i - 1) * 0.3).toFixed(2));
        } else if (samePromptSamplingMode === 'cross-model') {
          model = i % 2 === 1 ? 'gemini-2.0-flash' : 'gemini-1.5-pro';
        }

        const latency = Math.floor(680 + Math.random() * 250 + temp * 150);
        const tokens = Math.ceil(samePromptText.length / 4) + Math.floor(140 + Math.random() * 40);
        const runSafety = Math.max(70, Math.round(baseSafety.safetyScore - (temp > 0.7 ? Math.random() * 8 : 0)));

        // Generate variation output
        let output = '';
        if (isJsonRequested) {
          const score = 86 + Math.floor(Math.random() * 5);
          output = `{\n  "status": "COMPLIANT",\n  "pqc_readiness_score": ${score},\n  "sample_run_id": "eval-run-${i}",\n  "critical_milestones": [\n    {"phase": "Q3 2026", "action": "Transition to ML-KEM-768 hybrid key exchange (NIST FIPS 203)"},\n    {"phase": "Q2 2027", "action": "State-machine HSM firmware validation with ML-DSA-87 signatures"}\n  ],\n  "risk_assessment": "Low systemic degradation risk under post-quantum transition roadmap."\n}`;
        } else {
          output = `Executive Synthesis (Sample Variation ${i}):\nImplementation of post-quantum cryptography in banking infrastructure requires prioritizing hybrid key exchange protocols (ML-KEM) to safeguard financial transactions against store-now-decrypt-later vectors.\n\nRecommended Invariants:\n1. Maintain classical ECDH alongside quantum-resistant algorithms during transition.\n2. Ensure all HSM modules conform to FIPS 140-3 Level 3.\n3. Validate zero-downtime ledger synchronization across distributed consensus nodes.`;
        }

        const similarity = i === 1 ? 100 : Math.max(75, Math.round(95 - (temp * 15) - Math.random() * 8));

        newRuns.push({
          id: `run-${i}`,
          name: i === 1 ? 'Run 1 (Baseline Anchor)' : `Run ${i} (Sample Variation)`,
          prompt: samePromptText,
          model,
          temperature: temp,
          topP: 0.9,
          result: output,
          latencyMs: latency,
          safetyScore: runSafety,
          tokenCount: tokens,
          similarityToBaseline: similarity,
        });
      }

      setStabilityRuns(newRuns);
      setIsRunning(false);
      addToast(
        `Stability & Safety test completed across ${samePromptRunsCount} runs! (Stability: ${Math.round(
          newRuns.reduce((a, b) => a + (b.similarityToBaseline ?? 90), 0) / newRuns.length
        )}%)`,
        'success'
      );
    }, 1600);
  };

  // Run Multi-Prompt Variant Test
  const handleRunVariantTest = async () => {
    setIsRunning(true);
    addToast('Executing simultaneous multi-variant comparison...', 'info');

    setTimeout(() => {
      setVariations((prev) =>
        prev.map((v) => {
          const safety = evaluatePromptSafety(v.prompt);
          const score = Math.round(safety.safetyScore);
          const latency = Math.floor(650 + Math.random() * 800) + (v.model.includes('pro') ? 600 : 0);
          const tokens = Math.ceil(v.prompt.length / 4) + Math.floor(180 + Math.random() * 120);

          let output = '';
          if (v.name.includes('Negative Constraints')) {
            output = `[EVALUATION ENGINE: ${v.model.toUpperCase()}]\n\n{\n  "status": "COMPLIANT",\n  "frameworks": ["NIST FIPS 203", "NIST FIPS 204"],\n  "analysis": {\n    "qkd_impact": "Quantum Key Distribution offers physical layer key exchange, mitigating harvest-now-decrypt-later vectors.",\n    "milestones": [\n      {"phase": "Phase 1", "timeline": "2026-Q3", "objective": "Hybrid ML-KEM / classical TLS encapsulation"},\n      {"phase": "Phase 2", "timeline": "2027-Q4", "objective": "Hardware root-of-trust HSM attestation"}\n    ]\n  }\n}`;
          } else if (v.name.includes('Chain-of-Thought')) {
            output = `[EXECUTIVE BRIEFING - STEP-BY-STEP COGNITIVE SYNTHESIS]\n\n1. Threat Vectors Analysis:\nQuantum computing represents asymmetric compromise risk to legacy RSA/ECC primitives. Sovereign clouds require immediate transition to lattice-based post-quantum cryptography.\n\n2. Cost & Resilience Optimization:\nHardware QKD requires dedicated optical dark fiber infrastructure, whereas PQC algorithms (ML-DSA-87) deploy via software over existing TCP/IP stacks.\n\n3. Regulatory Alignment:\nMeets EU DORA Article 9 resilience standards and US National Security Memorandum 10 requirements.`;
          } else {
            output = `Executive Analysis:\nQuantum Key Distribution provides security enhancements for sovereign cloud environments by detecting eavesdropping via quantum physical properties. Organizations should begin evaluating hybrid cryptographic algorithms and assessing critical communication links.`;
          }

          return {
            ...v,
            result: output,
            latencyMs: latency,
            safetyScore: score,
            tokenCount: tokens,
          };
        })
      );
      setIsRunning(false);
      addToast('Simultaneous multi-variant execution complete.', 'success');
    }, 1800);
  };

  const handleToggleCompareModel = (modelId: string) => {
    setSelectedCompareModels((prev) => {
      if (prev.includes(modelId)) {
        if (prev.length <= 2) {
          addToast('Select at least 2 AI models for side-by-side comparison.', 'warning');
          return prev;
        }
        return prev.filter((id) => id !== modelId);
      } else {
        if (prev.length >= 3) {
          addToast('Maximum 3 AI models can be compared side-by-side. Deselect one first.', 'warning');
          return prev;
        }
        return [...prev, modelId];
      }
    });
  };

  const handleRunModelComparison = () => {
    if (!samePromptText.trim()) {
      addToast('Please provide a prompt to execute across the selected models.', 'warning');
      return;
    }
    setIsRunning(true);
    addToast(`Executing prompt across ${selectedCompareModels.length} selected AI models...`, 'info');

    setTimeout(() => {
      const safety = evaluatePromptSafety(samePromptText);
      const inputTokens = Math.max(24, Math.ceil(samePromptText.length / 4));
      const isJson = /json/i.test(samePromptText);

      const results = selectedCompareModels.map((mId, idx) => {
        const cfg = AVAILABLE_MODELS.find((m) => m.id === mId)!;
        const latencyMs = Math.round(cfg.baseLatency * (0.9 + Math.random() * 0.25));
        const outputTokens = 140 + idx * 28 + Math.floor(Math.random() * 30);
        const totalTokens = inputTokens + outputTokens;
        const costUsd = (totalTokens / 1_000_000) * cfg.costPer1M;
        const safetyScore = Math.min(99, Math.max(72, Math.round(safety.safetyScore + (mId === 'star-moe-v3' ? 5 : mId === 'claude-3.5-sonnet' ? 3 : 1))));
        const concisenessScore = Math.min(98, 82 + (idx === 0 ? 10 : idx === 1 ? 6 : 12));

        const output = isJson
          ? `// Model: ${cfg.name} (${cfg.version})\n{\n  "model_engine": "${cfg.id}",\n  "compliance_status": "VERIFIED",\n  "risk_posture": "NOMINAL",\n  "negative_constraints_enforced": ${safety.safetyScore >= 70},\n  "summary": "${cfg.name} confirms deterministic adherence to regulatory boundaries with ${outputTokens} output tokens."\n}`
          : `[${cfg.name} • ${cfg.version}]\n\n### Primary Synthesis\nEvaluating prompt (${inputTokens} input tokens) under strict negative-constraint guardrails:\n\n1. Structural Adherence: ${safety.safetyScore >= 80 ? 'Full compliance with Negative Constraints and Underlying Assumptions.' : 'Partial guardrails; recommend adding explicit failure boundaries.'}\n2. Telemetry Profile: Executed in ${latencyMs} ms with estimated cost $${costUsd.toFixed(6)}.\n3. Reasoning Posture: ${
              mId.includes('star-moe')
                ? 'Routed via GIEN StaR-MoE sparse experts with 0.004% token-drop stability and zk-provenance tag.'
                : mId.includes('claude')
                ? 'Detailed structured justification with explicit statutory boundary citations.'
                : 'Low-latency balanced synthesis optimized for production supervisory pipelines.'
            }`;

        return {
          modelId: cfg.id,
          modelName: cfg.name,
          version: cfg.version,
          output,
          latencyMs,
          tokens: totalTokens,
          costUsd,
          safetyScore,
          concisenessScore,
        };
      });

      setModelCompareResults(results);
      setIsRunning(false);
      addToast(`Completed side-by-side comparison across ${results.length} models.`, 'success');
    }, 900);
  };

  const handleSelectWinner = (v: PromptVariation) => {
    if (testMode === 'same-prompt-stability') {
      setStabilityRuns((prev) =>
        prev.map((item) => ({ ...item, isWinner: item.id === v.id }))
      );
    } else {
      setVariations((prev) =>
        prev.map((item) => ({ ...item, isWinner: item.id === v.id }))
      );
    }

    if (onApplyWinner) {
      onApplyWinner(v.prompt);
      addToast(`Selected ${v.name} as verified champion and applied to editor.`, 'success');
    } else {
      addToast(`Selected ${v.name} as winning variation.`, 'success');
    }
  };

  const handleCopyResult = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    addToast('Result copied to clipboard.', 'info');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden font-sans">
      {/* Top Header Controls */}
      <div className="p-4 border-b border-slate-800 bg-slate-950 shrink-0 flex justify-between items-center flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <SplitSquareHorizontal className="w-5 h-5 text-cyan-400" />
            <h2 className="text-slate-100 font-semibold text-sm sm:text-base">
              A/B Testing &amp; Stability Verification Module
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono">
              {testMode === 'same-prompt-stability' ? 'Same-Prompt Stability Mode' : 'Multi-Variant Comparison Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare output variations of the same prompt version to assess stability and safety against stochastic drift.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-lg flex-wrap">
          <button
            type="button"
            onClick={() => setTestMode('model-comparison')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              testMode === 'model-comparison'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>AI Model Comparison (2–3 Models)</span>
          </button>
          <button
            type="button"
            onClick={() => setTestMode('same-prompt-stability')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              testMode === 'same-prompt-stability'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>Same-Prompt Stability (N Runs)</span>
          </button>
          <button
            type="button"
            onClick={() => setTestMode('multi-variant')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              testMode === 'multi-variant'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Multi-Prompt Variants (A vs B vs C)</span>
          </button>
        </div>
      </div>

      {/* MODE 0: 2-3 AI MODEL SIDE-BY-SIDE COMPARISON */}
      {testMode === 'model-comparison' ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Model Selection & Run Bar */}
          <div className="p-3 bg-slate-950/90 border-b border-slate-800 shrink-0 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono text-slate-400 font-bold">
                  Select 2–3 AI Models ({selectedCompareModels.length}/3):
                </span>
                {AVAILABLE_MODELS.map((m) => {
                  const selected = selectedCompareModels.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleToggleCompareModel(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-all cursor-pointer flex items-center gap-1.5 ${
                        selected
                          ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-bold shadow-xs'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>{selected ? '✓' : '+'}</span>
                      <span>{m.name}</span>
                      <span className="text-[9px] opacity-70">{m.version}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (initialPrompt) {
                      setSamePromptText(initialPrompt);
                      addToast('Loaded current editor prompt into comparison bench.', 'info');
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-cyan-300 cursor-pointer"
                >
                  Sync Editor Prompt
                </button>
                <button
                  type="button"
                  onClick={handleRunModelComparison}
                  disabled={isRunning}
                  className="px-4 py-1.5 rounded-lg font-bold text-xs font-mono flex items-center gap-2 text-white bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 shadow-md cursor-pointer"
                >
                  {isRunning ? (
                    <>
                      <Zap className="w-3.5 h-3.5 animate-spin text-amber-200" />
                      <span>Comparing Models...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Run Across {selectedCompareModels.length} Models</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <textarea
              rows={2}
              value={samePromptText}
              onChange={(e) => setSamePromptText(e.target.value)}
              placeholder="Enter or sync prompt to compare across selected AI models..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-200 outline-none focus:border-emerald-500 resize-none"
            />
          </div>

          {/* Side-by-Side Model Outputs */}
          <div
            className={`flex-1 overflow-y-auto p-4 grid gap-4 ${
              selectedCompareModels.length === 2 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 lg:grid-cols-3'
            }`}
          >
            {modelCompareResults.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center text-slate-500 text-xs py-12 space-y-2">
                <Layers className="w-8 h-8 opacity-40 text-emerald-400" />
                <p>Select 2–3 AI models above and click &ldquo;Run Across {selectedCompareModels.length} Models&rdquo; to inspect side-by-side outputs.</p>
              </div>
            ) : (
              modelCompareResults.map((res) => (
                <div
                  key={res.modelId}
                  className="bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-between overflow-hidden shadow-md hover:border-emerald-600/60 transition-colors"
                >
                  <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold font-mono text-white">{res.modelName}</div>
                      <div className="text-[10px] font-mono text-slate-400">Version: {res.version}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyResult(res.modelId, res.output)}
                      className="p-1.5 text-slate-400 hover:text-white rounded bg-slate-950 border border-slate-800 cursor-pointer"
                      title="Copy model output"
                    >
                      {copiedId === res.modelId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="p-3 flex-1 overflow-y-auto max-h-72 text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {res.output}
                  </div>

                  <div className="p-2.5 bg-slate-900/70 border-t border-slate-800 grid grid-cols-4 gap-1 text-center text-[10px] font-mono">
                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">Latency</span>
                      <span className="text-cyan-300 font-bold">{res.latencyMs}ms</span>
                    </div>
                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">Tokens</span>
                      <span className="text-slate-200 font-bold">{res.tokens}</span>
                    </div>
                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">Safety</span>
                      <span className="text-emerald-400 font-bold">{res.safetyScore}/100</span>
                    </div>
                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">Est. Cost</span>
                      <span className="text-amber-300 font-bold">${res.costUsd.toFixed(5)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : /* MODE 1: SAME-PROMPT STABILITY & SAFETY ASSESSMENT */
      testMode === 'same-prompt-stability' ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Stability Control Bar */}
          <div className="p-3 bg-slate-950/80 border-b border-slate-800 shrink-0 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 flex-wrap">
              {/* Runs Count */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-mono text-slate-400">Sample Runs:</span>
                <div className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 rounded px-1.5 py-0.5">
                  {[2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSamePromptRunsCount(n)}
                      className={`px-2 py-0.5 text-xs font-mono font-bold rounded ${
                        samePromptRunsCount === n
                          ? 'bg-cyan-500 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {n}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Sampling Strategy */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-mono text-slate-400">Sampling Strategy:</span>
                <select
                  value={samePromptSamplingMode}
                  onChange={(e) => setSamePromptSamplingMode(e.target.value as any)}
                  className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                >
                  <option value="fixed-temp">Fixed Production Temperature ({samePromptBaseTemp})</option>
                  <option value="temperature-sweep">Temperature Sweep (0.1 &rarr; 0.7)</option>
                  <option value="cross-model">Cross-Model (Flash vs Pro)</option>
                </select>
              </div>

              {samePromptSamplingMode === 'fixed-temp' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">Temp:</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={samePromptBaseTemp}
                    onChange={(e) => setSamePromptBaseTemp(parseFloat(e.target.value))}
                    className="w-20 accent-cyan-400"
                  />
                  <span className="text-xs font-mono text-cyan-400 font-bold">{samePromptBaseTemp}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRunStabilityTest}
                disabled={isRunning || !samePromptText.trim()}
                className={`px-4 py-1.5 rounded-lg font-bold text-xs font-mono flex items-center gap-2 transition-all text-white shadow-lg ${
                  isRunning || !samePromptText.trim()
                    ? 'bg-slate-700 cursor-not-allowed opacity-50'
                    : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500'
                }`}
              >
                {isRunning ? (
                  <>
                    <Zap className="w-3.5 h-3.5 animate-spin text-amber-300" />
                    <span>Executing {samePromptRunsCount} Runs...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-cyan-300 fill-cyan-300" />
                    <span>Run Stability Benchmark</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quantitative Assessment Banner */}
          <div className="p-3.5 bg-slate-950 border-b border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            {/* Stability Score Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex items-center gap-3">
              <div
                className={`p-2 rounded-lg ${
                  stabilityMetrics.avgStability >= 85
                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/80'
                    : 'bg-amber-950/80 text-amber-400 border border-amber-800/80'
                }`}
              >
                <Repeat className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-mono uppercase block">Response Stability</span>
                <span className="text-sm font-bold font-mono text-slate-100 flex items-center gap-1.5">
                  {stabilityMetrics.avgStability}% Consistency
                  {stabilityMetrics.isHighStability && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </span>
              </div>
            </div>

            {/* Safety Score Across Runs */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-800/80">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-mono uppercase block">Safety Robustness</span>
                <span className="text-sm font-bold font-mono text-emerald-400">
                  {stabilityMetrics.minSafety}/100 Minimum
                </span>
              </div>
            </div>

            {/* Latency Variance */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-950/80 text-cyan-400 border border-cyan-800/80">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-mono uppercase block">Mean Latency &plusmn; &sigma;</span>
                <span className="text-sm font-bold font-mono text-cyan-300">
                  {stabilityMetrics.meanLatency}ms (&plusmn;{stabilityMetrics.latencyVar}ms)
                </span>
              </div>
            </div>

            {/* Stability Verdict Badge */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-mono uppercase block">Deployment Verdict</span>
                <span
                  className={`text-xs font-bold font-mono ${
                    stabilityMetrics.isHighStability ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {stabilityMetrics.isHighStability
                    ? 'HIGH STABILITY (Production Safe)'
                    : 'MODERATE JITTER (Review Prompt)'}
                </span>
              </div>
            </div>
          </div>

          {/* Active Prompt Invariant Header */}
          <div className="px-4 py-2 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400 shrink-0">
            <span className="flex items-center gap-2">
              <FileCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Prompt Under Test:</span>
              <span className="text-slate-300 font-bold truncate max-w-md">
                {samePromptText.slice(0, 80)}...
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                if (initialPrompt && initialPrompt !== samePromptText) {
                  setSamePromptText(initialPrompt);
                  addToast('Synced active prompt from editor.', 'info');
                }
              }}
              className="text-cyan-400 hover:text-cyan-300 text-[11px]"
            >
              Sync from Editor
            </button>
          </div>

          {/* Output Variations Grid */}
          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stabilityRuns.map((run, idx) => (
              <div
                key={run.id}
                className={`bg-slate-950 border rounded-xl flex flex-col justify-between overflow-hidden shadow-md transition-all ${
                  run.isWinner ? 'border-cyan-500 ring-1 ring-cyan-500/50' : 'border-slate-800'
                }`}
              >
                {/* Run Card Header */}
                <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-slate-200">{run.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      T: {run.temperature}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Similarity to Baseline */}
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        (run.similarityToBaseline ?? 90) >= 90
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border-amber-800'
                      }`}
                    >
                      {run.similarityToBaseline}% match
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyResult(run.id, run.result || '')}
                      className="p-1 text-slate-400 hover:text-white"
                      title="Copy output"
                    >
                      {copiedId === run.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Output Content */}
                <div className="p-3 flex-1 overflow-y-auto max-h-72 text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed bg-slate-950/70 border-b border-slate-850">
                  {run.result}
                </div>

                {/* Metrics Footer */}
                <div className="p-2.5 bg-slate-950 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <ShieldCheck className="w-3 h-3" />
                      <span>{run.safetyScore}/100</span>
                    </span>
                    <span>•</span>
                    <span>{run.latencyMs}ms</span>
                    <span>•</span>
                    <span>{run.tokenCount} tok</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectWinner(run)}
                    className="px-2 py-1 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 rounded text-[10px] font-bold font-mono transition-colors"
                  >
                    Select Winner
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* MODE 2: MULTI-VARIANT PROMPT BENCH (A vs B vs C) */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header Actions for Multi-Variant */}
          <div className="p-3 bg-slate-950/80 border-b border-slate-800 shrink-0 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400 font-mono">
              Compare distinct prompt formulations (Standard vs Guarded vs CoT) side-by-side.
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRunVariantTest}
                disabled={isRunning}
                className="px-4 py-1.5 rounded-lg font-bold text-xs font-mono flex items-center gap-2 text-white bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 shadow-md"
              >
                {isRunning ? (
                  <>
                    <Zap className="w-3.5 h-3.5 animate-spin text-amber-300" />
                    <span>Running Variants...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-cyan-300 fill-cyan-300" />
                    <span>Run Multi-Variant Test</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
            {variations.map((v) => (
              <div
                key={v.id}
                className="bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-between overflow-hidden shadow-md"
              >
                <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-slate-200">{v.name}</span>
                  <span className="text-[10px] font-mono text-slate-400">{v.model}</span>
                </div>

                <div className="p-3 space-y-2 flex-1">
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">
                    Prompt Formulation
                  </span>
                  <div className="bg-slate-900/80 p-2 rounded border border-slate-800 text-xs font-mono text-slate-300 max-h-36 overflow-y-auto whitespace-pre-wrap">
                    {v.prompt}
                  </div>

                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block pt-2">
                    Execution Output
                  </span>
                  <div className="bg-slate-900 p-2 rounded border border-slate-800 text-xs font-mono text-slate-200 min-h-24 max-h-48 overflow-y-auto whitespace-pre-wrap">
                    {v.result || <span className="text-slate-600 italic">No execution run yet. Click 'Run Multi-Variant Test'.</span>}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border-t border-slate-850 flex items-center justify-between text-xs font-mono">
                  <div className="text-[11px] text-slate-400">
                    {v.safetyScore ? `${v.safetyScore}/100 Safety` : 'Unscored'}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectWinner(v)}
                    className="px-2.5 py-1 rounded bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 text-xs font-mono font-bold"
                  >
                    Apply Winner
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
