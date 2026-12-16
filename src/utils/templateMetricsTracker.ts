import { PromptTemplate, GenerationRecord, BenchmarkRunSnapshot } from '../types';

export interface TemplateTrendPoint {
  windowLabel: string;
  usageCount: number;
  avgResponseTimeMs: number;
  successRatePct: number;
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
}

export interface TemplateMetricSummary {
  templateId: string;
  templateName: string;
  category: string;
  jurisdictions: string[];
  usageCount: number;
  usageSharePct: number;
  avgResponseTimeMs: number;
  p95ResponseTimeMs: number;
  latencyDeltaPct: number;
  successRatePct: number;
  avgTokensPerRun: number;
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
  estimatedCostPer1kRunsUsd: number;
  lastUsedAt: number;
  trend: TemplateTrendPoint[];
}

export interface StoredTemplateUsageEvent {
  id: string;
  templateId: string;
  templateName: string;
  eventType: 'load' | 'execute' | 'benchmark';
  responseTimeMs: number;
  tokens: number;
  promptTokens?: number;
  completionTokens?: number;
  success: boolean;
  timestamp: number;
}

export interface AnalyticsSeriesMeta {
  key: string;
  templateId: string;
  templateName: string;
  color: string;
}

export interface AnalyticsTimeSeriesPoint {
  windowLabel: string;
  totalUses: number;
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
  avgTokensPerRun: number;
  [templateKey: string]: string | number;
}

const STORAGE_KEY = 'omni_template_usage_events_v1';
const MAX_STORED_EVENTS = 300;
let eventSeq = 0;

export const ANALYTICS_SERIES_COLORS = [
  '#22d3ee', // cyan-400
  '#10b981', // emerald-500
  '#a78bfa', // violet-400
  '#f59e0b', // amber-500
  '#f472b6', // pink-400
  '#38bdf8', // sky-400
];

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function loadTemplateUsageEvents(): StoredTemplateUsageEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordTemplateUsageEvent(input: {
  templateId: string;
  templateName: string;
  eventType: 'load' | 'execute' | 'benchmark';
  responseTimeMs?: number;
  tokens?: number;
  promptTokens?: number;
  completionTokens?: number;
  success?: boolean;
}): StoredTemplateUsageEvent[] {
  const existing = loadTemplateUsageEvents();
  eventSeq += 1;
  const h = deterministicHash(`${input.templateId}|${input.templateName}|${existing.length}`);
  const defaultLatency =
    input.eventType === 'load' ? 0 : 320 + (h % 260);
  const totalTok = typeof input.tokens === 'number' ? input.tokens : 240 + (h % 360);
  const pTok =
    typeof input.promptTokens === 'number'
      ? input.promptTokens
      : Math.round(totalTok * 0.62);
  const cTok =
    typeof input.completionTokens === 'number'
      ? input.completionTokens
      : Math.max(0, totalTok - pTok);

  const nextEvent: StoredTemplateUsageEvent = {
    id: `tue_${Date.now()}_${eventSeq}`,
    templateId: input.templateId || 'custom_draft',
    templateName: input.templateName || 'Custom Draft',
    eventType: input.eventType,
    responseTimeMs:
      typeof input.responseTimeMs === 'number' ? input.responseTimeMs : defaultLatency,
    tokens: totalTok,
    promptTokens: pTok,
    completionTokens: cTok,
    success: input.success ?? true,
    timestamp: Date.now(),
  };

  const updated = [nextEvent, ...existing].slice(0, MAX_STORED_EVENTS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues
  }
  return updated;
}

export function buildTemplateMetrics(
  templates: Partial<PromptTemplate>[],
  history: GenerationRecord[],
  benchmarkRuns: BenchmarkRunSnapshot[],
  storedEvents: StoredTemplateUsageEvent[]
): TemplateMetricSummary[] {
  const now = Date.now();
  const rawSummaries = templates.map((tpl, idx) => {
    const tplId = tpl.id || `tpl_${idx}`;
    const tplName = tpl.name || 'Untitled Template';
    const h = deterministicHash(tplId + tplName);
    const baseCount = 12 + (h % 46) + (tpl.versions?.length || 1) * 3;
    const baseLatency = 310 + (h % 340);
    const baseTokens = Math.max(
      140,
      Math.ceil((tpl.draftContent || tpl.versions?.[0]?.content || '').length / 4) + 180
    );

    const matchingEvents = storedEvents.filter(
      (e) => e.templateId === tplId || e.templateName === tplName
    );
    const matchingHistory = history.filter(
      (rec) => rec.templateName === tplName || rec.templateId === tplId
    );
    const matchingBenchmarks = benchmarkRuns.filter(
      (b) => b.templateId === tplId || b.templateName === tplName
    );

    const extraUses =
      matchingEvents.length + matchingHistory.length + matchingBenchmarks.length;
    const usageCount = baseCount + extraUses;

    const observedLatencies: number[] = [];
    matchingEvents.forEach((e) => {
      if (e.responseTimeMs > 0) observedLatencies.push(e.responseTimeMs);
    });
    matchingBenchmarks.forEach((b) => {
      if (b.avgLatencyMs > 0) observedLatencies.push(b.avgLatencyMs);
    });

    const avgResponseTimeMs =
      observedLatencies.length > 0
        ? Math.round(
            (baseLatency * 2 +
              observedLatencies.reduce((sum, l) => sum + l, 0)) /
              (2 + observedLatencies.length)
          )
        : baseLatency;

    const p95ResponseTimeMs = Math.round(avgResponseTimeMs * 1.38);

    const passHistoryCount = matchingHistory.filter(
      (r) => (r.riskScore ?? 90) >= 75
    ).length;
    const passEventCount = matchingEvents.filter((e) => e.success).length;
    const baseSuccess = 91 + (h % 8);
    const successRatePct = Number(
      Math.min(
        99.9,
        (baseSuccess * 4 +
          passHistoryCount * 100 +
          passEventCount * 100) /
          (4 + matchingHistory.length + matchingEvents.length)
      ).toFixed(1)
    );

    const tokenSamples = matchingEvents
      .map((e) => e.tokens)
      .filter((t) => t > 0);
    const avgTokensPerRun =
      tokenSamples.length > 0
        ? Math.round(
            (baseTokens + tokenSamples.reduce((a, b) => a + b, 0)) /
              (1 + tokenSamples.length)
          )
        : baseTokens;

    const promptShare = 0.6 + ((h % 11) * 0.01);
    const observedPromptTokens = matchingEvents.reduce(
      (sum, e) => sum + (e.promptTokens ?? Math.round(e.tokens * promptShare)),
      0
    );
    const observedCompletionTokens = matchingEvents.reduce(
      (sum, e) => sum + (e.completionTokens ?? Math.max(0, e.tokens - Math.round(e.tokens * promptShare))),
      0
    );

    const windowLabels = ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'D-1', 'Today'];
    const trend: TemplateTrendPoint[] = windowLabels.map((windowLabel, wIdx) => {
      const wave = ((h + wIdx * 17) % 9) - 4;
      const windowUses =
        wIdx === 6
          ? Math.max(1, Math.round(usageCount * 0.22) + extraUses)
          : Math.max(1, Math.round(usageCount * 0.13) + wave);
      const latencyStep = Math.round(
        avgResponseTimeMs + (3 - wIdx) * 12 + wave * 6
      );
      const dayTokenBase = windowUses * avgTokensPerRun;
      const extraTodayTokens =
        wIdx === 6 ? observedPromptTokens + observedCompletionTokens : 0;
      const totalTokensDay = dayTokenBase + extraTodayTokens;
      const promptTokensDay =
        wIdx === 6 && observedPromptTokens > 0
          ? Math.round(dayTokenBase * promptShare) + observedPromptTokens
          : Math.round(totalTokensDay * promptShare);
      const completionTokensDay = Math.max(0, totalTokensDay - promptTokensDay);

      return {
        windowLabel,
        usageCount: windowUses,
        avgResponseTimeMs: Math.max(140, latencyStep),
        successRatePct: Number(
          Math.min(100, Math.max(80, successRatePct + (wIdx - 3) * 0.3)).toFixed(1)
        ),
        totalTokens: totalTokensDay,
        promptTokens: promptTokensDay,
        completionTokens: completionTokensDay,
      };
    });

    const totalTokens = trend.reduce((sum, pt) => sum + pt.totalTokens, 0);
    const promptTokens = trend.reduce((sum, pt) => sum + pt.promptTokens, 0);
    const completionTokens = trend.reduce((sum, pt) => sum + pt.completionTokens, 0);

    const estimatedCostPer1kRunsUsd = Number(
      ((avgTokensPerRun / 1_000_000) * 1.25 * 1000).toFixed(2)
    );

    const latestEventTs = matchingEvents[0]?.timestamp || 0;
    const latestHistTs = matchingHistory[0]?.timestamp || 0;
    const latestBenchTs = matchingBenchmarks[0]?.timestamp || 0;
    const lastUsedAt = Math.max(
      latestEventTs,
      latestHistTs,
      latestBenchTs,
      now - (idx + 1) * 1800_000
    );

    const firstLat = trend[0].avgResponseTimeMs;
    const lastLat = trend[trend.length - 1].avgResponseTimeMs;
    const latencyDeltaPct = Number(
      (((lastLat - firstLat) / Math.max(1, firstLat)) * 100).toFixed(1)
    );

    return {
      templateId: tplId,
      templateName: tplName,
      category: tpl.category || 'Governance',
      jurisdictions: tpl.jurisdictions || [],
      usageCount,
      usageSharePct: 0,
      avgResponseTimeMs,
      p95ResponseTimeMs,
      latencyDeltaPct,
      successRatePct,
      avgTokensPerRun,
      totalTokens,
      promptTokens,
      completionTokens,
      estimatedCostPer1kRunsUsd,
      lastUsedAt,
      trend,
    };
  });

  const totalUses = rawSummaries.reduce((acc, s) => acc + s.usageCount, 0) || 1;
  return rawSummaries
    .map((s) => ({
      ...s,
      usageSharePct: Number(((s.usageCount / totalUses) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.usageCount - a.usageCount);
}

/**
 * Builds unified time-series data for Recharts charts tracking both
 * token usage statistics (prompt/completion/total) and per-template usage frequency over time.
 */
export function buildAnalyticsTimeSeries(
  summaries: TemplateMetricSummary[],
  selectedTemplateName: string = 'All',
  timeframe: '7d' | '14d' = '7d'
): {
  points: AnalyticsTimeSeriesPoint[];
  seriesMeta: AnalyticsSeriesMeta[];
} {
  const activeSummaries =
    selectedTemplateName === 'All'
      ? summaries
      : summaries.filter((s) => s.templateName === selectedTemplateName);

  const trackedTemplates = (activeSummaries.length > 0 ? activeSummaries : summaries).slice(0, 5);
  const seriesMeta: AnalyticsSeriesMeta[] = trackedTemplates.map((tpl, idx) => ({
    key: `tpl_${idx}`,
    templateId: tpl.templateId,
    templateName: tpl.templateName,
    color: ANALYTICS_SERIES_COLORS[idx % ANALYTICS_SERIES_COLORS.length],
  }));

  const labels7d = ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'D-1', 'Today'];
  const labels14d = [
    'D-13',
    'D-12',
    'D-11',
    'D-10',
    'D-9',
    'D-8',
    'D-7',
    ...labels7d,
  ];
  const windowLabels = timeframe === '14d' ? labels14d : labels7d;

  const points: AnalyticsTimeSeriesPoint[] = windowLabels.map((windowLabel, wIdx) => {
    const mappedIdx =
      timeframe === '14d'
        ? Math.max(0, wIdx - 7)
        : wIdx;
    const factor =
      timeframe === '14d' && wIdx < 7
        ? 0.82 + ((wIdx % 3) * 0.08)
        : 1;

    let totalUses = 0;
    let totalTokens = 0;
    let promptTokens = 0;
    let completionTokens = 0;

    const point: AnalyticsTimeSeriesPoint = {
      windowLabel,
      totalUses: 0,
      totalTokens: 0,
      promptTokens: 0,
      completionTokens: 0,
      avgTokensPerRun: 0,
    };

    activeSummaries.forEach((tpl) => {
      const tr = tpl.trend[mappedIdx] || tpl.trend[tpl.trend.length - 1];
      if (!tr) return;
      const uses = Math.max(1, Math.round(tr.usageCount * factor));
      const pTok = Math.round(tr.promptTokens * factor);
      const cTok = Math.round(tr.completionTokens * factor);
      totalUses += uses;
      promptTokens += pTok;
      completionTokens += cTok;
      totalTokens += pTok + cTok;
    });

    seriesMeta.forEach((meta, mIdx) => {
      const tpl = trackedTemplates[mIdx];
      const tr = tpl?.trend[mappedIdx] || tpl?.trend[tpl.trend.length - 1];
      point[meta.key] = tr ? Math.max(1, Math.round(tr.usageCount * factor)) : 0;
    });

    point.totalUses = totalUses;
    point.promptTokens = promptTokens;
    point.completionTokens = completionTokens;
    point.totalTokens = totalTokens;
    point.avgTokensPerRun = totalUses > 0 ? Math.round(totalTokens / totalUses) : 0;

    return point;
  });

  return { points, seriesMeta };
}
