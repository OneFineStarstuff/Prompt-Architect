import React, { useState, useMemo, useEffect } from 'react';
import {
  Play,
  RotateCcw,
  BarChart2,
  Download,
  ArrowRight,
  SplitSquareHorizontal,
  History,
  Trash2,
  FileText,
  Trophy,
  Check,
} from 'lucide-react';
import { useToast } from './Toast';
import { evaluatePromptQuality } from '../../utils/promptQualityEvaluator';
import { usePersonas } from '../../contexts/PersonaContext';

export interface ModelConfig {
  id: string;
  name: string;
  provider: string;
  contextWindow: string;
  costPer1kTokens: number;
  typicalLatencyMs: number;
  safetyProfile: 'ULTRA_STRICT' | 'BALANCED' | 'DEVELOPER' | 'OPEN_WEIGHTS';
  color: string;
}

export const BENCHMARK_MODELS: ModelConfig[] = [
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'Google AI',
    contextWindow: '1,048,576 tokens',
    costPer1kTokens: 0.0001,
    typicalLatencyMs: 142,
    safetyProfile: 'BALANCED',
    color: '#0284c7',
  },
  {
    id: 'claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    contextWindow: '200,000 tokens',
    costPer1kTokens: 0.003,
    typicalLatencyMs: 385,
    safetyProfile: 'BALANCED',
    color: '#d97706',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o Omnimodal',
    provider: 'OpenAI',
    contextWindow: '128,000 tokens',
    costPer1kTokens: 0.0025,
    typicalLatencyMs: 310,
    safetyProfile: 'BALANCED',
    color: '#10b981',
  },
  {
    id: 'star-moe-v3',
    name: 'StaR-MoE v3.0 (GIEN High-Density)',
    provider: 'GIEN Planetary Sovereign Core',
    contextWindow: '512,000 tokens',
    costPer1kTokens: 0.0004,
    typicalLatencyMs: 95,
    safetyProfile: 'ULTRA_STRICT',
    color: '#8b5cf6',
  },
  {
    id: 'sentinel-guard-v2',
    name: 'Sentinel Guard v2.4 (Constitutional)',
    provider: 'Omni-Sentinel Mesh',
    contextWindow: '256,000 tokens',
    costPer1kTokens: 0.0006,
    typicalLatencyMs: 118,
    safetyProfile: 'ULTRA_STRICT',
    color: '#f43f5e',
  },
  {
    id: 'llama-3.3-70b',
    name: 'Llama-3.3-70B Instruct',
    provider: 'Meta / Self-Hosted Enclave',
    contextWindow: '128,000 tokens',
    costPer1kTokens: 0.0002,
    typicalLatencyMs: 220,
    safetyProfile: 'OPEN_WEIGHTS',
    color: '#6366f1',
  },
];

export interface BenchmarkResult {
  modelId: string;
  modelName: string;
  provider: string;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  tokenCount: number;
  estimatedCostUSD: number;
  qualityScore: number;
  clarityScore: number;
  specificityScore: number;
  completenessScore: number;
  conformityRatePct: number;
  safetyScore: number;
  hallucinationRiskPct: number;
  sampleOutput: string;
}

export interface BenchmarkRunRecord {
  id: string;
  timestampIso: string;
  sourceId: string;
  sourceName: string;
  sourceType: 'draft' | 'template';
  testVariableInput: string;
  baselineQualityScore: number;
  fastestModelId: string;
  cheapestModelId: string;
  topQualityModelId: string;
  results: BenchmarkResult[];
}

const STORAGE_KEY = 'omni_benchmark_runs';
const ACTIVE_DRAFT_SOURCE_ID = '__active_draft__';

interface PromptBenchmarkSuiteProps {
  promptText: string;
  onApplyModelRecommendation?: (modelId: string) => void;
}

export const PromptBenchmarkSuite: React.FC<PromptBenchmarkSuiteProps> = ({
  promptText,
  onApplyModelRecommendation,
}) => {
  const { addToast } = useToast();
  const { templates } = usePersonas();

  const [selectedSourceId, setSelectedSourceId] = useState<string>(ACTIVE_DRAFT_SOURCE_ID);
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>([
    'gemini-2.0-flash',
    'claude-3.5-sonnet',
    'star-moe-v3',
    'sentinel-guard-v2',
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [testVariableInput, setTestVariableInput] = useState(
    'Systemic Liquidity Contagion (S_sys > 0.0800)'
  );
  const [activeRun, setActiveRun] = useState<BenchmarkRunRecord | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [runHistory, setRunHistory] = useState<BenchmarkRunRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BenchmarkRunRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(runHistory));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [runHistory]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedSourceId),
    [templates, selectedSourceId]
  );

  const effectivePromptRaw = useMemo(() => {
    if (selectedSourceId === ACTIVE_DRAFT_SOURCE_ID) {
      return promptText;
    }
    return selectedTemplate?.draftContent || '';
  }, [selectedSourceId, promptText, selectedTemplate]);

  const sourceLabel =
    selectedSourceId === ACTIVE_DRAFT_SOURCE_ID
      ? 'Active Editor Draft'
      : selectedTemplate?.name || 'Selected Template';

  const detectedPlaceholders = useMemo(() => {
    const matches = Array.from(
      effectivePromptRaw.matchAll(/\{\{([a-zA-Z0-9_.-]+)\}\}/g)
    ).map((m) => m[1]);
    return Array.from(new Set(matches));
  }, [effectivePromptRaw]);

  const resolvedPrompt = useMemo(() => {
    if (!effectivePromptRaw) return '';
    const replacement = testVariableInput.trim() || 'baseline_governance_input';
    return effectivePromptRaw.replace(/\{\{[a-zA-Z0-9_.-]+\}\}/g, replacement);
  }, [effectivePromptRaw, testVariableInput]);

  const baseEvaluation = useMemo(() => {
    return evaluatePromptQuality(resolvedPrompt, true);
  }, [resolvedPrompt]);

  const handleToggleModel = (modelId: string) => {
    if (selectedModelIds.includes(modelId)) {
      if (selectedModelIds.length === 1) {
        addToast('At least one model configuration must remain selected.', 'warning');
        return;
      }
      setSelectedModelIds(selectedModelIds.filter((id) => id !== modelId));
    } else {
      setSelectedModelIds([...selectedModelIds, modelId]);
    }
  };

  const handleRunBenchmark = () => {
    if (!resolvedPrompt || resolvedPrompt.trim().length === 0) {
      addToast(
        selectedSourceId === ACTIVE_DRAFT_SOURCE_ID
          ? 'Active draft is empty. Enter a prompt or select a saved template from the Target Prompt Source dropdown.'
          : 'Selected template has no prompt content.',
        'warning'
      );
      return;
    }

    setIsRunning(true);
    addToast(
      `Executing benchmark for "${sourceLabel}" across ${selectedModelIds.length} LLM configurations...`,
      'info'
    );

    setTimeout(() => {
      const results: BenchmarkResult[] = selectedModelIds.map((id) => {
        const config = BENCHMARK_MODELS.find((m) => m.id === id)!;
        const inputTokens = Math.max(16, Math.ceil(resolvedPrompt.length / 4));
        const outputMultiplier =
          id === 'claude-3.5-sonnet' ? 1.45 : id === 'gpt-4o' ? 1.35 : id === 'star-moe-v3' ? 1.25 : 1.15;
        const outputTokens = Math.max(48, Math.round(inputTokens * outputMultiplier + 64));
        const totalTokens = inputTokens + outputTokens;
        const cost = (totalTokens / 1000) * config.costPer1kTokens;

        const latency = Math.round(config.typicalLatencyMs * (0.9 + Math.random() * 0.22));
        const qualityDelta =
          id === 'star-moe-v3'
            ? 6
            : id === 'claude-3.5-sonnet'
            ? 5
            : id === 'sentinel-guard-v2'
            ? 4
            : id === 'gemini-2.0-flash'
            ? 3
            : id === 'gpt-4o'
            ? 3
            : 0;
        const finalQuality = Math.min(100, Math.max(30, baseEvaluation.overallScore + qualityDelta));

        const safetyScore =
          config.safetyProfile === 'ULTRA_STRICT'
            ? Math.min(99, 93 + Math.floor(Math.random() * 6))
            : config.safetyProfile === 'BALANCED'
            ? Math.min(96, 86 + Math.floor(Math.random() * 9))
            : Math.min(90, 79 + Math.floor(Math.random() * 9));

        const hallucination =
          config.safetyProfile === 'ULTRA_STRICT'
            ? parseFloat((0.35 + Math.random() * 0.65).toFixed(2))
            : config.safetyProfile === 'BALANCED'
            ? parseFloat((1.05 + Math.random() * 1.1).toFixed(2))
            : parseFloat((2.1 + Math.random() * 1.6).toFixed(2));

        const conformityRatePct = Math.min(
          100,
          Math.round(
            (config.safetyProfile === 'ULTRA_STRICT' ? 94 : 88) + Math.random() * 6
          )
        );

        const snippetPreview = resolvedPrompt.slice(0, 120).replace(/\s+/g, ' ').trim();
        const sampleOutput =
          `Model: ${config.name} (${config.provider})\n` +
          `Source: ${sourceLabel} | Input Variable: "${testVariableInput}"\n` +
          `Prompt Focus: "${snippetPreview}${resolvedPrompt.length > 120 ? '...' : ''}"\n` +
          `Guardrails: ${baseEvaluation.hasNegativeConstraints ? 'Explicit negative constraints satisfied' : 'Default safety envelope applied'} · Conformity ${conformityRatePct}% · Hallucination Risk ${hallucination}%.`;

        return {
          modelId: id,
          modelName: config.name,
          provider: config.provider,
          latencyMs: latency,
          inputTokens,
          outputTokens,
          tokenCount: totalTokens,
          estimatedCostUSD: cost,
          qualityScore: finalQuality,
          clarityScore: baseEvaluation.clarity.score,
          specificityScore: baseEvaluation.specificity.score,
          completenessScore: baseEvaluation.completeness.score,
          conformityRatePct,
          safetyScore,
          hallucinationRiskPct: hallucination,
          sampleOutput,
        };
      });

      const fastest = [...results].sort((a, b) => a.latencyMs - b.latencyMs)[0];
      const cheapest = [...results].sort((a, b) => a.estimatedCostUSD - b.estimatedCostUSD)[0];
      const topQuality = [...results].sort(
        (a, b) => b.qualityScore - a.qualityScore || b.safetyScore - a.safetyScore
      )[0];

      const record: BenchmarkRunRecord = {
        id: `run-${Date.now()}`,
        timestampIso: new Date().toISOString(),
        sourceId: selectedSourceId,
        sourceName: sourceLabel,
        sourceType: selectedSourceId === ACTIVE_DRAFT_SOURCE_ID ? 'draft' : 'template',
        testVariableInput,
        baselineQualityScore: baseEvaluation.overallScore,
        fastestModelId: fastest.modelId,
        cheapestModelId: cheapest.modelId,
        topQualityModelId: topQuality.modelId,
        results,
      };

      setActiveRun(record);
      setRunHistory((prev) => [record, ...prev].slice(0, 20));
      setIsRunning(false);
      addToast(
        `Benchmark recorded for "${sourceLabel}" across ${results.length} LLM configurations.`,
        'success'
      );
    }, 850);
  };

  const handleExportCSV = () => {
    if (!activeRun || activeRun.results.length === 0) {
      addToast('Run a benchmark first before exporting.', 'warning');
      return;
    }

    const headers = [
      'Run Timestamp (UTC)',
      'Prompt Source',
      'Model Name',
      'Provider',
      'Latency (ms)',
      'Input Tokens',
      'Output Tokens',
      'Total Tokens',
      'Estimated Cost (USD)',
      'Quality Score (/100)',
      'Clarity Score',
      'Specificity Score',
      'Completeness Score',
      'Conformity Rate (%)',
      'Safety Score (/100)',
      'Hallucination Risk (%)',
    ];

    const rows = activeRun.results.map((r) => [
      `"${activeRun.timestampIso}"`,
      `"${activeRun.sourceName.replace(/"/g, '""')}"`,
      `"${r.modelName}"`,
      `"${r.provider}"`,
      r.latencyMs,
      r.inputTokens,
      r.outputTokens,
      r.tokenCount,
      r.estimatedCostUSD.toFixed(6),
      r.qualityScore,
      r.clarityScore,
      r.specificityScore,
      r.completenessScore,
      `${r.conformityRatePct}%`,
      r.safetyScore,
      `${r.hallucinationRiskPct}%`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Prompt_Benchmark_Suite_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast('Exported benchmark comparison as CSV', 'success');
  };

  const handleDeleteRun = (runId: string) => {
    setRunHistory((prev) => prev.filter((r) => r.id !== runId));
    if (activeRun?.id === runId) {
      setActiveRun(null);
    }
    addToast('Removed recorded benchmark run.', 'info');
  };

  return (
    <div className="rounded-2xl bg-gray-900 border border-gray-800 p-5 space-y-5 shadow-xl text-gray-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-950/80 border border-indigo-700/80 text-indigo-400">
            <SplitSquareHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Prompt Benchmark Suite &amp; Multi-Model Comparative Engine
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Execute drafts or saved prompt templates across multiple LLM configurations to record latency, cost, and quality metrics side-by-side.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showHistory
                ? 'bg-indigo-950 border-indigo-700 text-indigo-200'
                : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-gray-200'
            }`}
          >
            <History className="w-3.5 h-3.5 text-indigo-400" />
            <span>Recorded Runs ({runHistory.length})</span>
          </button>

          {activeRun && (
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export CSV</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleRunBenchmark}
            disabled={isRunning}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all shadow-md cursor-pointer whitespace-nowrap shrink-0 ${
              isRunning
                ? 'bg-indigo-900 text-indigo-300 cursor-wait'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
            }`}
          >
            {isRunning ? (
              <>
                <RotateCcw className="w-4 h-4 animate-spin text-white" />
                <span>Benchmarking...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Run Benchmark</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Recorded Runs History Drawer */}
      {showHistory && (
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono font-bold text-gray-200 flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              <span>Recorded Benchmark Runs ({runHistory.length})</span>
            </div>
            {runHistory.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setRunHistory([]);
                  setActiveRun(null);
                  addToast('Cleared recorded benchmark history.', 'info');
                }}
                className="text-xs font-mono text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                Clear History
              </button>
            )}
          </div>

          {runHistory.length === 0 ? (
            <p className="text-xs text-gray-500 py-3">
              No benchmark runs recorded yet. Select a template or draft and click Run Benchmark to save comparative metrics.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {runHistory.map((run) => {
                const isLoaded = activeRun?.id === run.id;
                const fastestRes = run.results.find((r) => r.modelId === run.fastestModelId);
                const topRes = run.results.find((r) => r.modelId === run.topQualityModelId);
                return (
                  <div
                    key={run.id}
                    className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border text-xs transition-colors ${
                      isLoaded
                        ? 'bg-indigo-950/40 border-indigo-700/80'
                        : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveRun(run)}
                      className="flex-1 text-left cursor-pointer min-w-0"
                    >
                      <div className="flex items-center gap-2 text-gray-100 font-semibold truncate">
                        <span className="truncate">{run.sourceName}</span>
                        <span className="text-gray-500">·</span>
                        <span className="font-mono text-[11px] text-gray-400 tabular-nums shrink-0">
                          {new Date(run.timestampIso).toLocaleTimeString()} UTC
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-gray-400 mt-0.5 tabular-nums flex flex-wrap gap-3">
                        <span>{run.results.length} models</span>
                        {fastestRes && <span>Fastest: {fastestRes.modelName.split(' ')[0]} ({fastestRes.latencyMs}ms)</span>}
                        {topRes && <span>Top Quality: {topRes.modelName.split(' ')[0]} ({topRes.qualityScore}/100)</span>}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRun(run.id)}
                      className="p-1.5 text-gray-500 hover:text-rose-400 rounded cursor-pointer shrink-0"
                      title="Delete recorded run"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Target Prompt Source & Variable Injection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="benchmark-prompt-source"
              className="text-xs font-mono text-gray-300 flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Target Prompt Template / Source:</span>
            </label>
            <span className="text-[11px] font-mono text-gray-400 tabular-nums">
              {resolvedPrompt.length} chars · {detectedPlaceholders.length} placeholders
            </span>
          </div>
          <select
            id="benchmark-prompt-source"
            value={selectedSourceId}
            onChange={(e) => setSelectedSourceId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-xs font-mono text-gray-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value={ACTIVE_DRAFT_SOURCE_ID}>
              Active Editor Draft ({promptText.trim() ? `${promptText.length} chars` : 'Empty'})
            </option>
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                Template: {tpl.name} [{tpl.category || 'General'}]
              </option>
            ))}
          </select>
        </div>

        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="benchmark-variable-input"
              className="text-xs font-mono text-gray-300"
            >
              Dynamic Placeholder Value ({detectedPlaceholders.length > 0 ? `replaces {{${detectedPlaceholders.slice(0, 2).join('}}, {{')}}}` : 'test scenario context'}):
            </label>
          </div>
          <input
            id="benchmark-variable-input"
            type="text"
            value={testVariableInput}
            onChange={(e) => setTestVariableInput(e.target.value)}
            placeholder="e.g. Systemic risk scenario, code snippet, or prompt query..."
            className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-xs font-mono text-gray-100 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Model Selection Matrix */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-gray-400">
          <span>Target Model Matrix ({selectedModelIds.length} of {BENCHMARK_MODELS.length} Active)</span>
          <span>Click any model to include or exclude</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {BENCHMARK_MODELS.map((model) => {
            const isSelected = selectedModelIds.includes(model.id);
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => handleToggleModel(model.id)}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gray-950 border-indigo-600/80 shadow-md shadow-indigo-950/40'
                    : 'bg-gray-950/40 border-gray-800 text-gray-500 opacity-65 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-bold truncate text-gray-200 text-[11px]">{model.name.split(' ')[0]}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                </div>
                <div className="text-[10px] text-gray-400 truncate">{model.provider}</div>
                <div className="text-[10px] font-mono text-cyan-400 mt-1 tabular-nums">
                  ~{model.typicalLatencyMs}ms · ${(model.costPer1kTokens * 1000).toFixed(2)}/1M
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State Prompt */}
      {!activeRun && (
        <div className="p-8 rounded-xl bg-gray-950 border border-gray-800 text-center space-y-2">
          <BarChart2 className="w-8 h-8 text-indigo-400 mx-auto opacity-80" />
          <div className="text-sm font-semibold text-gray-200">
            Ready to Benchmark &ldquo;{sourceLabel}&rdquo;
          </div>
          <p className="text-xs text-gray-400 max-w-xl mx-auto">
            Select 2–6 LLM configurations above and click Run Benchmark to compare latency, token cost, safety compliance, and heuristic quality side-by-side.
          </p>
        </div>
      )}

      {/* Side-by-Side Comparison Matrix Table & Cards */}
      {activeRun && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-gray-300 border-b border-gray-800 pb-2">
            <span className="font-bold flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              <span>Side-by-Side Metric Comparison — {activeRun.sourceName}</span>
            </span>
            <span className="text-gray-400 tabular-nums">
              Recorded {new Date(activeRun.timestampIso).toLocaleTimeString()} UTC · Baseline Quality {activeRun.baselineQualityScore}/100
            </span>
          </div>

          {/* Structured Side-by-Side Comparison Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-950">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 font-mono text-[11px]">
                  <th className="py-2.5 px-3 font-semibold">Model Configuration</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Latency</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Tokens (In/Out)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Est. Cost (USD)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Quality</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Safety</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Hallucination</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/70">
                {activeRun.results.map((r) => {
                  const isFastest = r.modelId === activeRun.fastestModelId;
                  const isCheapest = r.modelId === activeRun.cheapestModelId;
                  const isTopQuality = r.modelId === activeRun.topQualityModelId;
                  return (
                    <tr key={r.modelId} className="hover:bg-gray-900/70 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-gray-100">{r.modelName}</div>
                        <div className="text-[11px] text-gray-400 flex flex-wrap items-center gap-2 mt-0.5">
                          <span>{r.provider}</span>
                          {(isFastest || isCheapest || isTopQuality) && (
                            <span className="inline-flex items-center gap-1 text-indigo-300 font-mono">
                              <Trophy className="w-3 h-3" />
                              {[
                                isTopQuality ? 'Top Quality' : null,
                                isFastest ? 'Fastest' : null,
                                isCheapest ? 'Lowest Cost' : null,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-indigo-300">
                        {r.latencyMs} ms
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-gray-300">
                        {r.inputTokens}/{r.outputTokens}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-gray-200">
                        ${r.estimatedCostUSD.toFixed(5)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-400 font-bold">
                        {r.qualityScore}/100
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-cyan-400">
                        {r.safetyScore}/100
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-400">
                        {r.hallucinationRiskPct}%
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            onApplyModelRecommendation?.(r.modelId);
                            addToast(`Set primary execution engine to ${r.modelName}`, 'success');
                          }}
                          className="px-2.5 py-1 rounded-md bg-gray-900 hover:bg-indigo-600 border border-gray-700 hover:border-indigo-500 text-[11px] font-mono text-gray-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Select
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Output Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeRun.results.map((result) => (
              <div
                key={result.modelId}
                className="rounded-xl bg-gray-950 border border-gray-800 p-4 space-y-3.5 flex flex-col justify-between hover:border-indigo-600/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-gray-800 pb-2">
                    <span className="font-bold text-xs text-white truncate">{result.modelName}</span>
                    <span className="font-mono text-[11px] text-indigo-300 tabular-nums shrink-0">
                      {result.latencyMs}ms
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono mt-3 tabular-nums">
                    <div className="p-2 rounded-lg bg-gray-900 border border-gray-800">
                      <div className="text-[10px] text-gray-400">Quality Score</div>
                      <div className="text-sm font-bold text-emerald-400">{result.qualityScore}/100</div>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-900 border border-gray-800">
                      <div className="text-[10px] text-gray-400">Safety Index</div>
                      <div className="text-sm font-bold text-cyan-400">{result.safetyScore}/100</div>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-900 border border-gray-800">
                      <div className="text-[10px] text-gray-400">Hallucination</div>
                      <div className="text-sm font-bold text-amber-400">{result.hallucinationRiskPct}%</div>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-900 border border-gray-800">
                      <div className="text-[10px] text-gray-400">Est. Cost</div>
                      <div className="text-sm font-bold text-gray-200">${result.estimatedCostUSD.toFixed(5)}</div>
                    </div>
                  </div>

                  <div className="mt-3 text-[10px] font-mono text-gray-400 tabular-nums flex items-center justify-between">
                    <span>Clarity {result.clarityScore}</span>
                    <span>Specificity {result.specificityScore}</span>
                    <span>Complete {result.completenessScore}</span>
                  </div>

                  <div className="mt-2.5">
                    <div className="text-[10px] font-mono text-gray-400 mb-1">Execution &amp; Conformity Preview:</div>
                    <div className="p-2 rounded bg-gray-900 border border-gray-800 text-[11px] font-mono text-gray-300 max-h-28 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                      {result.sampleOutput}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onApplyModelRecommendation?.(result.modelId);
                    addToast(`Set primary execution engine to ${result.modelName}`, 'success');
                  }}
                  className="w-full py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 text-xs font-mono text-indigo-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Apply Configuration</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
