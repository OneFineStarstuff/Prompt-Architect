import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip as RechartsTooltip,
} from 'recharts';
import {
  Activity,
  BarChart3,
  Clock,
  Cpu,
  Play,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Zap,
  ArrowUpDown,
} from 'lucide-react';
import { PromptTemplate } from '../../types';
import { usePersonas } from '../../contexts/PersonaContext';
import { loadBenchmarkRunHistory } from './TemplateBenchmarkSuite';
import {
  buildTemplateMetrics,
  loadTemplateUsageEvents,
  recordTemplateUsageEvent,
  StoredTemplateUsageEvent,
  TemplateMetricSummary,
} from '../../utils/templateMetricsTracker';
import { useToast } from './Toast';

interface TemplateMetricsPanelProps {
  activeTemplateId?: string | null;
  onSelectTemplateForEditing?: (template: Partial<PromptTemplate>) => void;
}

type SortField = 'usageCount' | 'avgResponseTimeMs' | 'successRatePct';

interface TemplateSparklineProps {
  points: Array<{ label: string; value: number }>;
  stroke: string;
  fill: string;
  unitLabel: string;
  width?: number;
  height?: number;
  ariaLabel: string;
}

const TemplateSparkline: React.FC<TemplateSparklineProps> = ({
  points,
  stroke,
  fill,
  unitLabel,
  width = 112,
  height = 30,
  ariaLabel,
}) => {
  const safeData = useMemo(
    () => (points.length > 1 ? points : [...points, ...(points.length ? points : [{ label: 'Now', value: 0 }])]),
    [points]
  );

  const gradientId = useMemo(
    () => `spark-${ariaLabel.replace(/[^a-zA-Z0-9]/g, '').slice(0, 24)}`,
    [ariaLabel]
  );

  return (
    <div
      style={{ width, height }}
      role="img"
      aria-label={ariaLabel}
      className="shrink-0"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={safeData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={stroke} stopOpacity={0.42} />
              <stop offset="95%" stopColor={fill} stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <RechartsTooltip
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const entry = payload[0]?.payload as { label: string; value: number };
              return (
                <div className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px] font-mono text-slate-200 shadow-lg tabular-nums whitespace-nowrap">
                  <span className="text-slate-400">{entry.label}: </span>
                  <span className="font-bold text-white">
                    {entry.value} {unitLabel}
                  </span>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={stroke}
            strokeWidth={1.75}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
            dot={false}
            activeDot={{ r: 3, fill: stroke, stroke: '#0f172a', strokeWidth: 1.5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const TemplateMetricsPanel: React.FC<TemplateMetricsPanelProps> = ({
  activeTemplateId,
  onSelectTemplateForEditing,
}) => {
  const { templates, history } = usePersonas();
  const { addToast } = useToast();

  const [usageEvents, setUsageEvents] = useState<StoredTemplateUsageEvent[]>(() =>
    loadTemplateUsageEvents()
  );
  const [selectedMetricTemplateId, setSelectedMetricTemplateId] = useState<string>(
    activeTemplateId || templates[0]?.id || ''
  );
  const [sortBy, setSortBy] = useState<SortField>('usageCount');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [listMode, setListMode] = useState<'cards' | 'table'>('cards');

  const trendSvgRef = useRef<SVGSVGElement | null>(null);
  const distributionSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (activeTemplateId) {
      setSelectedMetricTemplateId(activeTemplateId);
    }
  }, [activeTemplateId]);

  const benchmarkRuns = useMemo(() => loadBenchmarkRunHistory(), [usageEvents]);

  const metricSummaries = useMemo(
    () => buildTemplateMetrics(templates, history, benchmarkRuns, usageEvents),
    [templates, history, benchmarkRuns, usageEvents]
  );

  const sortedSummaries = useMemo(() => {
    return [...metricSummaries].sort((a, b) => {
      const diff = a[sortBy] - b[sortBy];
      return sortAsc ? diff : -diff;
    });
  }, [metricSummaries, sortBy, sortAsc]);

  const selectedMetric: TemplateMetricSummary | undefined = useMemo(
    () =>
      metricSummaries.find((m) => m.templateId === selectedMetricTemplateId) ||
      metricSummaries[0],
    [metricSummaries, selectedMetricTemplateId]
  );

  const totalWorkspaceUses = useMemo(
    () => metricSummaries.reduce((acc, m) => acc + m.usageCount, 0),
    [metricSummaries]
  );

  const workspaceAvgLatencyMs = useMemo(() => {
    if (metricSummaries.length === 0) return 0;
    return Math.round(
      metricSummaries.reduce((acc, m) => acc + m.avgResponseTimeMs, 0) /
        metricSummaries.length
    );
  }, [metricSummaries]);

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(field);
      setSortAsc(field === 'avgResponseTimeMs');
    }
  };

  const handleRecordSampleExecution = (metric: TemplateMetricSummary) => {
    const jitter = ((usageEvents.length * 37) % 90) - 45;
    const simulatedLatency = Math.max(160, metric.avgResponseTimeMs + jitter);
    const updated = recordTemplateUsageEvent({
      templateId: metric.templateId,
      templateName: metric.templateName,
      eventType: 'execute',
      responseTimeMs: simulatedLatency,
      tokens: metric.avgTokensPerRun,
      success: true,
    });
    setUsageEvents(updated);
    addToast(
      `Recorded execution metric for "${metric.templateName}" (${simulatedLatency} ms).`,
      'success'
    );
  };

  // D3 Dual-Series Performance Trend Chart (Usage Frequency Bars + Avg Response Time Line)
  useEffect(() => {
    const el = trendSvgRef.current;
    if (!el || !selectedMetric) return;

    const data = selectedMetric.trend;
    const width = 620;
    const height = 225;
    const margin = { top: 20, right: 54, bottom: 30, left: 44 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(el);
    svg.selectAll('*').remove();

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleBand()
      .domain(data.map((d) => d.windowLabel))
      .range([0, innerW])
      .padding(0.32);

    const maxUses = Math.max(10, (d3.max(data, (d) => d.usageCount) || 10) * 1.2);
    const yUses = d3.scaleLinear().domain([0, maxUses]).nice().range([innerH, 0]);

    const maxLat = Math.max(
      500,
      (d3.max(data, (d) => d.avgResponseTimeMs) || 500) * 1.18
    );
    const yLat = d3.scaleLinear().domain([0, maxLat]).nice().range([innerH, 0]);

    // Horizontal gridlines
    g.append('g')
      .call(
        d3
          .axisLeft(yUses)
          .ticks(4)
          .tickSize(-innerW)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '3,3');

    // Usage frequency bars
    g.selectAll('.usage-bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('x', (d) => x(d.windowLabel) || 0)
      .attr('y', (d) => yUses(d.usageCount))
      .attr('width', x.bandwidth())
      .attr('height', (d) => Math.max(2, innerH - yUses(d.usageCount)))
      .attr('rx', 4)
      .attr('fill', 'rgba(99, 102, 241, 0.45)')
      .attr('stroke', '#6366f1')
      .attr('stroke-width', 1);

    // Value labels above bars
    g.selectAll('.usage-label')
      .data(data)
      .enter()
      .append('text')
      .attr('x', (d) => (x(d.windowLabel) || 0) + x.bandwidth() / 2)
      .attr('y', (d) => yUses(d.usageCount) - 4)
      .attr('text-anchor', 'middle')
      .attr('fill', '#c7d2fe')
      .attr('font-size', '9.5px')
      .text((d) => `${d.usageCount}`);

    // Avg response time line
    const lineLat = d3
      .line<(typeof data)[0]>()
      .x((d) => (x(d.windowLabel) || 0) + x.bandwidth() / 2)
      .y((d) => yLat(d.avgResponseTimeMs))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#22d3ee')
      .attr('stroke-width', 2.4)
      .attr('d', lineLat);

    g.selectAll('.lat-node')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d) => (x(d.windowLabel) || 0) + x.bandwidth() / 2)
      .attr('cy', (d) => yLat(d.avgResponseTimeMs))
      .attr('r', 4)
      .attr('fill', '#020617')
      .attr('stroke', '#22d3ee')
      .attr('stroke-width', 2);

    const xAx = g
      .append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x));
    xAx.selectAll('text').attr('fill', '#94a3b8').attr('font-size', '10px');
    xAx.selectAll('path,line').attr('stroke', '#334155');

    const yAxL = g.append('g').call(d3.axisLeft(yUses).ticks(4));
    yAxL.selectAll('text').attr('fill', '#a5b4fc').attr('font-size', '9.5px');
    yAxL.selectAll('path,line').attr('stroke', '#334155');

    const yAxR = g
      .append('g')
      .attr('transform', `translate(${innerW},0)`)
      .call(d3.axisRight(yLat).ticks(4).tickFormat((d) => `${d}ms`));
    yAxR.selectAll('text').attr('fill', '#22d3ee').attr('font-size', '9.5px');
    yAxR.selectAll('path,line').attr('stroke', '#334155');
  }, [selectedMetric]);

  // D3 Top Templates Usage Share Horizontal Bar Chart
  useEffect(() => {
    const el = distributionSvgRef.current;
    if (!el) return;

    const topData = metricSummaries.slice(0, 6);
    const width = 460;
    const height = 225;
    const margin = { top: 14, right: 44, bottom: 24, left: 155 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(el);
    svg.selectAll('*').remove();

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const y = d3
      .scaleBand()
      .domain(topData.map((d) => d.templateName))
      .range([0, innerH])
      .padding(0.28);

    const maxCount = Math.max(10, (d3.max(topData, (d) => d.usageCount) || 20) * 1.15);
    const x = d3.scaleLinear().domain([0, maxCount]).range([0, innerW]);

    g.selectAll('.share-bar')
      .data(topData)
      .enter()
      .append('rect')
      .attr('y', (d) => y(d.templateName) || 0)
      .attr('x', 0)
      .attr('height', y.bandwidth())
      .attr('width', (d) => Math.max(4, x(d.usageCount)))
      .attr('rx', 4)
      .attr('fill', (d) =>
        d.templateId === selectedMetric?.templateId ? '#22d3ee' : '#334155'
      );

    g.selectAll('.share-count')
      .data(topData)
      .enter()
      .append('text')
      .attr('x', (d) => x(d.usageCount) + 6)
      .attr('y', (d) => (y(d.templateName) || 0) + y.bandwidth() / 2 + 3.5)
      .attr('fill', '#cbd5e1')
      .attr('font-size', '10px')
      .text((d) => `${d.usageCount}`);

    const yAx = g.append('g').call(
      d3
        .axisLeft(y)
        .tickFormat((name) =>
          name.length > 22 ? `${name.slice(0, 21)}…` : name
        )
    );
    yAx.selectAll('text').attr('fill', '#cbd5e1').attr('font-size', '10px');
    yAx.selectAll('path,line').attr('stroke', '#334155');
  }, [metricSummaries, selectedMetric?.templateId]);

  return (
    <div className="h-full flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-4 h-4 text-cyan-400" />
          <div>
            <h2 className="text-sm font-bold text-slate-100">TemplateMetrics</h2>
            <p className="text-[11px] text-slate-400 font-mono">
              Per-template frequency of use &amp; average response time sparkline telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedMetric?.templateId || ''}
            onChange={(e) => setSelectedMetricTemplateId(e.target.value)}
            aria-label="Inspect template metrics"
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-cyan-300 outline-none focus:border-cyan-500 max-w-[260px]"
          >
            {metricSummaries.map((m) => (
              <option key={m.templateId} value={m.templateId}>
                {m.templateName} ({m.usageCount} uses)
              </option>
            ))}
          </select>

          {selectedMetric && (
            <button
              type="button"
              onClick={() => handleRecordSampleExecution(selectedMetric)}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Play className="w-3 h-3" />
              <span>Log Execution Sample</span>
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* KPI Row */}
        {selectedMetric && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>FREQUENCY OF USE</span>
                <Activity className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <div className="text-2xl font-bold text-slate-100 font-mono tabular-nums">
                {selectedMetric.usageCount} runs
              </div>
              <div className="text-[11px] font-mono text-indigo-300 tabular-nums">
                {selectedMetric.usageSharePct}% of {totalWorkspaceUses} workspace runs
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>AVG RESPONSE TIME</span>
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold text-cyan-300 font-mono tabular-nums">
                {selectedMetric.avgResponseTimeMs} ms
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
                <span className="text-slate-400">P95: {selectedMetric.p95ResponseTimeMs} ms</span>
                <span
                  className={`inline-flex items-center gap-0.5 font-bold ${
                    selectedMetric.latencyDeltaPct <= 0
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {selectedMetric.latencyDeltaPct <= 0 ? (
                    <TrendingDown className="w-3 h-3" />
                  ) : (
                    <TrendingUp className="w-3 h-3" />
                  )}
                  {selectedMetric.latencyDeltaPct > 0 ? '+' : ''}
                  {selectedMetric.latencyDeltaPct}%
                </span>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>SAFETY &amp; PASS RATE</span>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400 font-mono tabular-nums">
                {selectedMetric.successRatePct}%
              </div>
              <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                Workspace Mean Latency: {workspaceAvgLatencyMs} ms
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>AVG TOKEN FOOTPRINT</span>
                <Cpu className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-amber-300 font-mono tabular-nums">
                {selectedMetric.avgTokensPerRun} tok
              </div>
              <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                Est. ${selectedMetric.estimatedCostPer1kRunsUsd}/1k runs
              </div>
            </div>
          </div>
        )}

        {/* D3 Charts Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  Performance Trend — {selectedMetric?.templateName || 'Selected Template'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-indigo-300">
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500/70 border border-indigo-400" />
                  Usage Frequency
                </span>
                <span className="flex items-center gap-1 text-cyan-300">
                  <span className="w-3 h-0.5 bg-cyan-400" />
                  Avg Response Time (ms)
                </span>
              </div>
            </div>
            <svg
              ref={trendSvgRef}
              viewBox="0 0 620 225"
              className="w-full h-52 overflow-visible"
            />
          </div>

          <div className="xl:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-mono font-bold text-slate-200">
                Top Templates by Frequency of Use
              </div>
              <span className="text-[10px] font-mono text-cyan-400">
                Highlighted = Selected
              </span>
            </div>
            <svg
              ref={distributionSvgRef}
              viewBox="0 0 460 225"
              className="w-full h-52 overflow-visible"
            />
          </div>
        </div>

        {/* Per-Template Sparkline Cards & Breakdown Table */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-mono font-bold text-slate-200">
              Saved Prompt Templates — Usage &amp; Latency Sparklines ({sortedSummaries.length})
            </span>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setListMode('cards')}
                  className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                    listMode === 'cards'
                      ? 'bg-cyan-600 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Sparkline Cards
                </button>
                <button
                  type="button"
                  onClick={() => setListMode('table')}
                  className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                    listMode === 'table'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Detailed Table
                </button>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Click template to focus
              </span>
            </div>
          </div>

          {listMode === 'cards' ? (
            <div className="p-3.5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {sortedSummaries.map((item) => {
                const isSelected = item.templateId === selectedMetric?.templateId;
                const tplObj = templates.find((t) => t.id === item.templateId);
                const usageSeries = item.trend.map((pt) => ({
                  label: pt.windowLabel,
                  value: pt.usageCount,
                }));
                const latencySeries = item.trend.map((pt) => ({
                  label: pt.windowLabel,
                  value: pt.avgResponseTimeMs,
                }));
                return (
                  <div
                    key={item.templateId}
                    onClick={() => setSelectedMetricTemplateId(item.templateId)}
                    className={`rounded-xl border p-3 transition-all cursor-pointer space-y-2.5 ${
                      isSelected
                        ? 'bg-cyan-950/25 border-cyan-500/70 ring-1 ring-cyan-500/30'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-100 truncate">
                          {item.templateName}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          {item.category} &middot; Pass {item.successRatePct}%
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleRecordSampleExecution(item)}
                          className="px-1.5 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-indigo-300 text-[10px] font-mono cursor-pointer"
                        >
                          + Run
                        </button>
                        {tplObj && onSelectTemplateForEditing && (
                          <button
                            type="button"
                            onClick={() => onSelectTemplateForEditing(tplObj)}
                            className="px-1.5 py-0.5 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-[10px] font-mono cursor-pointer"
                          >
                            Load
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/80">
                      <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-2 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>Freq of Use</span>
                          <span className="text-indigo-300 font-bold tabular-nums">
                            {item.usageCount}
                          </span>
                        </div>
                        <TemplateSparkline
                          points={usageSeries}
                          stroke="#818cf8"
                          fill="#6366f1"
                          unitLabel="runs"
                          width={118}
                          height={30}
                          ariaLabel={`Usage frequency sparkline for ${item.templateName}`}
                        />
                        <div className="text-[9px] font-mono text-slate-500 tabular-nums">
                          {item.usageSharePct}% share &middot; Recharts
                        </div>
                      </div>

                      <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-2 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>Avg Latency</span>
                          <span className="text-cyan-300 font-bold tabular-nums">
                            {item.avgResponseTimeMs} ms
                          </span>
                        </div>
                        <TemplateSparkline
                          points={latencySeries}
                          stroke="#22d3ee"
                          fill="#06b6d4"
                          unitLabel="ms"
                          width={118}
                          height={30}
                          ariaLabel={`Average response time sparkline for ${item.templateName}`}
                        />
                        <div className="text-[9px] font-mono tabular-nums text-slate-500">
                          P95 {item.p95ResponseTimeMs} ms &middot; Recharts
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900/90 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5">Template</th>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleSort('usageCount')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Frequency &amp; Sparkline</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleSort('avgResponseTimeMs')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Avg Latency &amp; Sparkline</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleSort('successRatePct')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Pass Rate</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5">Last Used</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sortedSummaries.map((item) => {
                    const isSelected = item.templateId === selectedMetric?.templateId;
                    const tplObj = templates.find((t) => t.id === item.templateId);
                    return (
                      <tr
                        key={item.templateId}
                        onClick={() => setSelectedMetricTemplateId(item.templateId)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-cyan-950/30 text-slate-100'
                            : 'hover:bg-slate-900/70 text-slate-300'
                        }`}
                      >
                        <td className="px-4 py-2.5 font-semibold text-slate-100">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                isSelected ? 'bg-cyan-400' : 'bg-slate-600'
                              }`}
                            />
                            <span className="truncate max-w-[200px]">{item.templateName}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-slate-400">{item.category}</td>
                        <td className="px-3 py-2.5 tabular-nums">
                          <div className="flex items-center gap-2.5">
                            <TemplateSparkline
                              points={item.trend.map((pt) => ({
                                label: pt.windowLabel,
                                value: pt.usageCount,
                              }))}
                              stroke="#818cf8"
                              fill="#6366f1"
                              unitLabel="runs"
                              width={86}
                              height={24}
                              ariaLabel={`Usage frequency sparkline for ${item.templateName}`}
                            />
                            <div>
                              <span className="font-bold text-indigo-300">{item.usageCount}</span>{' '}
                              <span className="text-[10px] text-slate-500">
                                ({item.usageSharePct}%)
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          <div className="flex items-center gap-2.5">
                            <TemplateSparkline
                              points={item.trend.map((pt) => ({
                                label: pt.windowLabel,
                                value: pt.avgResponseTimeMs,
                              }))}
                              stroke="#22d3ee"
                              fill="#06b6d4"
                              unitLabel="ms"
                              width={86}
                              height={24}
                              ariaLabel={`Average response time sparkline for ${item.templateName}`}
                            />
                            <span className="text-cyan-300 font-bold">
                              {item.avgResponseTimeMs} ms
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          <span className="text-emerald-400 font-bold">
                            {item.successRatePct}%
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[11px] text-slate-400 tabular-nums">
                          {new Date(item.lastUsedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td
                          className="px-4 py-2.5 text-right space-x-1.5 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleRecordSampleExecution(item)}
                            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-indigo-300 text-[10px] cursor-pointer"
                          >
                            + Run
                          </button>
                          {tplObj && onSelectTemplateForEditing && (
                            <button
                              type="button"
                              onClick={() => onSelectTemplateForEditing(tplObj)}
                              className="px-2 py-1 rounded bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-[10px] cursor-pointer"
                            >
                              Load
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const TemplateMetrics = TemplateMetricsPanel;
