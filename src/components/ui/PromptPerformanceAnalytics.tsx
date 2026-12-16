import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  BarChart3,
  Clock,
  Star,
  CheckCircle2,
  TrendingUp,
  Cpu,
  ShieldCheck,
  Coins,
  Activity,
  Gauge,
  RefreshCw,
  Download,
  Zap,
  Play,
  Pause,
  GitCommit,
  ArrowUpRight,
  ArrowDownRight,
  Radio,
} from 'lucide-react';
import { PromptVersion } from '../../types';
import { usePersonas } from '../../contexts/PersonaContext';
import { PREDEFINED_LIBRARY_TEMPLATES } from '../TemplateLibrary';
import { evaluatePromptQuality } from '../../utils/promptQualityEvaluator';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import { loadBenchmarkRunHistory } from './TemplateBenchmarkSuite';
import { useToast } from './Toast';
import { UsageAnalyticsDashboard } from './UsageAnalyticsDashboard';
import {
  buildAnalyticsTimeSeries,
  buildTemplateMetrics,
  loadTemplateUsageEvents,
} from '../../utils/templateMetricsTracker';

interface ModelCostLatencyProfile {
  modelId: string;
  label: string;
  shortLabel: string;
  provider: string;
  baseLatencyMs: number;
  msPerToken: number;
  inputCostPer1MUsd: number;
  outputCostPer1MUsd: number;
  adherenceBonus: number;
  color: string;
}

const CROSS_MODEL_PROFILES: ModelCostLatencyProfile[] = [
  {
    modelId: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    shortLabel: 'Gem 2.5 Flash',
    provider: 'Google',
    baseLatencyMs: 215,
    msPerToken: 0.42,
    inputCostPer1MUsd: 0.15,
    outputCostPer1MUsd: 0.6,
    adherenceBonus: 2.5,
    color: '#22d3ee',
  },
  {
    modelId: 'gemini-2.0-flash',
    label: 'Gemini 2.0 Flash',
    shortLabel: 'Gem 2.0 Flash',
    provider: 'Google',
    baseLatencyMs: 245,
    msPerToken: 0.48,
    inputCostPer1MUsd: 0.1,
    outputCostPer1MUsd: 0.4,
    adherenceBonus: 1.5,
    color: '#06b6d4',
  },
  {
    modelId: 'gemini-1.5-pro',
    label: 'Gemini 1.5 Pro',
    shortLabel: 'Gem 1.5 Pro',
    provider: 'Google',
    baseLatencyMs: 620,
    msPerToken: 1.05,
    inputCostPer1MUsd: 1.25,
    outputCostPer1MUsd: 5.0,
    adherenceBonus: 4.5,
    color: '#818cf8',
  },
  {
    modelId: 'claude-3.5-sonnet',
    label: 'Claude 3.5 Sonnet',
    shortLabel: 'Claude 3.5',
    provider: 'Anthropic',
    baseLatencyMs: 710,
    msPerToken: 1.12,
    inputCostPer1MUsd: 3.0,
    outputCostPer1MUsd: 15.0,
    adherenceBonus: 4.0,
    color: '#f59e0b',
  },
  {
    modelId: 'gpt-4o',
    label: 'GPT-4o',
    shortLabel: 'GPT-4o',
    provider: 'OpenAI',
    baseLatencyMs: 590,
    msPerToken: 0.98,
    inputCostPer1MUsd: 2.5,
    outputCostPer1MUsd: 10.0,
    adherenceBonus: 3.2,
    color: '#10b981',
  },
  {
    modelId: 'llama-3.3-70b',
    label: 'Llama 3.3 70B',
    shortLabel: 'Llama 3.3 70B',
    provider: 'Meta / Vertex',
    baseLatencyMs: 390,
    msPerToken: 0.68,
    inputCostPer1MUsd: 0.59,
    outputCostPer1MUsd: 0.79,
    adherenceBonus: 0.8,
    color: '#c084fc',
  },
];

interface EvaluatedModelResult {
  modelId: string;
  label: string;
  shortLabel: string;
  provider: string;
  latencyMs: number;
  costPer1kCallsUsd: number;
  costPer10kCallsUsd: number;
  complianceFidelityPct: number;
  compositeScore: number;
  color: string;
}

interface TemplateCrossModelScorecard {
  templateId: string;
  templateName: string;
  category: string;
  source: 'Workspace' | 'Library';
  estimatedInputTokens: number;
  estimatedOutputTokens: number;
  safetyScore: number;
  qualityScore: number;
  recommendedModel: string;
  avgLatencyMs: number;
  avgCostPer10kUsd: number;
  bestCompositeScore: number;
  modelResults: EvaluatedModelResult[];
}

export interface PromptPerformanceAnalyticsProps {
  versions?: PromptVersion[];
  currentPrompt?: string;
  activeTemplateName?: string;
  activeBranch?: string;
  currentBranch?: string;
  onInspectVersion?: (version: PromptVersion) => void;
}

interface VersionPerformanceRow {
  id: string;
  shortLabel: string;
  commitHash: string;
  branch: string;
  description: string;
  timestamp: number;
  isLiveDraft: boolean;
  inputTokens: number;
  estimatedOutputTokens: number;
  totalTokens: number;
  tokenDeltaVsPrev: number;
  efficiencyScore: number;
  meanLatencyMs: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  tokensPerSec: number;
  safetyScore: number;
  qualityScore: number;
  sourceVersion?: PromptVersion;
}

interface LiveTelemetrySample {
  tickLabel: string;
  latencyMs: number;
  p95LatencyMs: number;
  tokensPerSec: number;
  efficiencyScore: number;
}

export const PromptPerformanceAnalytics: React.FC<PromptPerformanceAnalyticsProps> = ({
  versions = [],
  currentPrompt = '',
  activeTemplateName = 'Active Prompt Draft',
  activeBranch,
  currentBranch,
  onInspectVersion,
}) => {
  const { templates, history, rateHistoryRecord } = usePersonas();
  const { addToast } = useToast();
  const [selectedTemplateFilter, setSelectedTemplateFilter] = useState<string>('All');
  const [timeframe, setTimeframe] = useState<'7d' | '14d'>('7d');
  const [scoreEvaluationNonce, setScoreEvaluationNonce] = useState<number>(0);
  const [lastScoredAt, setLastScoredAt] = useState<string>(() => new Date().toISOString());
  const [selectedScoredTemplateId, setSelectedScoredTemplateId] = useState<string>('');
  const [versionModelId, setVersionModelId] = useState<string>('gemini-2.5-flash');
  const [isLiveStreamActive, setIsLiveStreamActive] = useState<boolean>(true);
  const [liveTelemetryTick, setLiveTelemetryTick] = useState<number>(0);
  const [liveSamples, setLiveSamples] = useState<LiveTelemetrySample[]>([]);
  const latencySvgRef = useRef<SVGSVGElement | null>(null);
  const ratingSvgRef = useRef<SVGSVGElement | null>(null);

  const resolvedBranch = activeBranch || currentBranch || 'main';
  const benchmarkRuns = useMemo(() => loadBenchmarkRunHistory(), []);
  const storedUsageEvents = useMemo(() => loadTemplateUsageEvents(), [history.length]);

  const activeVersionModel = useMemo(
    () => CROSS_MODEL_PROFILES.find((m) => m.modelId === versionModelId) || CROSS_MODEL_PROFILES[0],
    [versionModelId]
  );

  // Real-time simulated execution telemetry ticker
  useEffect(() => {
    if (!isLiveStreamActive) return;
    const timer = window.setInterval(() => {
      setLiveTelemetryTick((t) => t + 1);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isLiveStreamActive]);

  const versionPerformanceRows = useMemo<VersionPerformanceRow[]>(() => {
    const sorted = [...versions].sort((a, b) => a.timestamp - b.timestamp);
    const items: Array<{
      id: string;
      shortLabel: string;
      commitHash: string;
      branch: string;
      description: string;
      timestamp: number;
      content: string;
      safetyScoreOverride?: number;
      isLiveDraft: boolean;
      sourceVersion?: PromptVersion;
    }> = sorted.map((v, idx) => ({
      id: v.id,
      shortLabel: v.commitHash ? v.commitHash.slice(0, 7) : `v${idx + 1}`,
      commitHash: v.commitHash || v.id.slice(0, 7),
      branch: v.branch || 'main',
      description: v.description || `Snapshot v${idx + 1}`,
      timestamp: v.timestamp,
      content: v.content,
      safetyScoreOverride: v.safetyScore,
      isLiveDraft: false,
      sourceVersion: v,
    }));

    const trimmedDraft = currentPrompt.trim();
    if (trimmedDraft.length > 0) {
      const matchesLatest =
        items.length > 0 && items[items.length - 1].content.trim() === trimmedDraft;
      if (!matchesLatest) {
        items.push({
          id: 'live-working-draft',
          shortLabel: 'Live Draft',
          commitHash: 'WORKING',
          branch: resolvedBranch,
          description: `${activeTemplateName} (Unsaved Working Draft)`,
          timestamp: Date.now(),
          content: currentPrompt,
          isLiveDraft: true,
        });
      }
    }

    const rows: VersionPerformanceRow[] = [];
    items.forEach((item, idx) => {
      const quality = evaluatePromptQuality(item.content, true);
      const safety = evaluatePromptSafety(item.content);
      const effectiveSafety =
        typeof item.safetyScoreOverride === 'number'
          ? Math.round((item.safetyScoreOverride + safety.safetyScore) / 2)
          : Math.round(safety.safetyScore);

      const inputTokens = Math.max(24, Math.ceil(item.content.length / 3.8));
      const estimatedOutputTokens = Math.round(inputTokens * 0.78 + 140);
      const totalTokens = inputTokens + estimatedOutputTokens;
      const prevInput = idx > 0 ? rows[idx - 1].inputTokens : inputTokens;
      const tokenDeltaVsPrev = idx === 0 ? 0 : inputTokens - prevInput;

      // Token efficiency rewards high safety + quality with concise structural density
      const bloatPenalty = Math.max(0, (inputTokens - 320) * 0.045);
      const concisenessBonus = inputTokens <= 260 && effectiveSafety >= 80 ? 6 : 0;
      const efficiencyScore = Math.round(
        Math.min(
          99,
          Math.max(24, quality.overallScore * 0.5 + effectiveSafety * 0.5 - bloatPenalty + concisenessBonus)
        )
      );

      // Deterministic pseudo-jitter modulated by live tick for latest/active version
      const jitterSeed = ((idx * 17 + liveTelemetryTick * 7) % 11) - 5;
      const liveJitterFactor =
        idx === items.length - 1 ? 1 + jitterSeed * 0.009 : 1 + (((idx * 13) % 7) - 3) * 0.005;

      const meanLatencyMs = Math.max(
        140,
        Math.round(
          (activeVersionModel.baseLatencyMs +
            inputTokens * activeVersionModel.msPerToken +
            estimatedOutputTokens * activeVersionModel.msPerToken * 0.65) *
            liveJitterFactor
        )
      );
      const p50LatencyMs = Math.round(meanLatencyMs * 0.94);
      const p95LatencyMs = Math.round(meanLatencyMs * 1.28 + 38);
      const tokensPerSec = Number(
        (estimatedOutputTokens / Math.max(0.15, meanLatencyMs / 1000)).toFixed(1)
      );

      rows.push({
        id: item.id,
        shortLabel: item.shortLabel,
        commitHash: item.commitHash,
        branch: item.branch,
        description: item.description,
        timestamp: item.timestamp,
        isLiveDraft: item.isLiveDraft,
        inputTokens,
        estimatedOutputTokens,
        totalTokens,
        tokenDeltaVsPrev,
        efficiencyScore,
        meanLatencyMs,
        p50LatencyMs,
        p95LatencyMs,
        tokensPerSec,
        safetyScore: effectiveSafety,
        qualityScore: Math.round(quality.overallScore),
        sourceVersion: item.sourceVersion,
      });
    });

    return rows;
  }, [versions, currentPrompt, resolvedBranch, activeTemplateName, activeVersionModel, liveTelemetryTick]);

  // Append rolling real-time samples whenever liveTelemetryTick or latest version changes
  const latestVersionRow = versionPerformanceRows[versionPerformanceRows.length - 1] || null;
  useEffect(() => {
    if (!latestVersionRow) return;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour12: false,
      minute: '2-digit',
      second: '2-digit',
    });
    const sample: LiveTelemetrySample = {
      tickLabel: nowLabel,
      latencyMs: latestVersionRow.meanLatencyMs,
      p95LatencyMs: latestVersionRow.p95LatencyMs,
      tokensPerSec: latestVersionRow.tokensPerSec,
      efficiencyScore: latestVersionRow.efficiencyScore,
    };
    setLiveSamples((prev) => [...prev.slice(-11), sample]);
  }, [
    liveTelemetryTick,
    latestVersionRow?.id,
    latestVersionRow?.meanLatencyMs,
    latestVersionRow?.p95LatencyMs,
    latestVersionRow?.tokensPerSec,
    latestVersionRow?.efficiencyScore,
  ]);

  const versionSummary = useMemo(() => {
    if (versionPerformanceRows.length === 0) {
      return {
        latestTokens: 0,
        tokenDeltaFirstToLatest: 0,
        avgEfficiency: 0,
        latestEfficiency: 0,
        latestLatencyMs: 0,
        latestP95Ms: 0,
        latencyDeltaMs: 0,
        bestEfficiencyVersion: null as VersionPerformanceRow | null,
      };
    }
    const first = versionPerformanceRows[0];
    const latest = versionPerformanceRows[versionPerformanceRows.length - 1];
    const avgEfficiency = Math.round(
      versionPerformanceRows.reduce((acc, r) => acc + r.efficiencyScore, 0) /
        versionPerformanceRows.length
    );
    const bestEfficiencyVersion = versionPerformanceRows
      .slice()
      .sort((a, b) => b.efficiencyScore - a.efficiencyScore)[0];

    return {
      latestTokens: latest.inputTokens,
      tokenDeltaFirstToLatest: latest.inputTokens - first.inputTokens,
      avgEfficiency,
      latestEfficiency: latest.efficiencyScore,
      latestLatencyMs: latest.meanLatencyMs,
      latestP95Ms: latest.p95LatencyMs,
      latencyDeltaMs: latest.meanLatencyMs - first.meanLatencyMs,
      bestEfficiencyVersion,
    };
  }, [versionPerformanceRows]);

  const handleExportVersionTelemetryJson = () => {
    const payload = {
      schema: 'omni-sentinel.version-performance-telemetry/v1',
      mode: 'simulated-client-estimator',
      templateName: activeTemplateName,
      branch: resolvedBranch,
      modelId: activeVersionModel.modelId,
      exportedAtUTC: new Date().toISOString(),
      summary: versionSummary,
      versions: versionPerformanceRows.map(({ sourceVersion: _sv, ...rest }) => rest),
      liveRollingSamples: liveSamples,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `version-performance-telemetry-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported cross-version token efficiency & latency telemetry JSON.', 'success');
  };

  const templateScorecards = useMemo<TemplateCrossModelScorecard[]>(() => {
    const unified = [
      ...templates.map((t, idx) => ({
        id: t.id || `ws-${idx}`,
        name: t.name || 'Workspace Template',
        category: t.category || 'Governance',
        source: 'Workspace' as const,
        content: t.draftContent || t.versions?.[0]?.content || '',
      })),
      ...PREDEFINED_LIBRARY_TEMPLATES.map((lib) => ({
        id: lib.id,
        name: lib.title,
        category: lib.category,
        source: 'Library' as const,
        content: lib.promptContent,
      })),
    ];

    return unified
      .filter((item) => item.content.trim().length > 0)
      .map((item) => {
        const quality = evaluatePromptQuality(item.content, true);
        const safety = evaluatePromptSafety(item.content);
        const estimatedInputTokens = Math.max(120, Math.ceil(item.content.length / 3.8));
        const estimatedOutputTokens = Math.round(estimatedInputTokens * 0.82 + 160);
        const jitterFactor = 1 + ((scoreEvaluationNonce % 5) - 2) * 0.008;

        const modelResults: EvaluatedModelResult[] = CROSS_MODEL_PROFILES.map((model) => {
          const latencyMs = Math.round(
            (model.baseLatencyMs + estimatedInputTokens * model.msPerToken) * jitterFactor
          );
          const perCallUsd =
            (estimatedInputTokens / 1_000_000) * model.inputCostPer1MUsd +
            (estimatedOutputTokens / 1_000_000) * model.outputCostPer1MUsd;
          const costPer1kCallsUsd = Number((perCallUsd * 1000).toFixed(2));
          const costPer10kCallsUsd = Number((perCallUsd * 10000).toFixed(2));
          const complianceFidelityPct = Number(
            Math.min(
              99.8,
              Math.max(
                62,
                safety.safetyScore * 0.56 + quality.overallScore * 0.4 + model.adherenceBonus
              )
            ).toFixed(1)
          );
          const speedScore = Math.max(20, Math.min(100, 100 - (latencyMs - 240) / 14));
          const costScore = Math.max(20, Math.min(100, 100 - costPer10kCallsUsd * 0.9));
          const compositeScore = Math.round(
            complianceFidelityPct * 0.5 + speedScore * 0.25 + costScore * 0.25
          );

          return {
            modelId: model.modelId,
            label: model.label,
            shortLabel: model.shortLabel,
            provider: model.provider,
            latencyMs,
            costPer1kCallsUsd,
            costPer10kCallsUsd,
            complianceFidelityPct,
            compositeScore,
            color: model.color,
          };
        });

        const bestModel = modelResults
          .slice()
          .sort((a, b) => b.compositeScore - a.compositeScore)[0];
        const avgLatencyMs = Math.round(
          modelResults.reduce((acc, m) => acc + m.latencyMs, 0) / modelResults.length
        );
        const avgCostPer10kUsd = Number(
          (
            modelResults.reduce((acc, m) => acc + m.costPer10kCallsUsd, 0) /
            modelResults.length
          ).toFixed(2)
        );

        return {
          templateId: item.id,
          templateName: item.name,
          category: item.category,
          source: item.source,
          estimatedInputTokens,
          estimatedOutputTokens,
          safetyScore: Math.round(safety.safetyScore),
          qualityScore: Math.round(quality.overallScore),
          recommendedModel: bestModel?.label || 'Gemini 2.5 Flash',
          avgLatencyMs,
          avgCostPer10kUsd,
          bestCompositeScore: bestModel?.compositeScore || 85,
          modelResults,
        };
      });
  }, [templates, scoreEvaluationNonce]);

  const activeScoredTemplate = useMemo(() => {
    if (selectedScoredTemplateId) {
      const match = templateScorecards.find((t) => t.templateId === selectedScoredTemplateId);
      if (match) return match;
    }
    if (selectedTemplateFilter !== 'All') {
      const byFilter = templateScorecards.find((t) => t.templateName === selectedTemplateFilter);
      if (byFilter) return byFilter;
    }
    return templateScorecards[0] || null;
  }, [templateScorecards, selectedScoredTemplateId, selectedTemplateFilter]);

  const handleRunAllScoreEvaluations = () => {
    setScoreEvaluationNonce((n) => n + 1);
    setLastScoredAt(new Date().toISOString());
    addToast(
      `Evaluated ${templateScorecards.length} prompt templates across ${CROSS_MODEL_PROFILES.length} models.`,
      'success'
    );
  };

  const handleExportPerformanceScorecardJson = () => {
    const payload = {
      schema: 'omni-sentinel.cross-model-performance-scorecard/v1',
      evaluatedAt: lastScoredAt,
      modelsEvaluated: CROSS_MODEL_PROFILES.map((m) => m.modelId),
      templateCount: templateScorecards.length,
      templates: templateScorecards,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-performance-scorecard-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded cross-model latency & cost scorecard JSON.', 'success');
  };

  const templateMetrics = useMemo(
    () => buildTemplateMetrics(templates, history, benchmarkRuns, storedUsageEvents),
    [templates, history, benchmarkRuns, storedUsageEvents]
  );

  const templateOptions = useMemo(() => {
    const names = new Set<string>();
    templates.forEach((t) => {
      if (t.name) names.add(t.name);
    });
    history.forEach((h) => names.add(h.templateName));
    benchmarkRuns.forEach((b) => names.add(b.templateName));
    return ['All', ...Array.from(names)];
  }, [templates, history, benchmarkRuns]);

  const filteredMetrics = useMemo(() => {
    if (selectedTemplateFilter === 'All') return templateMetrics;
    return templateMetrics.filter((m) => m.templateName === selectedTemplateFilter);
  }, [templateMetrics, selectedTemplateFilter]);

  const { points: timeSeriesPoints, seriesMeta } = useMemo(
    () => buildAnalyticsTimeSeries(templateMetrics, selectedTemplateFilter, timeframe),
    [templateMetrics, selectedTemplateFilter, timeframe]
  );

  const perTemplateTokenChartData = useMemo(() => {
    return (filteredMetrics.length > 0 ? filteredMetrics : templateMetrics)
      .slice(0, 8)
      .map((m) => ({
        name: m.templateName.length > 18 ? `${m.templateName.slice(0, 16)}…` : m.templateName,
        fullName: m.templateName,
        promptTokens: m.promptTokens,
        completionTokens: m.completionTokens,
        totalTokens: m.totalTokens,
        usageCount: m.usageCount,
        avgTokensPerRun: m.avgTokensPerRun,
      }));
  }, [filteredMetrics, templateMetrics]);

  const filteredHistory = useMemo(() => {
    if (selectedTemplateFilter === 'All') return history;
    return history.filter((h) => h.templateName === selectedTemplateFilter);
  }, [history, selectedTemplateFilter]);

  const filteredBenchmarks = useMemo(() => {
    if (selectedTemplateFilter === 'All') return benchmarkRuns;
    return benchmarkRuns.filter((b) => b.templateName === selectedTemplateFilter);
  }, [benchmarkRuns, selectedTemplateFilter]);

  const kpis = useMemo(() => {
    const totalExecutions = filteredMetrics.reduce((acc, m) => acc + m.usageCount, 0);
    const totalTokens = filteredMetrics.reduce((acc, m) => acc + m.totalTokens, 0);
    const promptTokens = filteredMetrics.reduce((acc, m) => acc + m.promptTokens, 0);
    const completionTokens = filteredMetrics.reduce((acc, m) => acc + m.completionTokens, 0);
    const avgTokensPerRun =
      totalExecutions > 0 ? Math.round(totalTokens / totalExecutions) : 0;

    const avgLatencyMs =
      filteredMetrics.length > 0
        ? Math.round(
            filteredMetrics.reduce((acc, m) => acc + m.avgResponseTimeMs, 0) /
              filteredMetrics.length
          )
        : 482;

    const successRate =
      filteredMetrics.length > 0
        ? (
            filteredMetrics.reduce((acc, m) => acc + m.successRatePct, 0) /
            filteredMetrics.length
          ).toFixed(1)
        : '98.4';

    const ratedItems = filteredHistory.filter((h) => typeof h.rating === 'number' && h.rating > 0);
    const avgRating =
      ratedItems.length > 0
        ? (
            ratedItems.reduce((acc, h) => acc + (h.rating || 0), 0) / ratedItems.length
          ).toFixed(2)
        : '4.60';

    const avgSafetyScore =
      filteredHistory.length > 0
        ? (
            filteredHistory.reduce((acc, h) => acc + (h.riskScore ?? 90), 0) /
            filteredHistory.length
          ).toFixed(1)
        : '93.2';

    const estimatedSpendUsd = Number(((totalTokens / 1_000_000) * 1.25).toFixed(3));

    return {
      totalExecutions,
      totalTokens,
      promptTokens,
      completionTokens,
      avgTokensPerRun,
      estimatedSpendUsd,
      successRate,
      avgLatencyMs,
      avgRating,
      ratedCount: ratedItems.length,
      avgSafetyScore,
    };
  }, [filteredMetrics, filteredHistory]);

  const chartTimeline = useMemo(() => {
    const benchPoints = filteredBenchmarks
      .slice()
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((b, i) => ({
        label: `B${i + 1}`,
        latencyMs: b.avgLatencyMs,
        successPct:
          b.models.length > 0
            ? Number(
                (
                  b.models.reduce((s, m) => s + m.complianceAdherencePct, 0) /
                  b.models.length
                ).toFixed(1)
              )
            : 95,
      }));
    if (benchPoints.length >= 2) return benchPoints;
    return [
      { label: 'B1', latencyMs: 540, successPct: 96.2 },
      { label: 'B2', latencyMs: 510, successPct: 97.4 },
      { label: 'B3', latencyMs: 485, successPct: 98.1 },
    ];
  }, [filteredBenchmarks]);

  const ratingHistogram = useMemo(() => {
    return [1, 2, 3, 4, 5].map((stars) => ({
      stars: `${stars}★`,
      starVal: stars,
      count: filteredHistory.filter((h) => h.rating === stars).length,
    }));
  }, [filteredHistory]);

  // D3 Latency & Success Adherence Chart
  useEffect(() => {
    const el = latencySvgRef.current;
    if (!el) return;

    const width = 560;
    const height = 210;
    const margin = { top: 18, right: 48, bottom: 28, left: 48 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(el);
    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scalePoint<string>()
      .domain(chartTimeline.map((d) => d.label))
      .range([0, innerW])
      .padding(0.25);

    const maxLat = Math.max(800, (d3.max(chartTimeline, (d) => d.latencyMs) || 700) * 1.15);
    const yLat = d3.scaleLinear().domain([0, maxLat]).nice().range([innerH, 0]);
    const ySucc = d3.scaleLinear().domain([60, 100]).range([innerH, 0]);

    g.append('g')
      .call(d3.axisLeft(yLat).ticks(4).tickSize(-innerW).tickFormat(() => ''))
      .selectAll('line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '3,3');

    const areaLat = d3
      .area<(typeof chartTimeline)[0]>()
      .x((d) => x(d.label) || 0)
      .y0(innerH)
      .y1((d) => yLat(d.latencyMs))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(chartTimeline)
      .attr('fill', 'rgba(34, 211, 238, 0.14)')
      .attr('d', areaLat);

    const lineLat = d3
      .line<(typeof chartTimeline)[0]>()
      .x((d) => x(d.label) || 0)
      .y((d) => yLat(d.latencyMs))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(chartTimeline)
      .attr('fill', 'none')
      .attr('stroke', '#22d3ee')
      .attr('stroke-width', 2.2)
      .attr('d', lineLat);

    const lineSucc = d3
      .line<(typeof chartTimeline)[0]>()
      .x((d) => x(d.label) || 0)
      .y((d) => ySucc(d.successPct))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(chartTimeline)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,3')
      .attr('d', lineSucc);

    g.selectAll('.lat-dot')
      .data(chartTimeline)
      .enter()
      .append('circle')
      .attr('cx', (d) => x(d.label) || 0)
      .attr('cy', (d) => yLat(d.latencyMs))
      .attr('r', 3.5)
      .attr('fill', '#020617')
      .attr('stroke', '#22d3ee')
      .attr('stroke-width', 2);

    const xAx = g.append('g').attr('transform', `translate(0,${innerH})`).call(d3.axisBottom(x));
    xAx.selectAll('text').attr('fill', '#94a3b8').attr('font-size', '10px');
    xAx.selectAll('path,line').attr('stroke', '#334155');

    const yAxL = g.append('g').call(d3.axisLeft(yLat).ticks(4).tickFormat((d) => `${d}ms`));
    yAxL.selectAll('text').attr('fill', '#22d3ee').attr('font-size', '9.5px');
    yAxL.selectAll('path,line').attr('stroke', '#334155');

    const yAxR = g
      .append('g')
      .attr('transform', `translate(${innerW},0)`)
      .call(d3.axisRight(ySucc).ticks(4).tickFormat((d) => `${d}%`));
    yAxR.selectAll('text').attr('fill', '#10b981').attr('font-size', '9.5px');
    yAxR.selectAll('path,line').attr('stroke', '#334155');
  }, [chartTimeline]);

  // D3 Rating Distribution Bar Chart
  useEffect(() => {
    const el = ratingSvgRef.current;
    if (!el) return;

    const width = 420;
    const height = 210;
    const margin = { top: 18, right: 20, bottom: 28, left: 36 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(el);
    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleBand()
      .domain(ratingHistogram.map((d) => d.stars))
      .range([0, innerW])
      .padding(0.32);

    const maxCount = Math.max(4, d3.max(ratingHistogram, (d) => d.count) || 4);
    const y = d3.scaleLinear().domain([0, maxCount]).nice().range([innerH, 0]);

    g.append('g')
      .call(d3.axisLeft(y).ticks(4).tickSize(-innerW).tickFormat(() => ''))
      .selectAll('line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '3,3');

    g.selectAll('rect')
      .data(ratingHistogram)
      .enter()
      .append('rect')
      .attr('x', (d) => x(d.stars) || 0)
      .attr('y', (d) => y(d.count))
      .attr('width', x.bandwidth())
      .attr('height', (d) => Math.max(2, innerH - y(d.count)))
      .attr('rx', 4)
      .attr('fill', (d) =>
        d.starVal >= 4 ? '#10b981' : d.starVal === 3 ? '#f59e0b' : '#f43f5e'
      )
      .attr('fill-opacity', 0.85);

    g.selectAll('.bar-label')
      .data(ratingHistogram)
      .enter()
      .append('text')
      .attr('x', (d) => (x(d.stars) || 0) + x.bandwidth() / 2)
      .attr('y', (d) => y(d.count) - 5)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '10px')
      .attr('font-family', 'ui-monospace, monospace')
      .text((d) => d.count);

    const xAx = g.append('g').attr('transform', `translate(0,${innerH})`).call(d3.axisBottom(x));
    xAx.selectAll('text').attr('fill', '#cbd5e1').attr('font-size', '11px');
    xAx.selectAll('path,line').attr('stroke', '#334155');

    const yAx = g.append('g').call(d3.axisLeft(y).ticks(4));
    yAx.selectAll('text').attr('fill', '#94a3b8').attr('font-size', '9.5px');
    yAx.selectAll('path,line').attr('stroke', '#334155');
  }, [ratingHistogram]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5 overflow-y-auto h-full">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <span>Analytics — Token Usage &amp; Template Frequency Over Time</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Visualize token consumption, execution frequency per template over time, response latency, and quality ratings.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setTimeframe('7d')}
              className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                timeframe === '7d'
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('14d')}
              className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                timeframe === '14d'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              14 Days
            </button>
          </div>

          <span className="text-slate-400 ml-1">Template:</span>
          <select
            value={selectedTemplateFilter}
            onChange={(e) => setSelectedTemplateFilter(e.target.value)}
            aria-label="Filter analytics by template"
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none focus:border-cyan-500 max-w-[240px]"
          >
            {templateOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 font-mono">
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] uppercase text-slate-400 flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>Total Tokens Consumed</span>
          </div>
          <div className="text-2xl font-bold text-amber-300 tabular-nums mt-1">
            {kpis.totalTokens.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            In {kpis.promptTokens.toLocaleString()} &middot; Out {kpis.completionTokens.toLocaleString()}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] uppercase text-slate-400 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Avg Tokens / Run</span>
          </div>
          <div className="text-2xl font-bold text-cyan-300 tabular-nums mt-1">
            {kpis.avgTokensPerRun.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            Est. spend ${kpis.estimatedSpendUsd}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] uppercase text-slate-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
            <span>Template Executions</span>
          </div>
          <div className="text-2xl font-bold text-indigo-300 tabular-nums mt-1">
            {kpis.totalExecutions.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            Across {filteredMetrics.length} template{filteredMetrics.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] uppercase text-slate-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Success Rate</span>
          </div>
          <div className="text-2xl font-bold text-emerald-400 tabular-nums mt-1">
            {kpis.successRate}%
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            Mean safety {kpis.avgSafetyScore}/100
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] uppercase text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Avg Response Latency</span>
          </div>
          <div className="text-2xl font-bold text-slate-100 tabular-nums mt-1">
            {kpis.avgLatencyMs} ms
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            Rating {kpis.avgRating}/5.0 ({kpis.ratedCount})
          </div>
        </div>
      </div>

      {/* Real-Time Version-by-Version Token Efficiency & Latency Dashboard */}
      <div className="bg-slate-950 border border-cyan-900/50 rounded-xl p-4 space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
                <Radio className={`w-4 h-4 ${isLiveStreamActive ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
                <span>Real-Time Version Performance Analytics (Token Efficiency &amp; Latency)</span>
              </h3>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                  isLiveStreamActive
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}
              >
                {isLiveStreamActive ? 'LIVE STREAMING' : 'PAUSED'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-slate-400 border border-slate-800">
                Simulated Estimator · {activeTemplateName} ({resolvedBranch})
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Tracks prompt input/output token overhead, structural safety-per-token efficiency, and estimated p50/p95 execution latency across {versionPerformanceRows.length} prompt version{versionPerformanceRows.length === 1 ? '' : 's'}.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
            <select
              value={versionModelId}
              onChange={(e) => setVersionModelId(e.target.value)}
              aria-label="Reference model for version performance telemetry"
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none focus:border-cyan-500"
            >
              {CROSS_MODEL_PROFILES.map((m) => (
                <option key={m.modelId} value={m.modelId}>
                  {m.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setIsLiveStreamActive((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                isLiveStreamActive
                  ? 'bg-emerald-950/60 hover:bg-emerald-900/70 border-emerald-700 text-emerald-300'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {isLiveStreamActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isLiveStreamActive ? 'Pause Stream' : 'Resume Stream'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLiveTelemetryTick((t) => t + 1)}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sample Tick</span>
            </button>

            <button
              type="button"
              onClick={handleExportVersionTelemetryJson}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Version JSON</span>
            </button>
          </div>
        </div>

        {/* Version Telemetry KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
          <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 flex items-center justify-between">
              <span>Latest Input Tokens</span>
              <GitCommit className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-bold text-cyan-300 tabular-nums">
                {versionSummary.latestTokens.toLocaleString()}
              </span>
              {versionSummary.tokenDeltaFirstToLatest !== 0 && (
                <span
                  className={`text-[11px] font-bold flex items-center tabular-nums ${
                    versionSummary.tokenDeltaFirstToLatest <= 0 ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {versionSummary.tokenDeltaFirstToLatest > 0 ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  {versionSummary.tokenDeltaFirstToLatest > 0 ? '+' : ''}
                  {versionSummary.tokenDeltaFirstToLatest} vs v1
                </span>
              )}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
              {versionPerformanceRows.length} tracked version{versionPerformanceRows.length === 1 ? '' : 's'}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 flex items-center justify-between">
              <span>Token Efficiency Score</span>
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-bold text-emerald-400 tabular-nums">
                {versionSummary.latestEfficiency}/100
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                Mean {versionSummary.avgEfficiency}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5 truncate">
              Peak: {versionSummary.bestEfficiencyVersion?.shortLabel || '—'} ({versionSummary.bestEfficiencyVersion?.efficiencyScore || 0}/100)
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 flex items-center justify-between">
              <span>Live Mean / P95 Latency</span>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-bold text-slate-100 tabular-nums">
                {versionSummary.latestLatencyMs} ms
              </span>
              <span className="text-[11px] text-amber-300 tabular-nums">
                p95 {versionSummary.latestP95Ms} ms
              </span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
              Delta vs v1: {versionSummary.latencyDeltaMs > 0 ? '+' : ''}
              {versionSummary.latencyDeltaMs} ms ({activeVersionModel.shortLabel})
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 flex items-center justify-between">
              <span>Live Throughput</span>
              <Zap className="w-3.5 h-3.5 text-fuchsia-400" />
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-bold text-fuchsia-300 tabular-nums">
                {latestVersionRow ? latestVersionRow.tokensPerSec : 0} tok/s
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                p50 {latestVersionRow?.p50LatencyMs ?? 0} ms
              </span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
              Safety {latestVersionRow?.safetyScore ?? 0}/100 · Tick #{liveTelemetryTick + 1}
            </div>
          </div>
        </div>

        {/* Version Charts Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 bg-slate-900/60 border border-slate-800 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2">
              <span className="font-bold text-slate-100">
                Version Progression: Tokens &amp; Efficiency vs. Latency (ms)
              </span>
              <span className="text-[10px] text-slate-400 tabular-nums">
                Oldest &rarr; Latest Draft
              </span>
            </div>
            <div className="w-full h-56" role="img" aria-label="Token efficiency and latency across prompt versions">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={versionPerformanceRows}
                  margin={{ top: 8, right: 12, left: -8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: '#22d3ee', fontSize: 10, fontFamily: 'monospace' }}
                  />
                  <YAxis
                    yAxisId="eff"
                    orientation="right"
                    domain={[0, 100]}
                    tick={{ fill: '#10b981', fontSize: 10, fontFamily: 'monospace' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#020617',
                      borderColor: '#334155',
                      borderRadius: '0.5rem',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                      color: '#e2e8f0',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                  <Bar
                    yAxisId="left"
                    dataKey="inputTokens"
                    name="Input Tokens"
                    fill="#0ea5e9"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="meanLatencyMs"
                    name="Mean Latency (ms)"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    yAxisId="eff"
                    type="monotone"
                    dataKey="efficiencyScore"
                    name="Efficiency (0-100)"
                    stroke="#10b981"
                    strokeWidth={2.2}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 bg-slate-900/60 border border-slate-800 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2">
              <span className="font-bold text-slate-100">
                Live Rolling Latency &amp; P95 Stream ({liveSamples.length} ticks)
              </span>
              <span className="text-[10px] text-emerald-400 tabular-nums">
                {activeVersionModel.shortLabel}
              </span>
            </div>
            <div className="w-full h-56" role="img" aria-label="Real-time rolling latency stream for active prompt version">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={liveSamples}
                  margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="tickLabel"
                    tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#020617',
                      borderColor: '#334155',
                      borderRadius: '0.5rem',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                      color: '#e2e8f0',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                  <Area
                    type="monotone"
                    dataKey="p95LatencyMs"
                    name="P95 Latency (ms)"
                    stroke="#f59e0b"
                    fill="#f59e0b"
                    fillOpacity={0.12}
                    strokeWidth={1.8}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="latencyMs"
                    name="Mean Latency (ms)"
                    stroke="#22d3ee"
                    fill="#22d3ee"
                    fillOpacity={0.2}
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Version-by-Version Performance Ledger */}
        <div className="overflow-x-auto max-h-60 overflow-y-auto border border-slate-800 rounded-lg">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead className="sticky top-0 bg-slate-900 border-b border-slate-800 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="py-2 px-3">Commit / Version</th>
                <th className="py-2 px-3">Branch</th>
                <th className="py-2 px-3 text-right">In Tokens</th>
                <th className="py-2 px-3 text-right">Delta</th>
                <th className="py-2 px-3 text-right">Efficiency</th>
                <th className="py-2 px-3 text-right">Mean / P95</th>
                <th className="py-2 px-3 text-right">Throughput</th>
                <th className="py-2 px-3 text-right">Safety</th>
                {onInspectVersion && <th className="py-2 px-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {versionPerformanceRows
                .slice()
                .reverse()
                .map((row) => (
                  <tr
                    key={row.id}
                    className={row.isLiveDraft ? 'bg-cyan-950/25' : 'hover:bg-slate-900/50'}
                  >
                    <td className="py-2 px-3 max-w-[230px]">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            row.isLiveDraft
                              ? 'bg-cyan-900/70 text-cyan-200 border border-cyan-700'
                              : 'bg-slate-800 text-slate-200'
                          }`}
                        >
                          {row.commitHash}
                        </span>
                        <span className="text-slate-200 truncate" title={row.description}>
                          {row.description}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-slate-400">{row.branch}</td>
                    <td className="py-2 px-3 text-right text-cyan-300 font-bold tabular-nums">
                      {row.inputTokens}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums">
                      {row.tokenDeltaVsPrev === 0 ? (
                        <span className="text-slate-500">—</span>
                      ) : (
                        <span
                          className={
                            row.tokenDeltaVsPrev < 0 ? 'text-emerald-400' : 'text-amber-300'
                          }
                        >
                          {row.tokenDeltaVsPrev > 0 ? `+${row.tokenDeltaVsPrev}` : row.tokenDeltaVsPrev}
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-right font-bold tabular-nums">
                      <span
                        className={
                          row.efficiencyScore >= 82
                            ? 'text-emerald-400'
                            : row.efficiencyScore >= 68
                            ? 'text-amber-300'
                            : 'text-rose-400'
                        }
                      >
                        {row.efficiencyScore}/100
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right text-slate-200 tabular-nums">
                      {row.meanLatencyMs} / {row.p95LatencyMs} ms
                    </td>
                    <td className="py-2 px-3 text-right text-fuchsia-300 tabular-nums">
                      {row.tokensPerSec} tok/s
                    </td>
                    <td className="py-2 px-3 text-right text-emerald-300 tabular-nums">
                      {row.safetyScore}%
                    </td>
                    {onInspectVersion && (
                      <td className="py-2 px-3 text-right">
                        {row.sourceVersion ? (
                          <button
                            type="button"
                            onClick={() => onInspectVersion(row.sourceVersion!)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[10px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Load
                          </button>
                        ) : (
                          <span className="text-[10px] text-cyan-400">Active</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Automated Cross-Model Performance Scoring Dashboard (Latency & Cost Across Models) */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
              <Gauge className="w-4 h-4 text-emerald-400" />
              <span>Automated Cross-Model Performance Scoring Dashboard</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Evaluates saved workspace &amp; catalog templates for end-to-end latency (ms), estimated cost (USD per 1k / 10k calls), and compliance adherence across {CROSS_MODEL_PROFILES.length} models · Last scored {new Date(lastScoredAt).toLocaleTimeString()}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
            <button
              type="button"
              onClick={handleRunAllScoreEvaluations}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Re-Evaluate All Templates ({templateScorecards.length})</span>
            </button>
            <button
              type="button"
              onClick={handleExportPerformanceScorecardJson}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Scorecard JSON</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Left: Template Scorecard Selector Table */}
          <div className="xl:col-span-6 overflow-x-auto max-h-72 overflow-y-auto border border-slate-800 rounded-lg">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead className="sticky top-0 bg-slate-900 border-b border-slate-800 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="py-2 px-3">Saved Template</th>
                  <th className="py-2 px-3 text-right">Score</th>
                  <th className="py-2 px-3 text-right">Avg Latency</th>
                  <th className="py-2 px-3 text-right">$/10k Calls</th>
                  <th className="py-2 px-3">Optimal Model</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {templateScorecards.map((card) => {
                  const isSelected = activeScoredTemplate?.templateId === card.templateId;
                  return (
                    <tr
                      key={card.templateId}
                      onClick={() => setSelectedScoredTemplateId(card.templateId)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-cyan-950/40' : 'hover:bg-slate-900/60'
                      }`}
                    >
                      <td className="py-2 px-3 max-w-[200px]">
                        <div className="font-semibold text-slate-100 truncate" title={card.templateName}>
                          {card.templateName}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {card.source} &middot; {card.estimatedInputTokens} in / {card.estimatedOutputTokens} out tok
                        </div>
                      </td>
                      <td className="py-2 px-3 text-right font-bold tabular-nums">
                        <span
                          className={
                            card.bestCompositeScore >= 85
                              ? 'text-emerald-400'
                              : card.bestCompositeScore >= 72
                              ? 'text-amber-300'
                              : 'text-rose-400'
                          }
                        >
                          {card.bestCompositeScore}/100
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right text-cyan-300 tabular-nums">
                        {card.avgLatencyMs} ms
                      </td>
                      <td className="py-2 px-3 text-right text-amber-300 tabular-nums">
                        ${card.avgCostPer10kUsd.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-emerald-300 truncate max-w-[140px]">
                        {card.recommendedModel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Right: Active Template Cross-Model Latency vs Cost Breakdown */}
          <div className="xl:col-span-6 space-y-3">
            {activeScoredTemplate && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-bold text-slate-100 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span className="truncate max-w-[280px]">{activeScoredTemplate.templateName}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    Safety {activeScoredTemplate.safetyScore}/100 &middot; Quality {activeScoredTemplate.qualityScore}/100
                  </span>
                </div>

                <div className="w-full h-44 bg-slate-900/50 border border-slate-800/80 rounded-lg p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={activeScoredTemplate.modelResults}
                      margin={{ top: 8, right: 12, left: -10, bottom: 2 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis
                        dataKey="shortLabel"
                        tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                      />
                      <YAxis
                        yAxisId="lat"
                        tick={{ fill: '#22d3ee', fontSize: 10, fontFamily: 'monospace' }}
                      />
                      <YAxis
                        yAxisId="cost"
                        orientation="right"
                        tick={{ fill: '#fbbf24', fontSize: 10, fontFamily: 'monospace' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#020617',
                          borderColor: '#334155',
                          borderRadius: '0.5rem',
                          fontSize: '11px',
                          fontFamily: 'monospace',
                          color: '#e2e8f0',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                      <Bar
                        yAxisId="lat"
                        dataKey="latencyMs"
                        name="Latency (ms)"
                        fill="#06b6d4"
                        radius={[4, 4, 0, 0]}
                      />
                      <Line
                        yAxisId="cost"
                        type="monotone"
                        dataKey="costPer10kCallsUsd"
                        name="Cost $/10k Calls"
                        stroke="#fbbf24"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                  {activeScoredTemplate.modelResults.map((m) => (
                    <div
                      key={m.modelId}
                      className="p-2 rounded-lg bg-slate-900 border border-slate-800 space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-200 truncate">{m.shortLabel}</span>
                        <span className="text-emerald-400 font-bold tabular-nums">
                          {m.compositeScore}
                        </span>
                      </div>
                      <div className="text-slate-400 tabular-nums">
                        {m.latencyMs} ms &middot; ${m.costPer1kCallsUsd.toFixed(2)}/1k
                      </div>
                      <div className="text-[10px] text-cyan-300 tabular-nums">
                        Adherence {m.complianceFidelityPct}%
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Time-Series Charts Row: Template Frequency Over Time + Token Usage Over Time */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-6 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2">
            <span className="font-bold text-slate-100 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Template Frequency of Use Over Time ({timeframe.toUpperCase()})</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              Runs per template window
            </span>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timeSeriesPoints}
                margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="windowLabel"
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    color: '#e2e8f0',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                {seriesMeta.map((series) => (
                  <Area
                    key={series.key}
                    type="monotone"
                    dataKey={series.key}
                    name={
                      series.templateName.length > 22
                        ? `${series.templateName.slice(0, 20)}…`
                        : series.templateName
                    }
                    stroke={series.color}
                    fill={series.color}
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2">
            <span className="font-bold text-slate-100 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>Token Usage Over Time (Prompt vs. Completion)</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              Stacked Tokens + Avg/Run Line
            </span>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={timeSeriesPoints}
                margin={{ top: 10, right: 12, left: -6, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="windowLabel"
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: '#fbbf24', fontSize: 11, fontFamily: 'monospace' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    color: '#e2e8f0',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Bar
                  yAxisId="left"
                  dataKey="promptTokens"
                  name="Prompt Tokens"
                  stackId="tok"
                  fill="#06b6d4"
                />
                <Bar
                  yAxisId="left"
                  dataKey="completionTokens"
                  name="Completion Tokens"
                  stackId="tok"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="avgTokensPerRun"
                  name="Avg Tokens / Run"
                  stroke="#fbbf24"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Per-Template Token Volume Chart & Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-slate-100 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>Token Consumption by Template</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              Top {perTemplateTokenChartData.length}
            </span>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={perTemplateTokenChartData}
                margin={{ top: 10, right: 12, left: -8, bottom: 28 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  height={52}
                />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    color: '#e2e8f0',
                  }}
                  labelFormatter={(_label, payload) =>
                    payload && payload[0]?.payload?.fullName
                      ? payload[0].payload.fullName
                      : String(_label)
                  }
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Bar
                  dataKey="promptTokens"
                  name="Prompt Tokens"
                  stackId="tplTok"
                  fill="#0ea5e9"
                />
                <Bar
                  dataKey="completionTokens"
                  name="Completion Tokens"
                  stackId="tplTok"
                  fill="#a78bfa"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-slate-100">
              Per-Template Token &amp; Usage Frequency Ledger
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {filteredMetrics.length} template{filteredMetrics.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="overflow-x-auto max-h-64 overflow-y-auto border border-slate-800/80 rounded-lg">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800 text-[10px] uppercase text-slate-400">
                  <th className="py-2 px-3">Template</th>
                  <th className="py-2 px-3 text-right">Runs</th>
                  <th className="py-2 px-3 text-right">Share</th>
                  <th className="py-2 px-3 text-right">Avg Tok</th>
                  <th className="py-2 px-3 text-right">Total Tokens</th>
                  <th className="py-2 px-3 text-right">$/1k Runs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredMetrics.map((m) => (
                  <tr key={m.templateId} className="hover:bg-slate-900/50">
                    <td
                      className="py-2 px-3 font-semibold text-slate-200 max-w-[200px] truncate"
                      title={m.templateName}
                    >
                      {m.templateName}
                    </td>
                    <td className="py-2 px-3 text-right text-cyan-300 font-bold tabular-nums">
                      {m.usageCount}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-400 tabular-nums">
                      {m.usageSharePct}%
                    </td>
                    <td className="py-2 px-3 text-right text-amber-300 tabular-nums">
                      {m.avgTokensPerRun}
                    </td>
                    <td className="py-2 px-3 text-right text-emerald-300 font-bold tabular-nums">
                      {m.totalTokens.toLocaleString()}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-300 tabular-nums">
                      ${m.estimatedCostPer1kRunsUsd.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recharts Usage Analytics Dashboard (Deployments vs. Modifications) */}
      <UsageAnalyticsDashboard />

      {/* D3 Visualizations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Response Time (ms) &amp; Adherence Rate (%)</span>
            </span>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="text-cyan-300">● Latency (ms)</span>
              <span className="text-emerald-400">--- Adherence (%)</span>
            </div>
          </div>
          <svg
            ref={latencySvgRef}
            viewBox="0 0 560 210"
            role="img"
            aria-label="D3.js chart of prompt latency and policy adherence over time"
            className="w-full h-52 select-none"
          />
        </div>

        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400" />
              <span>Output Quality Rating Distribution</span>
            </span>
            <span className="text-[10px] text-slate-400">1–5 Star Votes</span>
          </div>
          <svg
            ref={ratingSvgRef}
            viewBox="0 0 420 210"
            role="img"
            aria-label="D3.js bar chart of prompt output user ratings"
            className="w-full h-52 select-none"
          />
        </div>
      </div>

      {/* Interactive Output Rating Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-bold text-slate-200 uppercase flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Recent Prompt Outputs — Click Stars to Rate Quality</span>
          </h3>
          <span className="text-[11px] font-mono text-slate-500 tabular-nums">
            Showing {filteredHistory.length} evaluations
          </span>
        </div>

        <div className="divide-y divide-slate-800/80 max-h-72 overflow-y-auto">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
                  <span className="font-bold text-slate-100">{item.templateName}</span>
                  <span className="text-slate-600">&middot;</span>
                  <span className="text-cyan-400">{item.personaName || 'Standard'}</span>
                  <span className="text-slate-600">&middot;</span>
                  <span className="text-slate-400 tabular-nums">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-1">{item.result}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                <span className="text-emerald-400 tabular-nums">
                  Safety {item.riskScore ?? 90}%
                </span>
                <div className="flex items-center gap-0.5 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (item.rating || 0) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          rateHistoryRecord(item.id, star);
                          addToast(`Rated "${item.templateName}" output ${star}/5 stars.`, 'success');
                        }}
                        className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                        title={`Rate ${star} out of 5 stars`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            active ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
