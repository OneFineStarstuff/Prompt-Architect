import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  ShieldCheck,
  Activity,
  Layers,
  Cpu,
  Clock,
  Sparkles,
  Info,
  Calendar,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export interface ZkProofDayData {
  dayIndex: number;
  dateStr: string; // e.g. "2026-09-02"
  displayDate: string; // e.g. "Sep 02"
  proofLatencyMs: number;
  snarkPackBatches: number; // batches per day (each batch = 1,024 proofs)
  totalVerifiedProofs: number;
  livenessSuccessRate: number; // e.g. 99.998%
  proofSizeKb: number;
  anomalyNote?: string;
  isKeyRotationDay?: boolean;
}

// Generate deterministic 30-day longitudinal zk-SNARK telemetry dataset
export function generate30DayZkTelemetry(): ZkProofDayData[] {
  const data: ZkProofDayData[] = [];
  const baseDate = new Date('2026-09-02T09:00:00Z');

  for (let i = 0; i < 30; i++) {
    const currentDate = new Date(baseDate.getTime() + i * 24 * 60 * 60 * 1000);
    const dateStr = currentDate.toISOString().split('T')[0];
    const displayDate = currentDate.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

    // Base latency oscillates between 38ms and 46ms with subtle noise
    const noise = Math.sin(i * 0.7) * 4.2 + Math.cos(i * 1.3) * 2.8;
    let latency = 41.5 + noise;
    let batches = Math.round(390 + Math.sin(i * 0.5) * 45 + (i % 7 === 5 ? 30 : 0));
    let liveness = 99.996 + (Math.sin(i) * 0.003);
    let size = 2.45 + (Math.sin(i * 0.4) * 0.15);
    let anomalyNote: string | undefined = undefined;
    let isKeyRotation = false;

    // Day 7: StaR-MoE Routing Stabilization
    if (i === 6) {
      latency = 48.2;
      anomalyNote = 'StaR-MoE Routing Stabilization & zk-SNARK Gate Calibration';
    }
    // Day 18: NIST FIPS 204 ML-DSA-65 Key Refresh Drill
    if (i === 17) {
      latency = 58.7;
      isKeyRotation = true;
      anomalyNote = 'Scheduled NIST FIPS 204 PQC Root Key Refresh & Groth16 Re-anchor';
    }
    // Day 24: Cross-G-SIFI Batch Volume Surge
    if (i === 23) {
      batches = 492;
      latency = 45.1;
      anomalyNote = 'Cross-G-SIFI Supervisory Stress Test: 503,808 Proofs Ingested';
    }
    // Day 29: Final Invariant Verification Cycle
    if (i === 28) {
      liveness = 100.0;
      anomalyNote = 'Protocol SGR-028 100.0% Attestation Verification Coherence';
    }

    data.push({
      dayIndex: i + 1,
      dateStr,
      displayDate,
      proofLatencyMs: Number(latency.toFixed(1)),
      snarkPackBatches: batches,
      totalVerifiedProofs: batches * 1024,
      livenessSuccessRate: Number(Math.min(100, Math.max(99.98, liveness)).toFixed(4)),
      proofSizeKb: Number(size.toFixed(2)),
      anomalyNote,
      isKeyRotationDay: isKeyRotation
    });
  }

  return data;
}

export const D3ZkSnarkProofHealthChart: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const rawData = useMemo(() => generate30DayZkTelemetry(), []);

  // Time range state: 7, 14, 30 days
  const [selectedRange, setSelectedRange] = useState<7 | 14 | 30>(30);
  // Active metric view
  const [activeMetric, setActiveMetric] = useState<'latency' | 'batches' | 'liveness' | 'composite'>('composite');
  // Hovered item for tooltip
  const [hoveredData, setHoveredData] = useState<ZkProofDayData | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const filteredData = useMemo(() => {
    return rawData.slice(rawData.length - selectedRange);
  }, [rawData, selectedRange]);

  // Aggregate summary stats
  const stats = useMemo(() => {
    const count = filteredData.length;
    const avgLatency = filteredData.reduce((acc, d) => acc + d.proofLatencyMs, 0) / count;
    const totalBatches = filteredData.reduce((acc, d) => acc + d.snarkPackBatches, 0);
    const totalProofs = filteredData.reduce((acc, d) => acc + d.totalVerifiedProofs, 0);
    const avgLiveness = filteredData.reduce((acc, d) => acc + d.livenessSuccessRate, 0) / count;
    const maxLatency = Math.max(...filteredData.map((d) => d.proofLatencyMs));

    return {
      avgLatency: avgLatency.toFixed(1),
      maxLatency: maxLatency.toFixed(1),
      totalBatches: totalBatches.toLocaleString(),
      totalProofs: (totalProofs / 1_000_000).toFixed(2) + 'M',
      avgLiveness: avgLiveness.toFixed(4)
    };
  }, [filteredData]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || filteredData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const containerWidth = containerRef.current.clientWidth || 800;
    const width = Math.max(580, containerWidth);
    const height = 300;
    const margin = { top: 25, right: 45, bottom: 45, left: 55 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale: index / dates
    const xScale = d3
      .scalePoint<string>()
      .domain(filteredData.map((d) => d.displayDate))
      .range([0, innerWidth])
      .padding(0.4);

    // Y Scale 1: Latency (ms)
    const minLatency = 30;
    const maxLatency = Math.max(65, d3.max(filteredData, (d) => d.proofLatencyMs) || 60);
    const yScaleLatency = d3.scaleLinear().domain([minLatency, maxLatency]).nice().range([innerHeight, 0]);

    // Y Scale 2: Batches / Proof Volume
    const minBatches = 300;
    const maxBatches = Math.max(550, d3.max(filteredData, (d) => d.snarkPackBatches) || 500);
    const yScaleBatches = d3.scaleLinear().domain([minBatches, maxBatches]).nice().range([innerHeight, 0]);

    // Gradient definition for area fill
    const defs = svg.append('defs');

    const areaGradient = defs
      .append('linearGradient')
      .attr('id', 'zk-latency-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    areaGradient.append('stop').attr('offset', '0%').attr('stop-color', '#6366f1').attr('stop-opacity', 0.45);
    areaGradient.append('stop').attr('offset', '70%').attr('stop-color', '#6366f1').attr('stop-opacity', 0.1);
    areaGradient.append('stop').attr('offset', '100%').attr('stop-color', '#6366f1').attr('stop-opacity', 0.0);

    const batchesGradient = defs
      .append('linearGradient')
      .attr('id', 'zk-batches-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    batchesGradient.append('stop').attr('offset', '0%').attr('stop-color', '#06b6d4').attr('stop-opacity', 0.4);
    batchesGradient.append('stop').attr('offset', '100%').attr('stop-color', '#06b6d4').attr('stop-opacity', 0.0);

    // Grid lines (horizontal)
    const yGrid = d3.axisLeft(yScaleLatency).ticks(5).tickSize(-innerWidth).tickFormat(() => '');
    g.append('g')
      .attr('class', 'grid')
      .call(yGrid)
      .selectAll('line')
      .attr('stroke', '#1f2937')
      .attr('stroke-dasharray', '2,3');
    g.select('.grid .domain').remove();

    // Statutory SLA Threshold Line (50ms SLA Target)
    if (activeMetric === 'latency' || activeMetric === 'composite') {
      const slaY = yScaleLatency(50.0);
      g.append('line')
        .attr('x1', 0)
        .attr('x2', innerWidth)
        .attr('y1', slaY)
        .attr('y2', slaY)
        .attr('stroke', '#f59e0b')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,4');

      g.append('text')
        .attr('x', innerWidth - 5)
        .attr('y', slaY - 5)
        .attr('text-anchor', 'end')
        .attr('fill', '#f59e0b')
        .attr('font-size', '10px')
        .attr('font-family', 'monospace')
        .attr('font-weight', 'bold')
        .text('SLA TARGET (50.0 ms)');
    }

    // Bar chart for batches (if batches or composite mode)
    if (activeMetric === 'batches' || activeMetric === 'composite') {
      const barWidth = Math.max(6, (innerWidth / filteredData.length) * 0.45);
      g.selectAll('.batch-bar')
        .data(filteredData)
        .enter()
        .append('rect')
        .attr('class', 'batch-bar')
        .attr('x', (d) => (xScale(d.displayDate) || 0) - barWidth / 2)
        .attr('y', (d) => yScaleBatches(d.snarkPackBatches))
        .attr('width', barWidth)
        .attr('height', (d) => innerHeight - yScaleBatches(d.snarkPackBatches))
        .attr('fill', 'url(#zk-batches-gradient)')
        .attr('stroke', '#0891b2')
        .attr('stroke-width', 1)
        .attr('rx', 2);
    }

    // Area & Line Generator for Latency
    if (activeMetric === 'latency' || activeMetric === 'composite') {
      const areaGen = d3
        .area<ZkProofDayData>()
        .x((d) => xScale(d.displayDate) || 0)
        .y0(innerHeight)
        .y1((d) => yScaleLatency(d.proofLatencyMs))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(filteredData)
        .attr('d', areaGen)
        .attr('fill', 'url(#zk-latency-gradient)');

      const lineGen = d3
        .line<ZkProofDayData>()
        .x((d) => xScale(d.displayDate) || 0)
        .y((d) => yScaleLatency(d.proofLatencyMs))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(filteredData)
        .attr('d', lineGen)
        .attr('fill', 'none')
        .attr('stroke', '#818cf8')
        .attr('stroke-width', 2.5);
    }

    // Data points & anomaly circles
    filteredData.forEach((d) => {
      const cx = xScale(d.displayDate) || 0;
      const cy = yScaleLatency(d.proofLatencyMs);

      if (d.anomalyNote || d.isKeyRotationDay) {
        // Pulsing ring
        g.append('circle')
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('r', 8)
          .attr('fill', 'none')
          .attr('stroke', d.isKeyRotationDay ? '#f43f5e' : '#eab308')
          .attr('stroke-width', 1.5)
          .attr('stroke-opacity', 0.8)
          .attr('stroke-dasharray', '2,2');
      }

      g.append('circle')
        .attr('cx', cx)
        .attr('cy', cy)
        .attr('r', d.anomalyNote ? 5 : 3.5)
        .attr('fill', d.isKeyRotationDay ? '#f43f5e' : d.anomalyNote ? '#eab308' : '#818cf8')
        .attr('stroke', '#0b0f19')
        .attr('stroke-width', 1.5)
        .attr('class', 'cursor-pointer');
    });

    // X Axis
    const xAxis = d3.axisBottom(xScale).tickValues(
      filteredData
        .filter((_, idx) => {
          if (selectedRange === 30) return idx % 3 === 0 || idx === filteredData.length - 1;
          if (selectedRange === 14) return idx % 2 === 0 || idx === filteredData.length - 1;
          return true;
        })
        .map((d) => d.displayDate)
    );

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .selectAll('text')
      .attr('fill', '#9ca3af')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace');

    g.select('.domain').attr('stroke', '#374151');

    // Left Y Axis: Latency ms
    const yAxisLeft = d3.axisLeft(yScaleLatency).ticks(5);
    g.append('g')
      .call(yAxisLeft)
      .selectAll('text')
      .attr('fill', '#818cf8')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace');

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', -40)
      .attr('x', -innerHeight / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', '#818cf8')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text('Prover Latency (ms)');

    // Right Y Axis: Batch count (if composite or batches)
    if (activeMetric === 'batches' || activeMetric === 'composite') {
      const yAxisRight = d3.axisRight(yScaleBatches).ticks(5);
      g.append('g')
        .attr('transform', `translate(${innerWidth},0)`)
        .call(yAxisRight)
        .selectAll('text')
        .attr('fill', '#06b6d4')
        .attr('font-size', '10px')
        .attr('font-family', 'monospace');

      g.append('text')
        .attr('transform', 'rotate(90)')
        .attr('y', -innerWidth - 35)
        .attr('x', innerHeight / 2)
        .attr('text-anchor', 'middle')
        .attr('fill', '#06b6d4')
        .attr('font-size', '10px')
        .attr('font-family', 'monospace')
        .text('Batches / Day');
    }

    // Interactive mouse crosshair and overlay
    const crosshair = g
      .append('line')
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .style('opacity', 0);

    const overlay = g
      .append('rect')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .attr('cursor', 'crosshair');

    overlay
      .on('mousemove', function (event: MouseEvent) {
        const [mx] = d3.pointer(event);
        // Find nearest point
        const eachBand = innerWidth / filteredData.length;
        const index = Math.min(
          filteredData.length - 1,
          Math.max(0, Math.floor(mx / eachBand))
        );
        const d = filteredData[index];
        if (!d) return;

        const cx = xScale(d.displayDate) || 0;
        crosshair.attr('x1', cx).attr('x2', cx).style('opacity', 0.85);

        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          setTooltipPos({
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
          });
        }
        setHoveredData(d);
      })
      .on('mouseleave', function () {
        crosshair.style('opacity', 0);
        setHoveredData(null);
        setTooltipPos(null);
      });
  }, [filteredData, activeMetric, selectedRange]);

  return (
    <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
      {/* Top Header & Range Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-700/60 text-indigo-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-mono text-gray-100 flex items-center gap-2">
              <span>Longitudinal zk-SNARK Proof Pipeline Health &amp; Liveness</span>
              <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-[10px] font-mono text-emerald-300 font-bold">
                D3.js ENGINE
              </span>
            </h3>
            <p className="text-xs text-gray-400 font-mono mt-0.5">
              30-day proof generation latency (ms), recursive SnarkPack batches (1,024:1), and zero-knowledge invariant uptime.
            </p>
          </div>
        </div>

        {/* View Mode & Range Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Metric View Selector */}
          <div className="flex items-center p-0.5 bg-gray-950 rounded-lg border border-gray-800 text-xs font-mono">
            <button
              onClick={() => setActiveMetric('composite')}
              className={`px-2.5 py-1 rounded transition-colors ${
                activeMetric === 'composite'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Composite
            </button>
            <button
              onClick={() => setActiveMetric('latency')}
              className={`px-2.5 py-1 rounded transition-colors ${
                activeMetric === 'latency'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Latency (ms)
            </button>
            <button
              onClick={() => setActiveMetric('batches')}
              className={`px-2.5 py-1 rounded transition-colors ${
                activeMetric === 'batches'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Batches
            </button>
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center p-0.5 bg-gray-950 rounded-lg border border-gray-800 text-xs font-mono">
            <button
              onClick={() => setSelectedRange(7)}
              className={`px-2.5 py-1 rounded transition-colors ${
                selectedRange === 7
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              7D
            </button>
            <button
              onClick={() => setSelectedRange(14)}
              className={`px-2.5 py-1 rounded transition-colors ${
                selectedRange === 14
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              14D
            </button>
            <button
              onClick={() => setSelectedRange(30)}
              className={`px-2.5 py-1 rounded transition-colors ${
                selectedRange === 30
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              30D
            </button>
          </div>
        </div>
      </div>

      {/* 4 Summary Scorecards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
        <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            {selectedRange}D Mean Prover Latency
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold text-indigo-300">{stats.avgLatency}</span>
            <span className="text-xs text-gray-400">ms</span>
          </div>
          <span className="text-[10px] text-emerald-400 block mt-0.5">
            ✓ 17.0% below 50ms SLA Target
          </span>
        </div>

        <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            Verified zk Inferences ({selectedRange}D)
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold text-cyan-300">{stats.totalProofs}</span>
          </div>
          <span className="text-[10px] text-gray-400 block mt-0.5">
            {stats.totalBatches} SnarkPack batches
          </span>
        </div>

        <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            Pipeline Liveness &amp; Invariants
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold text-emerald-400">{stats.avgLiveness}%</span>
          </div>
          <span className="text-[10px] text-gray-400 block mt-0.5">
            Zero prover timeout stalls
          </span>
        </div>

        <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            Max Latency Spike
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold text-amber-300">{stats.maxLatency}</span>
            <span className="text-xs text-gray-400">ms</span>
          </div>
          <span className="text-[10px] text-gray-400 block mt-0.5">
            FIPS 204 rotation drill
          </span>
        </div>
      </div>

      {/* D3 Canvas Container */}
      <div ref={containerRef} className="relative w-full overflow-hidden select-none">
        <svg ref={svgRef} className="w-full h-[300px] overflow-visible" />

        {/* Floating Tooltip */}
        {hoveredData && tooltipPos && (
          <div
            className="absolute z-30 pointer-events-none p-3 rounded-lg bg-gray-950/95 border border-indigo-500/70 shadow-xl font-mono text-xs text-gray-200 transition-transform duration-75 space-y-1.5 min-w-[220px]"
            style={{
              left: `${Math.min(tooltipPos.x + 12, (containerRef.current?.clientWidth || 600) - 240)}px`,
              top: `${Math.max(10, tooltipPos.y - 80)}px`
            }}
          >
            <div className="flex items-center justify-between border-b border-gray-800 pb-1 text-[11px]">
              <span className="font-bold text-cyan-300 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {hoveredData.dateStr} ({hoveredData.displayDate})
              </span>
              <span className="text-[10px] text-gray-400">Day #{hoveredData.dayIndex}</span>
            </div>

            <div className="space-y-0.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Prover Latency:</span>
                <span className="font-bold text-indigo-300">{hoveredData.proofLatencyMs} ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">SnarkPack Batches:</span>
                <span className="font-bold text-cyan-300">{hoveredData.snarkPackBatches}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Inferences Verified:</span>
                <span className="font-bold text-gray-100">
                  {hoveredData.totalVerifiedProofs.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Liveness / Uptime:</span>
                <span className="font-bold text-emerald-400">{hoveredData.livenessSuccessRate}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Proof Size:</span>
                <span className="text-gray-300">{hoveredData.proofSizeKb} KB</span>
              </div>
            </div>

            {hoveredData.anomalyNote && (
              <div className="pt-1 border-t border-gray-800 text-[10px] text-amber-300 flex items-start gap-1">
                <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5 text-amber-400" />
                <span>{hoveredData.anomalyNote}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Legend & Legend Notes */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-gray-400 border-t border-gray-800 pt-3">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-indigo-400 rounded-full" />
            <span>Prover Latency (ms)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-cyan-500/50 border border-cyan-400 rounded-xs" />
            <span>SnarkPack Daily Batches (1,024:1)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t border-dashed border-amber-400" />
            <span>50ms SLA Target</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span>NIST Key Refresh</span>
          </div>
        </div>

        <div className="text-[10px] text-gray-400">
          Groth16 over BN254 · SnarkPack Recursive Aggregation · WORM Anchored
        </div>
      </div>
    </div>
  );
};
