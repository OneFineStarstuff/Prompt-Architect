import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import { TrendingDown, Activity, Calendar, Eye, Layers } from 'lucide-react';

interface DailyRiskPoint {
  dayIndex: number; // 0..29
  dateStr: string; // YYYY-MM-DD
  dateLabel: string; // Sep 02 .. Oct 01
  values: Record<string, number>;
  eventAnnotation?: string;
}

const TRACKED_SERIES = [
  { id: 's_sys', symbol: 'S_sys', name: 'Aggregate Systemic Risk', color: '#6366F1' },
  { id: 'g_sri', symbol: 'G-SRI', name: 'Global Financial Systemic Risk', color: '#10B981' },
  { id: 'c_sri', symbol: 'C-SRI', name: 'Cyber-Systemic Contagion Risk', color: '#06B6D4' },
  { id: 'a_sri', symbol: 'A-SRI', name: 'Autonomous Agent Fleet Risk', color: '#F59E0B' },
  { id: 'cgr_i', symbol: 'CGR-I', name: 'Compute Governance Concentration', color: '#EC4899' },
  { id: 'delta_drift', symbol: 'Δ_drift', name: 'Semantic Embedding Drift (%)', color: '#A855F7' }
] as const;

export const D3SystemicRisk30DayLineChart: React.FC = () => {
  const { liveRiskIndices } = useGovernance();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [chartMode, setChartMode] = useState<'single' | 'multi_normalized'>('single');
  const [selectedSeriesId, setSelectedSeriesId] = useState<string>('s_sys');
  const [showMovingAvg, setShowMovingAvg] = useState<boolean>(true);
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);

  const selectedLiveIndex = useMemo(
    () =>
      liveRiskIndices.find((i) => i.id === selectedSeriesId) ||
      liveRiskIndices[0],
    [liveRiskIndices, selectedSeriesId]
  );

  // Build deterministic 30-day trajectory (2026-09-02 to 2026-10-01) anchored to live Day-30 values
  const thirtyDayData: DailyRiskPoint[] = useMemo(() => {
    const baseDate = new Date('2026-09-02T09:00:00Z');
    const points: DailyRiskPoint[] = [];

    for (let d = 0; d < 30; d++) {
      const curr = new Date(baseDate.getTime() + d * 24 * 3600 * 1000);
      const iso = curr.toISOString().slice(0, 10);
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dateLabel = `${monthNames[curr.getUTCMonth()]} ${String(curr.getUTCDate()).padStart(2, '0')}`;

      const values: Record<string, number> = {};

      TRACKED_SERIES.forEach((series, sIdx) => {
        const liveItem = liveRiskIndices.find((i) => i.id === series.id);
        const currentVal = liveItem ? liveItem.currentValue : 0.04;

        if (d === 29) {
          values[series.id] = currentVal;
        } else {
          // Deterministic wave + realistic stress bump around Day 12 (Sep 14) and Day 20 (Sep 22 GIEN-ZTAI-02)
          const baseline = liveItem ? liveItem.history24h[0] || currentVal : currentVal;
          const wave1 = Math.sin((d + sIdx * 2) * 0.42) * (baseline * 0.11);
          const wave2 = Math.cos((d * 0.27) + sIdx) * (baseline * 0.06);
          const sep14Stress = d >= 11 && d <= 14 ? baseline * 0.24 * Math.exp(-Math.abs(d - 12)) : 0;
          const sep22Advisory =
            d >= 19 && d <= 23
              ? baseline * (series.id === 'c_sri' || series.id === 's_sys' ? 0.34 : 0.18) * Math.exp(-Math.abs(d - 20) * 0.7)
              : 0;

          const val = Math.max(0.0001, baseline + wave1 + wave2 + sep14Stress + sep22Advisory);
          values[series.id] = Number(val.toFixed(4));
        }
      });

      let eventAnnotation: string | undefined;
      if (d === 12) {
        eventAnnotation = 'Tokyo–London Cross-G-SIFI Liquidity Stress Drill (Panel 13)';
      } else if (d === 20) {
        eventAnnotation = 'GIEN-ZTAI-02 Side-Channel Detected; OPA-Rego Containment Engaged';
      } else if (d === 27) {
        eventAnnotation = 'Microcode v3.14.2-snp Reached 89% RTEE Enclave Saturation';
      } else if (d === 29) {
        eventAnnotation = 'Current 24h Supervisory Evaluation Window (SGR-028)';
      }

      points.push({
        dayIndex: d,
        dateStr: iso,
        dateLabel,
        values,
        eventAnnotation
      });
    }

    return points;
  }, [liveRiskIndices]);

  // Compute 7-day simple moving average for the selected series
  const sevenDayMovingAvg = useMemo(() => {
    return thirtyDayData.map((pt, idx) => {
      const start = Math.max(0, idx - 6);
      const slice = thirtyDayData.slice(start, idx + 1);
      const sum = slice.reduce((acc, item) => acc + (item.values[selectedSeriesId] || 0), 0);
      return {
        dayIndex: pt.dayIndex,
        value: Number((sum / slice.length).toFixed(4))
      };
    });
  }, [thirtyDayData, selectedSeriesId]);

  // Render D3.js Line Chart
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = 880;
    const height = 290;
    const margin = { top: 24, right: 32, bottom: 38, left: 58 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const defs = svg.append('defs');

    const activeSeriesMeta =
      TRACKED_SERIES.find((s) => s.id === selectedSeriesId) || TRACKED_SERIES[0];

    // Area gradient for single series mode
    const grad = defs
      .append('linearGradient')
      .attr('id', 'd3-30d-area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    grad
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', activeSeriesMeta.color)
      .attr('stop-opacity', 0.36);

    grad
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', activeSeriesMeta.color)
      .attr('stop-opacity', 0.0);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3
      .scaleLinear()
      .domain([0, 29])
      .range([0, innerWidth]);

    // Determine Y domain
    let yMax = 100;
    if (chartMode === 'single') {
      const seriesValues = thirtyDayData.map((d) => d.values[selectedSeriesId] || 0);
      const dataMax = d3.max(seriesValues) || 0.1;
      const thresholdVal = selectedLiveIndex?.threshold || dataMax * 1.4;
      yMax = Math.max(dataMax * 1.18, thresholdVal * 1.12);
    } else {
      // Normalized % of statutory threshold ceiling
      let maxPct = 105;
      thirtyDayData.forEach((pt) => {
        TRACKED_SERIES.forEach((s) => {
          const liveIdx = liveRiskIndices.find((i) => i.id === s.id);
          const thresh = liveIdx?.threshold || 1;
          const pct = ((pt.values[s.id] || 0) / thresh) * 100;
          if (pct > maxPct) maxPct = pct * 1.1;
        });
      });
      yMax = maxPct;
    }

    const yScale = d3
      .scaleLinear()
      .domain([0, yMax])
      .nice()
      .range([innerHeight, 0]);

    // Horizontal Grid Lines
    const yTicks = yScale.ticks(5);
    g.selectAll('.grid-line-y')
      .data(yTicks)
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', '#1F2937')
      .attr('stroke-dasharray', '3,3')
      .attr('stroke-width', 1);

    // X Axis
    const xTickIndices = [0, 4, 9, 12, 16, 20, 24, 29];
    const xAxis = d3
      .axisBottom(xScale)
      .tickValues(xTickIndices)
      .tickFormat((d) => thirtyDayData[Number(d)]?.dateLabel || '');

    const xAxisGroup = g
      .append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    xAxisGroup.select('.domain').attr('stroke', '#374151');
    xAxisGroup.selectAll('line').attr('stroke', '#374151');
    xAxisGroup
      .selectAll('text')
      .attr('fill', '#9CA3AF')
      .attr('font-family', 'monospace')
      .attr('font-size', '10px');

    // Y Axis
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(5)
      .tickFormat((d) =>
        chartMode === 'multi_normalized'
          ? `${Number(d).toFixed(0)}%`
          : Number(d) < 0.01 && Number(d) > 0
          ? Number(d).toFixed(4)
          : Number(d).toFixed(3)
      );

    const yAxisGroup = g.append('g').call(yAxis);
    yAxisGroup.select('.domain').attr('stroke', '#374151');
    yAxisGroup.selectAll('line').attr('stroke', '#374151');
    yAxisGroup
      .selectAll('text')
      .attr('fill', '#9CA3AF')
      .attr('font-family', 'monospace')
      .attr('font-size', '10px');

    if (chartMode === 'single') {
      // Statutory Threshold Line
      const thresholdVal = selectedLiveIndex?.threshold || 0.15;
      if (thresholdVal <= yMax) {
        g.append('line')
          .attr('x1', 0)
          .attr('x2', innerWidth)
          .attr('y1', yScale(thresholdVal))
          .attr('y2', yScale(thresholdVal))
          .attr('stroke', '#EF4444')
          .attr('stroke-width', 1.5)
          .attr('stroke-dasharray', '6,4');

        g.append('text')
          .attr('x', innerWidth - 6)
          .attr('y', Math.max(11, yScale(thresholdVal) - 5))
          .attr('text-anchor', 'end')
          .attr('fill', '#F87171')
          .attr('font-family', 'monospace')
          .attr('font-size', '9.5px')
          .attr('font-weight', 'bold')
          .text(`STATUTORY CEILING (${selectedLiveIndex?.thresholdLabel || thresholdVal})`);
      }

      // Area under the 30-day curve
      const areaGen = d3
        .area<DailyRiskPoint>()
        .x((d) => xScale(d.dayIndex))
        .y0(innerHeight)
        .y1((d) => yScale(d.values[selectedSeriesId] || 0))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(thirtyDayData)
        .attr('fill', 'url(#d3-30d-area-gradient)')
        .attr('d', areaGen);

      // Main 30-Day Line
      const lineGen = d3
        .line<DailyRiskPoint>()
        .x((d) => xScale(d.dayIndex))
        .y((d) => yScale(d.values[selectedSeriesId] || 0))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(thirtyDayData)
        .attr('fill', 'none')
        .attr('stroke', activeSeriesMeta.color)
        .attr('stroke-width', 2.5)
        .attr('d', lineGen);

      // Optional 7-Day Rolling Moving Average Line
      if (showMovingAvg) {
        const maLineGen = d3
          .line<{ dayIndex: number; value: number }>()
          .x((d) => xScale(d.dayIndex))
          .y((d) => yScale(d.value))
          .curve(d3.curveMonotoneX);

        g.append('path')
          .datum(sevenDayMovingAvg)
          .attr('fill', 'none')
          .attr('stroke', '#38BDF8')
          .attr('stroke-width', 1.5)
          .attr('stroke-dasharray', '4,3')
          .attr('d', maLineGen);
      }

      // Data Point Circles
      g.selectAll('.day-dot')
        .data(thirtyDayData)
        .enter()
        .append('circle')
        .attr('cx', (d) => xScale(d.dayIndex))
        .attr('cy', (d) => yScale(d.values[selectedSeriesId] || 0))
        .attr('r', (d) =>
          d.dayIndex === hoveredDayIndex
            ? 5.5
            : d.eventAnnotation
            ? 4
            : 2.5
        )
        .attr('fill', (d) =>
          d.eventAnnotation ? '#FBBF24' : activeSeriesMeta.color
        )
        .attr('stroke', '#030712')
        .attr('stroke-width', 1.5);
    } else {
      // Multi-series normalized mode (% of statutory threshold)
      g.append('line')
        .attr('x1', 0)
        .attr('x2', innerWidth)
        .attr('y1', yScale(100))
        .attr('y2', yScale(100))
        .attr('stroke', '#EF4444')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '6,4');

      g.append('text')
        .attr('x', innerWidth - 6)
        .attr('y', Math.max(11, yScale(100) - 5))
        .attr('text-anchor', 'end')
        .attr('fill', '#F87171')
        .attr('font-family', 'monospace')
        .attr('font-size', '9.5px')
        .attr('font-weight', 'bold')
        .text('100% STATUTORY THRESHOLD CEILING');

      TRACKED_SERIES.forEach((series) => {
        const liveIdx = liveRiskIndices.find((i) => i.id === series.id);
        const thresh = liveIdx?.threshold || 1;

        const normLine = d3
          .line<DailyRiskPoint>()
          .x((d) => xScale(d.dayIndex))
          .y((d) => yScale(((d.values[series.id] || 0) / thresh) * 100))
          .curve(d3.curveMonotoneX);

        g.append('path')
          .datum(thirtyDayData)
          .attr('fill', 'none')
          .attr('stroke', series.color)
          .attr('stroke-width', series.id === selectedSeriesId ? 2.6 : 1.6)
          .attr('stroke-opacity', series.id === selectedSeriesId ? 1 : 0.72)
          .attr('d', normLine);
      });
    }

    // Hover Crosshair Line
    if (hoveredDayIndex !== null && thirtyDayData[hoveredDayIndex]) {
      g.append('line')
        .attr('x1', xScale(hoveredDayIndex))
        .attr('x2', xScale(hoveredDayIndex))
        .attr('y1', 0)
        .attr('y2', innerHeight)
        .attr('stroke', '#818CF8')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '2,2');
    }

    // Invisible interactive overlay for smooth mouse tracking across all 30 days
    g.append('rect')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('mousemove', (event) => {
        const [mx] = d3.pointer(event);
        const approxDay = Math.round(xScale.invert(mx));
        const clamped = Math.max(0, Math.min(29, approxDay));
        setHoveredDayIndex(clamped);
      })
      .on('mouseleave', () => {
        setHoveredDayIndex(null);
      });
  }, [
    thirtyDayData,
    sevenDayMovingAvg,
    selectedSeriesId,
    selectedLiveIndex,
    chartMode,
    showMovingAvg,
    hoveredDayIndex,
    liveRiskIndices
  ]);

  const inspectedPoint =
    hoveredDayIndex !== null
      ? thirtyDayData[hoveredDayIndex]
      : thirtyDayData[29];

  const inspectedMaValue =
    hoveredDayIndex !== null
      ? sevenDayMovingAvg[hoveredDayIndex]?.value
      : sevenDayMovingAvg[29]?.value;

  const day1Value = thirtyDayData[0]?.values[selectedSeriesId] || 0;
  const day30Value = thirtyDayData[29]?.values[selectedSeriesId] || 0;
  const thirtyDayDeltaPct =
    day1Value > 0 ? (((day30Value - day1Value) / day1Value) * 100).toFixed(1) : '0.0';

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4 shadow-lg">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-700/70 text-indigo-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-100 font-mono uppercase tracking-wider">
                D3.js 30-Day Systemic Risk Index Trend Trajectory (2026-09-02 → 2026-10-01)
              </h3>
              <StatusBadge status={selectedLiveIndex?.status || 'NOMINAL'} size="sm" />
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              30-day historical time-series with 7-day rolling mean, statutory circuit-breaker ceiling, and supervisory event annotations.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {/* Mode Toggle */}
          <div className="flex items-center bg-gray-950 p-1 rounded-lg border border-gray-800">
            <button
              type="button"
              onClick={() => setChartMode('single')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
                chartMode === 'single'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Single Index</span>
            </button>
            <button
              type="button"
              onClick={() => setChartMode('multi_normalized')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
                chartMode === 'multi_normalized'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Multi-Index (% Ceiling)</span>
            </button>
          </div>

          {chartMode === 'single' && (
            <button
              type="button"
              onClick={() => setShowMovingAvg((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                showMovingAvg
                  ? 'bg-cyan-950/60 border-cyan-600 text-cyan-300 font-bold'
                  : 'bg-gray-950 border-gray-800 text-gray-400'
              }`}
            >
              7-Day Moving Avg
            </button>
          )}
        </div>
      </div>

      {/* Series Selector Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {TRACKED_SERIES.map((series) => {
            const isSelected = series.id === selectedSeriesId;
            const liveItem = liveRiskIndices.find((i) => i.id === series.id);
            return (
              <button
                key={series.id}
                type="button"
                onClick={() => setSelectedSeriesId(series.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gray-950 border-indigo-500 text-white font-bold shadow-xs'
                    : 'bg-gray-950/60 border-gray-800 text-gray-400 hover:text-gray-200 hover:border-gray-700'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: series.color }}
                />
                <span>{series.symbol}</span>
                {liveItem && (
                  <span className="text-[10px] text-gray-400">
                    ({liveItem.currentValue})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-gray-400">
          <span className="flex items-center gap-1 text-emerald-400">
            <TrendingDown className="w-3.5 h-3.5" />
            30d Net Change: {Number(thirtyDayDeltaPct) > 0 ? `+${thirtyDayDeltaPct}%` : `${thirtyDayDeltaPct}%`}
          </span>
        </div>
      </div>

      {/* D3 SVG Viewport */}
      <div className="w-full overflow-x-auto bg-gray-950 rounded-xl border border-gray-800 p-3">
        <svg
          ref={svgRef}
          viewBox="0 0 880 290"
          className="w-full h-auto min-w-[640px] select-none"
        />
      </div>

      {/* Live Day Inspector Strip */}
      {inspectedPoint && (
        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1.5 text-indigo-300 font-bold">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>
                {inspectedPoint.dateStr} (Day {inspectedPoint.dayIndex + 1}/30)
              </span>
            </span>

            <span className="text-gray-300">
              {selectedLiveIndex?.symbol}:{' '}
              <strong className="text-white">
                {inspectedPoint.values[selectedSeriesId]}
              </strong>
              {selectedLiveIndex?.unit ? ` ${selectedLiveIndex.unit}` : ''}
            </span>

            {inspectedMaValue !== undefined && (
              <span className="text-cyan-300">
                7d MA: <strong>{inspectedMaValue}</strong>
              </span>
            )}

            {selectedLiveIndex && (
              <span className="text-gray-400">
                Ceiling Utilization:{' '}
                <strong className="text-emerald-400">
                  {(
                    ((inspectedPoint.values[selectedSeriesId] || 0) /
                      selectedLiveIndex.threshold) *
                    100
                  ).toFixed(1)}
                  %
                </strong>{' '}
                of {selectedLiveIndex.thresholdLabel}
              </span>
            )}
          </div>

          {inspectedPoint.eventAnnotation ? (
            <span className="px-2.5 py-0.5 rounded bg-amber-950/70 border border-amber-700/70 text-amber-300 text-[11px]">
              ★ {inspectedPoint.eventAnnotation}
            </span>
          ) : (
            <span className="text-[11px] text-gray-500">
              Hover across chart to inspect daily 30-day telemetry &amp; stress milestones
            </span>
          )}
        </div>
      )}
    </section>
  );
};
