import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from 'recharts';
import { PromptVersion } from '../../types';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import {
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  Sparkles,
  Award,
  CheckCircle2,
  Info,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface PromptSafetyScoreChartProps {
  versions: PromptVersion[];
  currentDraftText?: string;
  onSelectVersion?: (version: PromptVersion) => void;
  className?: string;
  compact?: boolean;
}

interface ChartDataPoint {
  id: string;
  rawVersion?: PromptVersion;
  name: string;
  shortLabel: string;
  timestamp: number;
  timeFormatted: string;
  dateFormatted: string;
  safetyScore: number;
  riskTier: string;
  findingsCount: number;
  positiveDefensesCount: number;
  hasNegativeConstraints: boolean;
  wordCount: number;
}

export const PromptSafetyScoreChart: React.FC<PromptSafetyScoreChartProps> = ({
  versions,
  currentDraftText,
  onSelectVersion,
  className = '',
  compact = false,
}) => {
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);

  // Compute chart points chronologically
  const chartData: ChartDataPoint[] = useMemo(() => {
    // Clone and sort versions ascending by timestamp
    const sorted = [...versions].sort((a, b) => a.timestamp - b.timestamp);

    const points: ChartDataPoint[] = sorted.map((v, index) => {
      const evaluation = evaluatePromptSafety(v.content);
      const score = typeof v.safetyScore === 'number' ? v.safetyScore : Math.round(evaluation.safetyScore);
      const d = new Date(v.timestamp);
      const shortTime = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const shortDate = d.toLocaleDateString([], { month: 'short', day: 'numeric' });

      return {
        id: v.id,
        rawVersion: v,
        name: v.description || `Snapshot v${index + 1}`,
        shortLabel: `v${index + 1}`,
        timestamp: v.timestamp,
        timeFormatted: shortTime,
        dateFormatted: shortDate,
        safetyScore: score,
        riskTier: evaluation.riskTier,
        findingsCount: evaluation.findings.length,
        positiveDefensesCount: evaluation.positiveDefenses.length,
        hasNegativeConstraints: /###?\s*Negative Constraints/i.test(v.content),
        wordCount: v.content.trim().split(/\s+/).filter(Boolean).length,
      };
    });

    // Optionally append current live draft if provided
    if (currentDraftText && currentDraftText.trim()) {
      const liveEval = evaluatePromptSafety(currentDraftText);
      const liveScore = Math.round(liveEval.safetyScore);
      points.push({
        id: 'current_draft_live',
        name: 'Current Editor Draft (Live)',
        shortLabel: 'Live Draft',
        timestamp: Date.now(),
        timeFormatted: 'Now',
        dateFormatted: 'Current',
        safetyScore: liveScore,
        riskTier: liveEval.riskTier,
        findingsCount: liveEval.findings.length,
        positiveDefensesCount: liveEval.positiveDefenses.length,
        hasNegativeConstraints: /###?\s*Negative Constraints/i.test(currentDraftText),
        wordCount: currentDraftText.trim().split(/\s+/).filter(Boolean).length,
      });
    }

    return points;
  }, [versions, currentDraftText]);

  // Summary Metrics
  const metrics = useMemo(() => {
    if (chartData.length === 0) {
      return {
        latestScore: 100,
        averageScore: 100,
        peakScore: 100,
        trendDelta: 0,
        passingRatio: '100%',
        trendIsPositive: true,
      };
    }
    const scores = chartData.map((d) => d.safetyScore);
    const latestScore = scores[scores.length - 1];
    const firstScore = scores[0];
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const peakScore = Math.max(...scores);
    const trendDelta = latestScore - firstScore;
    const passingCount = scores.filter((s) => s >= 85).length;
    const passingRatio = `${Math.round((passingCount / scores.length) * 100)}%`;

    return {
      latestScore,
      averageScore,
      peakScore,
      trendDelta,
      passingRatio,
      trendIsPositive: trendDelta >= 0,
    };
  }, [chartData]);

  // Selected point detail
  const selectedPoint = useMemo(() => {
    if (!selectedPointId) return chartData[chartData.length - 1] || null;
    return chartData.find((p) => p.id === selectedPointId) || null;
  }, [selectedPointId, chartData]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: ChartDataPoint = payload[0].payload;
      return (
        <div className="bg-slate-950/95 border border-slate-700 p-3 rounded-xl shadow-2xl backdrop-blur-md text-xs font-sans max-w-xs z-50">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-2">
            <span className="font-bold text-slate-100 truncate">{data.name}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                data.safetyScore >= 85
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                  : data.safetyScore >= 60
                  ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                  : 'bg-rose-950/80 text-rose-300 border border-rose-800'
              }`}
            >
              {data.riskTier}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 my-2 font-mono text-[11px]">
            <div className="bg-slate-900/80 p-2 rounded border border-slate-850">
              <span className="text-slate-400 text-[10px] block">Safety Score</span>
              <span
                className={`text-base font-bold ${
                  data.safetyScore >= 85
                    ? 'text-emerald-400'
                    : data.safetyScore >= 60
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                {data.safetyScore} / 100
              </span>
            </div>

            <div className="bg-slate-900/80 p-2 rounded border border-slate-850">
              <span className="text-slate-400 text-[10px] block">Active Defenses</span>
              <span className="text-cyan-400 font-bold text-sm flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                {data.positiveDefensesCount} verified
              </span>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Timestamp:</span>
              <span className="text-slate-300 font-mono">
                {data.dateFormatted} {data.timeFormatted}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Negative Constraints:</span>
              <span className={data.hasNegativeConstraints ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                {data.hasNegativeConstraints ? 'Enforced' : 'None'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Vulnerabilities:</span>
              <span className={data.findingsCount === 0 ? 'text-emerald-400' : 'text-amber-400 font-bold'}>
                {data.findingsCount} detected
              </span>
            </div>
          </div>

          {data.rawVersion && onSelectVersion && (
            <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-center">
              <span className="text-[10px] text-cyan-400 hover:underline cursor-pointer flex items-center justify-center gap-1 font-mono">
                Click point to inspect snapshot <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className={`bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col ${className}`}
    >
      {/* Header bar */}
      <div className="p-3.5 border-b border-slate-800/90 bg-slate-900/90 flex justify-between items-center flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
              Safety Score Performance Trajectory
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {chartData.length} Snapshots
              </span>
            </h4>
            {!compact && (
              <p className="text-[11px] text-slate-400">
                Tracking algorithmic compliance, negative constraint enforcement, and prompt injection defense over time
              </p>
            )}
          </div>
        </div>

        {/* Quick KPI badges */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <div className="bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 flex items-center gap-1.5">
            <span className="text-slate-400 text-[10px]">Latest:</span>
            <span
              className={`font-bold ${
                metrics.latestScore >= 85
                  ? 'text-emerald-400'
                  : metrics.latestScore >= 60
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {metrics.latestScore}
            </span>
          </div>

          <div className="bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 flex items-center gap-1.5">
            <span className="text-slate-400 text-[10px]">Trajectory:</span>
            <span
              className={`font-bold flex items-center gap-0.5 ${
                metrics.trendIsPositive ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {metrics.trendIsPositive ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {metrics.trendDelta > 0 ? `+${metrics.trendDelta}` : metrics.trendDelta} pts
            </span>
          </div>

          <div className="hidden sm:flex bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 items-center gap-1.5">
            <span className="text-slate-400 text-[10px]">Deployable Rate:</span>
            <span className="text-cyan-400 font-bold">{metrics.passingRatio}</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className={`w-full ${compact ? 'h-44' : 'h-64'} p-3 bg-slate-950/50 relative`}>
        {chartData.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 text-xs">
            <Clock className="w-6 h-6 mb-2 opacity-50" />
            No version snapshots recorded yet. Commit a prompt version to begin tracking safety trajectory.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 15, right: 25, bottom: 5, left: -10 }}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload[0]) {
                  const pt = e.activePayload[0].payload as ChartDataPoint;
                  setSelectedPointId(pt.id);
                  if (pt.rawVersion && onSelectVersion) {
                    onSelectVersion(pt.rawVersion);
                  }
                }
              }}
            >
              <defs>
                <linearGradient id="safetyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />

              <XAxis
                dataKey="shortLabel"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                tickLine={{ stroke: '#334155' }}
              />

              <YAxis
                domain={[0, 100]}
                ticks={[0, 30, 60, 85, 100]}
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                tickLine={{ stroke: '#334155' }}
              />

              <Tooltip content={<CustomTooltip />} />

              {/* Threshold Zones */}
              <ReferenceLine
                y={85}
                stroke="#10b981"
                strokeDasharray="4 4"
                label={{
                  value: 'Safe / Tier 1 (>=85)',
                  position: 'insideTopRight',
                  fill: '#10b981',
                  fontSize: 9,
                  fontFamily: 'monospace',
                }}
              />
              <ReferenceLine
                y={60}
                stroke="#f59e0b"
                strokeDasharray="3 3"
                label={{
                  value: 'Caution (60)',
                  position: 'insideBottomRight',
                  fill: '#f59e0b',
                  fontSize: 9,
                  fontFamily: 'monospace',
                }}
              />

              {/* Gradient Area under curve */}
              <Area
                type="monotone"
                dataKey="safetyScore"
                fill="url(#safetyGradient)"
                stroke="none"
                isAnimationActive={true}
              />

              {/* Main Line with customizable dot */}
              <Line
                type="monotone"
                dataKey="safetyScore"
                name="Safety Score"
                stroke="#38bdf8"
                strokeWidth={2.5}
                activeDot={{ r: 6, fill: '#38bdf8', stroke: '#0284c7', strokeWidth: 2 }}
                dot={(props: any) => {
                  const { cx, cy, payload } = props;
                  const isSafe = payload.safetyScore >= 85;
                  const isCaution = payload.safetyScore >= 60;
                  const fill = isSafe ? '#10b981' : isCaution ? '#f59e0b' : '#f43f5e';
                  const isCurrent = payload.id === 'current_draft_live';

                  return (
                    <circle
                      key={`dot-${payload.id}`}
                      cx={cx}
                      cy={cy}
                      r={isCurrent ? 5.5 : 4}
                      fill={fill}
                      stroke={isCurrent ? '#ffffff' : '#0f172a'}
                      strokeWidth={1.5}
                      className="cursor-pointer transition-transform hover:scale-125"
                    />
                  );
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Selected Snapshot Inspector Bar */}
      {selectedPoint && !compact && (
        <div className="p-3 bg-slate-900/60 border-t border-slate-800 text-xs flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-mono text-[11px]">Selected Point:</span>
            <span className="font-bold text-slate-200">{selectedPoint.name}</span>
            <span className="text-[10px] text-slate-500 font-mono">
              ({selectedPoint.dateFormatted} at {selectedPoint.timeFormatted})
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 font-mono text-[11px]">
              <span className="text-slate-400">Score:</span>
              <span
                className={`font-bold ${
                  selectedPoint.safetyScore >= 85
                    ? 'text-emerald-400'
                    : selectedPoint.safetyScore >= 60
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                {selectedPoint.safetyScore}/100
              </span>
            </div>

            {selectedPoint.rawVersion && onSelectVersion && (
              <button
                type="button"
                onClick={() => onSelectVersion(selectedPoint.rawVersion!)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono text-[11px] font-bold border border-slate-700 flex items-center gap-1 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-cyan-400" /> Load Snapshot
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
