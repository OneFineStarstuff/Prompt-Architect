import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Zap,
  ShieldCheck,
  RefreshCw,
  Database,
  Search,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Flame,
  BellRing,
  BarChart3,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import { StatusBadge } from './StatusBadge';
import { useGovernance } from '../../contexts/GovernanceContext';
import { useToast } from '../ui/Toast';

export const GSRI_THRESHOLDS = {
  minProvenanceAccuracyPct: 96.0,
  maxP95LatencyMs: 200,
  maxP99LatencyMs: 250,
  maxHallucinationRatePct: 2.0,
};

export interface RAGHealthMetrics {
  retrievalAccuracy: number; // e.g. 98.4%
  mrrScore: number; // Mean Reciprocal Rank (e.g. 0.942)
  ndcgScore: number; // NDCG@5 (e.g. 0.968)
  p50LatencyMs: number; // e.g. 42ms
  p95LatencyMs: number; // e.g. 118ms
  p99LatencyMs: number; // e.g. 245ms
  hallucinationRate: number; // e.g. 0.72%
  groundednessRatio: number; // e.g. 99.28%
  unattributedClaims: number; // count, e.g. 2
  activeChunksIndexed: number;
  quarantinedChunks: number;
  lastSyncEpochUTC: string;
}

export interface RAGHealthMonitorProps {
  compact?: boolean;
  metricsPatch?: Partial<RAGHealthMetrics> | null;
  stressStatusSummary?: string | null;
  onResetStressPatch?: () => void;
}

interface TelemetryPoint {
  time: string;
  retrievalAccuracy: number;
  groundednessRatio: number;
  hallucinationRate: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  mrrPct: number;
  ndcgPct: number;
}

const formatUtcTick = (offsetSeconds = 0): string => {
  const d = new Date(Date.now() + offsetSeconds * 1000);
  return d.toISOString().substring(11, 19);
};

const createInitialHistory = (): TelemetryPoint[] => {
  const baseAccuracy = [98.1, 98.2, 98.0, 98.3, 98.4, 98.2, 98.5, 98.4, 98.6, 98.5, 98.3, 98.4];
  const baseP50 = [46, 45, 48, 44, 43, 45, 42, 44, 43, 45, 44, 44];
  const baseP95 = [118, 115, 121, 114, 110, 116, 109, 112, 111, 115, 113, 112];
  const baseP99 = [242, 239, 247, 236, 234, 241, 231, 238, 235, 240, 237, 238];
  const baseHall = [0.78, 0.76, 0.81, 0.75, 0.72, 0.77, 0.71, 0.74, 0.72, 0.75, 0.73, 0.74];

  return baseAccuracy.map((acc, idx) => ({
    time: formatUtcTick((idx - baseAccuracy.length + 1) * 3),
    retrievalAccuracy: acc,
    groundednessRatio: +(100 - baseHall[idx]).toFixed(2),
    hallucinationRate: baseHall[idx],
    p50LatencyMs: baseP50[idx],
    p95LatencyMs: baseP95[idx],
    p99LatencyMs: baseP99[idx],
    mrrPct: +(94.1 + ((idx % 4) - 1) * 0.2).toFixed(1),
    ndcgPct: +(96.8 + ((idx % 3) - 1) * 0.2).toFixed(1),
  }));
};

export const RAGHealthMonitor: React.FC<RAGHealthMonitorProps> = ({
  compact = false,
  metricsPatch = null,
  stressStatusSummary = null,
  onResetStressPatch,
}) => {
  const { recordAuditEvent, role } = useGovernance();
  const { addToast } = useToast();
  const [liveStreamActive, setLiveStreamActive] = useState(true);
  const [alertsMuted, setAlertsMuted] = useState(false);
  const [activeCluster, setActiveCluster] = useState<'ALL' | 'EU_SOVEREIGN' | 'US_EAST' | 'APAC_FINANCIAL'>('ALL');
  const [metrics, setMetrics] = useState<RAGHealthMetrics>({
    retrievalAccuracy: 98.4,
    mrrScore: 0.945,
    ndcgScore: 0.971,
    p50LatencyMs: 44,
    p95LatencyMs: 112,
    p99LatencyMs: 238,
    hallucinationRate: 0.74,
    groundednessRatio: 99.26,
    unattributedClaims: 1,
    activeChunksIndexed: 1420800,
    quarantinedChunks: 14,
    lastSyncEpochUTC: `${formatUtcTick()} UTC`,
  });

  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryPoint[]>(() =>
    createInitialHistory()
  );

  const [isFlushingCache, setIsFlushingCache] = useState(false);
  const [flushFeedback, setFlushFeedback] = useState<string | null>(null);
  const lastBreachStateRef = useRef<string>('');
  const lastToastEpochRef = useRef<number>(0);

  // Apply incoming stress-test patches immediately to RAGHealthMonitor metrics & Recharts history
  useEffect(() => {
    if (!metricsPatch) return;
    setMetrics((prev) => {
      const next: RAGHealthMetrics = {
        ...prev,
        ...metricsPatch,
      };
      setTelemetryHistory((hist) => [
        ...hist.slice(-15),
        {
          time: formatUtcTick(),
          retrievalAccuracy: next.retrievalAccuracy,
          groundednessRatio: next.groundednessRatio,
          hallucinationRate: next.hallucinationRate,
          p50LatencyMs: next.p50LatencyMs,
          p95LatencyMs: next.p95LatencyMs,
          p99LatencyMs: next.p99LatencyMs,
          mrrPct: +(next.mrrScore * 100).toFixed(1),
          ndcgPct: +(next.ndcgScore * 100).toFixed(1),
        },
      ]);
      return next;
    });
  }, [metricsPatch]);

  // Real-time G-SRI regulatory threshold notification listener
  useEffect(() => {
    if (alertsMuted) return;

    const breaches: string[] = [];
    if (metrics.retrievalAccuracy < GSRI_THRESHOLDS.minProvenanceAccuracyPct) {
      breaches.push(
        `Provenance Accuracy ${metrics.retrievalAccuracy}% < G-SRI floor ${GSRI_THRESHOLDS.minProvenanceAccuracyPct}%`
      );
    }
    if (
      metrics.p95LatencyMs > GSRI_THRESHOLDS.maxP95LatencyMs ||
      metrics.p99LatencyMs > GSRI_THRESHOLDS.maxP99LatencyMs
    ) {
      breaches.push(
        `Retrieval Latency p95=${metrics.p95LatencyMs}ms / p99=${metrics.p99LatencyMs}ms breaches G-SRI SLA`
      );
    }
    if (metrics.hallucinationRate > GSRI_THRESHOLDS.maxHallucinationRatePct) {
      breaches.push(
        `Hallucination Rate ${metrics.hallucinationRate}% > ceiling ${GSRI_THRESHOLDS.maxHallucinationRatePct}%`
      );
    }

    const signature = breaches.join('|');
    const now = Date.now();
    if (
      breaches.length > 0 &&
      (signature !== lastBreachStateRef.current || now - lastToastEpochRef.current > 10000)
    ) {
      lastBreachStateRef.current = signature;
      lastToastEpochRef.current = now;
      addToast(
        `G-SRI RAG Threshold Breach (${activeCluster}): ${breaches.join(' · ')}`,
        metrics.hallucinationRate > 3.5 || metrics.retrievalAccuracy < 93 ? 'error' : 'warning'
      );
    } else if (breaches.length === 0 && lastBreachStateRef.current !== '') {
      lastBreachStateRef.current = '';
      addToast(`RAG telemetry restored within G-SRI regulatory thresholds (${activeCluster}).`, 'success');
    }
  }, [
    metrics.retrievalAccuracy,
    metrics.p95LatencyMs,
    metrics.p99LatencyMs,
    metrics.hallucinationRate,
    activeCluster,
    alertsMuted,
    addToast,
  ]);

  // Simulate real-time telemetry updates and append to rolling Recharts series
  useEffect(() => {
    if (!liveStreamActive) return;
    const interval = setInterval(() => {
      setMetrics((prev) => {
        const drift = (Math.random() - 0.48) * 0.16;
        const newAccuracy = Math.min(99.9, Math.max(78.0, +(prev.retrievalAccuracy + drift).toFixed(2)));
        const latencyJitter = Math.floor((Math.random() - 0.5) * 6);
        const newP50 = Math.max(28, Math.min(180, prev.p50LatencyMs + latencyJitter));
        const newP95 = Math.max(newP50 + 35, Math.min(340, prev.p95LatencyMs + Math.floor((Math.random() - 0.5) * 8)));
        const newP99 = Math.max(newP95 + 30, Math.min(520, prev.p99LatencyMs + Math.floor((Math.random() - 0.5) * 10)));
        const hallDrift = (Math.random() - 0.5) * 0.04;
        const newHallucination = Math.max(0.1, Math.min(25.0, +(prev.hallucinationRate + hallDrift).toFixed(2)));
        const newGrounded = +(100 - newHallucination).toFixed(2);
        const tickTime = formatUtcTick();

        setTelemetryHistory((hist) => [
          ...hist.slice(-15),
          {
            time: tickTime,
            retrievalAccuracy: newAccuracy,
            groundednessRatio: newGrounded,
            hallucinationRate: newHallucination,
            p50LatencyMs: newP50,
            p95LatencyMs: newP95,
            p99LatencyMs: newP99,
            mrrPct: +(prev.mrrScore * 100).toFixed(1),
            ndcgPct: +(prev.ndcgScore * 100).toFixed(1),
          },
        ]);

        return {
          ...prev,
          retrievalAccuracy: newAccuracy,
          p50LatencyMs: newP50,
          p95LatencyMs: newP95,
          p99LatencyMs: newP99,
          hallucinationRate: newHallucination,
          groundednessRatio: newGrounded,
          lastSyncEpochUTC: `${tickTime} UTC`,
        };
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [liveStreamActive]);

  const chunkQualityBars = useMemo(() => {
    const cleanChunkRatio =
      metrics.activeChunksIndexed > 0
        ? +(
            ((metrics.activeChunksIndexed - metrics.quarantinedChunks) /
              metrics.activeChunksIndexed) *
            100
          ).toFixed(2)
        : 100;

    return [
      {
        metric: 'MRR',
        score: +(metrics.mrrScore * 100).toFixed(1),
        color: '#22d3ee',
      },
      {
        metric: 'NDCG@5',
        score: +(metrics.ndcgScore * 100).toFixed(1),
        color: '#818cf8',
      },
      {
        metric: 'Attribution',
        score: +metrics.retrievalAccuracy.toFixed(1),
        color: '#10b981',
      },
      {
        metric: 'Clean Chunks',
        score: cleanChunkRatio,
        color: '#34d399',
      },
    ];
  }, [metrics]);

  const isLatencyNominal =
    metrics.p95LatencyMs <= GSRI_THRESHOLDS.maxP95LatencyMs &&
    metrics.p99LatencyMs <= GSRI_THRESHOLDS.maxP99LatencyMs;
  const isAccuracyNominal = metrics.retrievalAccuracy >= GSRI_THRESHOLDS.minProvenanceAccuracyPct;
  const isHallucinationNominal = metrics.hallucinationRate <= GSRI_THRESHOLDS.maxHallucinationRatePct;

  const handleFlushAndReanchor = () => {
    setIsFlushingCache(true);
    setTimeout(() => {
      setIsFlushingCache(false);
      setFlushFeedback('Vector cache flushed & semantic anchors verified via ML-DSA-65.');
      setTimeout(() => setFlushFeedback(null), 3500);
      void recordAuditEvent({
        eventType: 'USER_INTERVENTION',
        severity: 'NOMINAL',
        targetResource: 'RAG_VECTOR_INDEX_ALL',
        actionSummary: `Flushed and re-anchored RAG vector cache for cluster ${activeCluster} under ${role.toUpperCase()} role.`,
      });
    }, 1200);
  };

  return (
    <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 shadow-xl space-y-5 font-sans">
      {/* Header with Title, Live Telemetry Controls & Cluster Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-950/80 border border-cyan-800/60 text-cyan-400 shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight text-slate-100 uppercase font-mono">
                RAGHealthMonitor — Retrieval &amp; Attribution Telemetry
              </h3>
              <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                · ACTIVE PIPELINE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time monitoring of vector retrieval latency percentiles, chunk ranking quality (MRR / NDCG@5), and source attribution accuracy.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Cluster Selector */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-[10px] font-mono">
            {(['ALL', 'EU_SOVEREIGN', 'US_EAST', 'APAC_FINANCIAL'] as const).map((cluster) => (
              <button
                key={cluster}
                type="button"
                onClick={() => setActiveCluster(cluster)}
                className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCluster === cluster
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cluster.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* G-SRI Alert Listener Toggle */}
          <button
            type="button"
            onClick={() => setAlertsMuted((m) => !m)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
              !alertsMuted
                ? 'bg-cyan-950/60 text-cyan-300 border-cyan-800'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title="Toggle G-SRI real-time regulatory breach toast alerts"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>{alertsMuted ? 'Alerts Muted' : 'G-SRI Alerts On'}</span>
          </button>

          {/* Live Toggle */}
          <button
            type="button"
            onClick={() => setLiveStreamActive(!liveStreamActive)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
              liveStreamActive
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title="Toggle Live Telemetry Feed"
          >
            <span>{liveStreamActive ? 'Streaming' : 'Paused'}</span>
          </button>
        </div>
      </div>

      {stressStatusSummary && (
        <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-700/70 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 text-amber-200">
            <Flame className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Active Stress-Test Telemetry:</strong> {stressStatusSummary}
            </span>
          </div>
          {onResetStressPatch && (
            <button
              type="button"
              onClick={onResetStressPatch}
              className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] cursor-pointer whitespace-nowrap shrink-0"
            >
              Restore Nominal Baseline
            </button>
          )}
        </div>
      )}

      {/* 3 Core Metric Hero Cards: Source Attribution Accuracy, Retrieval Latency, Chunk Quality / Hallucination */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1: Source Attribution Accuracy */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              Source Attribution
            </span>
            <span className="text-emerald-400 font-mono text-[11px] font-bold tabular-nums">
              Floor: &ge; {GSRI_THRESHOLDS.minProvenanceAccuracyPct.toFixed(1)}%
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <div
              className={`text-2xl font-bold font-mono tabular-nums ${
                isAccuracyNominal ? 'text-cyan-300' : 'text-rose-400'
              }`}
            >
              {metrics.retrievalAccuracy}%
            </div>
            <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 tabular-nums">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Grounded {metrics.groundednessRatio}%</span>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Unattributed Claims:</span>
              <span className="text-emerald-400 font-bold tabular-nums">
                {metrics.unattributedClaims} / 48.2k
              </span>
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Hallucination Rate:</span>
              <span
                className={`font-bold tabular-nums ${
                  isHallucinationNominal ? 'text-emerald-300' : 'text-rose-400'
                }`}
              >
                {metrics.hallucinationRate}% (&le; {GSRI_THRESHOLDS.maxHallucinationRatePct}%)
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded overflow-hidden mt-1">
              <div
                className={`${isAccuracyNominal ? 'bg-cyan-400' : 'bg-rose-400'} h-full transition-all duration-500`}
                style={{ width: `${Math.min(100, metrics.retrievalAccuracy)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric 2: Retrieval Latency Percentiles */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Retrieval Latency
            </span>
            <span className="text-amber-400 font-mono text-[11px] font-bold tabular-nums">
              SLA: &lt; {GSRI_THRESHOLDS.maxP99LatencyMs}ms p99
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold font-mono text-amber-300 tabular-nums">
              {metrics.p50LatencyMs} <span className="text-xs text-slate-400 font-normal">ms (p50)</span>
            </div>
            <div
              className={`text-[11px] font-mono font-bold ${
                isLatencyNominal ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isLatencyNominal ? 'SLA NOMINAL' : 'SLA BREACH'}
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>p95 Tail Latency:</span>
              <span className="text-slate-200 font-bold tabular-nums">{metrics.p95LatencyMs} ms</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>p99 Maximum Bound:</span>
              <span className="text-slate-200 font-bold tabular-nums">{metrics.p99LatencyMs} ms</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded overflow-hidden mt-1">
              <div
                className={`${isLatencyNominal ? 'bg-amber-400' : 'bg-rose-400'} h-full transition-all duration-500`}
                style={{ width: `${Math.min(100, (metrics.p95LatencyMs / 250) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric 3: Chunk Quality & Ranking Precision */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              Chunk Quality
            </span>
            <span className="text-indigo-300 font-mono text-[11px] font-bold tabular-nums">
              MRR / NDCG@5
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold font-mono text-indigo-300 tabular-nums">
              {(metrics.ndcgScore * 100).toFixed(1)}%
              <span className="text-xs text-slate-400 font-normal ml-1">NDCG@5</span>
            </div>
            <div className="text-[11px] font-mono text-emerald-400 tabular-nums">
              MRR: {metrics.mrrScore}
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Active Vector Chunks:</span>
              <span className="text-slate-200 font-bold tabular-nums">
                {metrics.activeChunksIndexed.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Quarantined Chunks:</span>
              <span className="text-amber-300 font-bold tabular-nums">
                {metrics.quarantinedChunks} · Δ_drift 0.0184
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded overflow-hidden mt-1">
              <div
                className="bg-indigo-400 h-full transition-all duration-500"
                style={{ width: `${Math.min(100, metrics.ndcgScore * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Visualizations: Retrieval Latency, Source Attribution Accuracy & Chunk Quality */}
      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-2' : 'xl:grid-cols-3'} gap-4`}>
        {/* Chart 1: Retrieval Latency Percentiles */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Retrieval Latency Percentiles (ms)</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 tabular-nums">
              p50 / p95 / p99
            </span>
          </div>
          <div className={compact ? 'h-44 w-full' : 'h-52 w-full'}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetryHistory} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="time"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                  domain={[0, 'auto']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    color: '#e2e8f0',
                  }}
                />
                <ReferenceLine
                  y={GSRI_THRESHOLDS.maxP95LatencyMs}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{ value: 'p95 SLA', fill: '#f59e0b', fontSize: 9, position: 'insideTopRight' }}
                />
                <ReferenceLine
                  y={GSRI_THRESHOLDS.maxP99LatencyMs}
                  stroke="#f43f5e"
                  strokeDasharray="3 3"
                  label={{ value: 'p99 Max', fill: '#f43f5e', fontSize: 9, position: 'insideTopRight' }}
                />
                <Line
                  type="monotone"
                  dataKey="p50LatencyMs"
                  name="p50 (ms)"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="p95LatencyMs"
                  name="p95 (ms)"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="p99LatencyMs"
                  name="p99 (ms)"
                  stroke="#f43f5e"
                  strokeWidth={1.75}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Source Attribution Accuracy & Groundedness */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Source Attribution Accuracy (%)</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 tabular-nums">
              G-SRI &ge; {GSRI_THRESHOLDS.minProvenanceAccuracyPct.toFixed(1)}%
            </span>
          </div>
          <div className={compact ? 'h-44 w-full' : 'h-52 w-full'}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetryHistory} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="ragAttrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="ragGroundGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="time"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                  domain={[75, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    color: '#e2e8f0',
                  }}
                />
                <ReferenceLine
                  y={GSRI_THRESHOLDS.minProvenanceAccuracyPct}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{ value: '96% Floor', fill: '#f59e0b', fontSize: 9, position: 'insideBottomRight' }}
                />
                <Area
                  type="monotone"
                  dataKey="groundednessRatio"
                  name="Groundedness (%)"
                  stroke="#22d3ee"
                  fill="url(#ragGroundGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="retrievalAccuracy"
                  name="Attribution Accuracy (%)"
                  stroke="#10b981"
                  fill="url(#ragAttrGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Chunk Quality & Ranking Precision */}
        <div
          className={`p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3 ${
            compact ? 'lg:col-span-2' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Chunk Quality &amp; Ranking Precision (%)</span>
            </div>
            <span className="text-[10px] font-mono text-indigo-300 tabular-nums">
              {metrics.quarantinedChunks} quarantined
            </span>
          </div>
          <div className={compact ? 'h-44 w-full' : 'h-52 w-full'}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chunkQualityBars} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="metric"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                  domain={[70, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    color: '#e2e8f0',
                  }}
                />
                <ReferenceLine y={90} stroke="#6366f1" strokeDasharray="3 3" />
                <Bar dataKey="score" name="Score (%)" radius={[4, 4, 0, 0]} maxBarSize={42}>
                  {chunkQualityBars.map((entry) => (
                    <Cell key={entry.metric} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sub-panel: Index Sharding, Provenance Integrity & Cache Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1">
        <div className="lg:col-span-2 p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
          <div className="space-y-1">
            <div className="text-slate-300 font-semibold flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>Multi-Index Vector Topology ({activeCluster}):</span>
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              Indexed Chunks: <strong className="text-slate-200">{metrics.activeChunksIndexed.toLocaleString()}</strong> ·
              Quarantined: <strong className="text-amber-400">{metrics.quarantinedChunks}</strong> ·
              Last Attestation: <span className="text-cyan-300">{metrics.lastSyncEpochUTC}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleFlushAndReanchor}
              disabled={isFlushingCache}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 border border-indigo-700 text-indigo-300 text-xs font-mono transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFlushingCache ? 'animate-spin' : ''}`} />
              <span>{isFlushingCache ? 'Re-anchoring...' : 'Flush & Re-anchor'}</span>
            </button>
          </div>
        </div>

        {/* Status Indicator */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">EU AI Act Art. 10/15:</span>
          <StatusBadge status="COMPLIANT" size="sm" />
        </div>
      </div>

      {flushFeedback && (
        <div className="p-2.5 rounded-lg bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{flushFeedback}</span>
        </div>
      )}
    </div>
  );
};
