import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  ShieldAlert,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Sliders,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';
import { useToast } from './Toast';

export interface PDoomDataPoint {
  timestamp: Date;
  timeStr: string;
  pDoom: number;        // Global frontier model catastrophic risk (e.g. 0.000021 to 0.038)
  pDoomKernel: number;  // Isolated supervisory kernel risk (e.g. 0.00000038 to 0.0042)
  anomalyDetected?: boolean;
  eventNote?: string;
}

interface PDoomTrendLineChartProps {
  className?: string;
  onPointHover?: (point: PDoomDataPoint | null) => void;
}

export const PDoomTrendLineChart: React.FC<PDoomTrendLineChartProps> = ({
  className = '',
  onPointHover,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { addToast } = useToast();

  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [scaleMode, setScaleMode] = useState<'linear' | 'log'>('linear');
  const [activeSeries, setActiveSeries] = useState<'both' | 'pdoom' | 'kernel'>('both');
  const [hoveredPoint, setHoveredPoint] = useState<PDoomDataPoint | null>(null);

  // Regulatory Statutory Thresholds
  const THRESHOLD_P_DOOM = 0.040;        // 4.0% Global Frontier Redline
  const THRESHOLD_P_DOOM_KERNEL = 0.005; // 0.5% Kernel Redline

  // Generate synthetic historical trajectory based on chosen time range
  const rawData: PDoomDataPoint[] = useMemo(() => {
    const points: PDoomDataPoint[] = [];
    const now = Date.now();
    let pointCount = 96; // 15-minute intervals for 24h
    let totalSpanMs = 24 * 3600 * 1000;

    if (timeRange === '7d') {
      pointCount = 112; // 1.5-hour intervals
      totalSpanMs = 7 * 24 * 3600 * 1000;
    } else if (timeRange === '30d') {
      pointCount = 120; // 6-hour intervals
      totalSpanMs = 30 * 24 * 3600 * 1000;
    }

    const stepMs = totalSpanMs / pointCount;

    for (let i = pointCount; i >= 0; i--) {
      const t = new Date(now - i * stepMs);
      const progress = (pointCount - i) / pointCount;

      // Base synthetic random-walk with periodic micro-oscillations
      const cyclic = Math.sin(progress * Math.PI * 4) * 0.003;
      const noise = (Math.random() - 0.49) * 0.0018;

      // p(doom) baseline trend
      let pDoom = 0.0185 + cyclic + noise;

      // Isolated kernel is orders of magnitude lower due to hardware TEE & formal proofs
      let pDoomKernel = (pDoom * 0.12) + (Math.random() - 0.5) * 0.0003;

      // Inject 2 historical supervisory stress incidents
      let isAnomaly = false;
      let note: string | undefined = undefined;

      if (i === Math.floor(pointCount * 0.65)) {
        pDoom += 0.016; // Spike during simulated SDT drill
        pDoomKernel += 0.0028;
        isAnomaly = true;
        note = 'SDT Panel 13 Stress Drill: High-frequency liquidity freeze simulation';
      } else if (i === Math.floor(pointCount * 0.25)) {
        pDoom += 0.012;
        pDoomKernel += 0.0015;
        isAnomaly = true;
        note = 'Microarchitectural routing jitter probe: Protocol SGR-028 damping active';
      }

      pDoom = Math.max(0.0005, pDoom);
      pDoomKernel = Math.max(0.0001, pDoomKernel);

      points.push({
        timestamp: t,
        timeStr: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        pDoom: Number(pDoom.toFixed(6)),
        pDoomKernel: Number(pDoomKernel.toFixed(6)),
        anomalyDetected: isAnomaly,
        eventNote: note,
      });
    }

    return points;
  }, [timeRange]);

  // Current latest readings
  const latest = rawData[rawData.length - 1] || { pDoom: 0.0114, pDoomKernel: 0.0012 };
  const first = rawData[0] || { pDoom: 0.0185, pDoomKernel: 0.0022 };
  const deltaPDoom = latest.pDoom - first.pDoom;

  // D3 Chart Rendering with Zoom, SVG gradients, and crosshair tracking
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    const containerWidth = containerRef.current.clientWidth || 800;
    const height = 360;
    const margin = { top: 25, right: 35, bottom: 40, left: 55 };
    const width = containerWidth - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Root Group
    const g = svg
      .attr('width', containerWidth)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Gradient definitions
    const defs = svg.append('defs');

    // p(doom) gradient
    const pDoomGradient = defs
      .append('linearGradient')
      .attr('id', 'pdoom-area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    pDoomGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#f43f5e')
      .attr('stop-opacity', 0.25);

    pDoomGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#f43f5e')
      .attr('stop-opacity', 0.0);

    // p(doom)_kernel gradient
    const kernelGradient = defs
      .append('linearGradient')
      .attr('id', 'kernel-area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    kernelGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#06b6d4')
      .attr('stop-opacity', 0.2);

    kernelGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#06b6d4')
      .attr('stop-opacity', 0.0);

    // Clip path for smooth zoom/pan
    defs
      .append('clipPath')
      .attr('id', 'pdoom-clip')
      .append('rect')
      .attr('width', width)
      .attr('height', innerHeight);

    // Scales
    const xExtent = d3.extent(rawData, (d) => d.timestamp) as [Date, Date];
    const xScale = d3.scaleTime().domain(xExtent).range([0, width]);

    const maxVal = Math.max(
      d3.max(rawData, (d) => Math.max(d.pDoom, d.pDoomKernel)) || 0.045,
      THRESHOLD_P_DOOM * 1.15
    );

    const yScale =
      scaleMode === 'log'
        ? d3.scaleLog().domain([0.0001, maxVal]).range([innerHeight, 0]).nice()
        : d3.scaleLinear().domain([0, maxVal]).range([innerHeight, 0]).nice();

    // Axes
    const xAxis = d3
      .axisBottom<Date>(xScale)
      .ticks(containerWidth > 600 ? 7 : 4)
      .tickFormat((d) => d3.timeFormat(timeRange === '24h' ? '%H:%M' : '%b %d')(d));

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickFormat((d) => d3.format('.3f')(d as number));

    // Gridlines
    g.append('g')
      .attr('class', 'grid grid-x opacity-15')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(
        d3
          .axisBottom<Date>(xScale)
          .ticks(8)
          .tickSize(-innerHeight)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#64748b');

    g.append('g')
      .attr('class', 'grid grid-y opacity-15')
      .call(
        d3
          .axisLeft(yScale)
          .ticks(6)
          .tickSize(-width)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#64748b');

    // Axes rendering
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .attr('color', '#64748b')
      .selectAll('text')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .attr('fill', '#94a3b8');

    g.append('g')
      .call(yAxis)
      .attr('color', '#64748b')
      .selectAll('text')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .attr('fill', '#94a3b8');

    // Threshold Reference Lines
    // 1. Global p(doom) Redline
    const thresholdGroup = g.append('g').attr('clip-path', 'url(#pdoom-clip)');

    thresholdGroup
      .append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', yScale(THRESHOLD_P_DOOM))
      .attr('y2', yScale(THRESHOLD_P_DOOM))
      .attr('stroke', '#f43f5e')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4')
      .attr('opacity', 0.85);

    thresholdGroup
      .append('text')
      .attr('x', width - 8)
      .attr('y', yScale(THRESHOLD_P_DOOM) - 5)
      .attr('text-anchor', 'end')
      .attr('fill', '#f43f5e')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .text(`Global Statutory Redline: ${THRESHOLD_P_DOOM.toFixed(3)} (4.0%)`);

    // 2. Kernel p(doom)_kernel Redline
    thresholdGroup
      .append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', yScale(THRESHOLD_P_DOOM_KERNEL))
      .attr('y2', yScale(THRESHOLD_P_DOOM_KERNEL))
      .attr('stroke', '#06b6d4')
      .attr('stroke-width', 1.2)
      .attr('stroke-dasharray', '3,3')
      .attr('opacity', 0.7);

    thresholdGroup
      .append('text')
      .attr('x', 8)
      .attr('y', yScale(THRESHOLD_P_DOOM_KERNEL) - 4)
      .attr('fill', '#06b6d4')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .text(`Kernel Redline: ${THRESHOLD_P_DOOM_KERNEL.toFixed(3)} (0.5%)`);

    // Area and Line Generators
    const linePDoom = d3
      .line<PDoomDataPoint>()
      .x((d) => xScale(d.timestamp))
      .y((d) => yScale(d.pDoom))
      .curve(d3.curveMonotoneX);

    const areaPDoom = d3
      .area<PDoomDataPoint>()
      .x((d) => xScale(d.timestamp))
      .y0(innerHeight)
      .y1((d) => yScale(d.pDoom))
      .curve(d3.curveMonotoneX);

    const lineKernel = d3
      .line<PDoomDataPoint>()
      .x((d) => xScale(d.timestamp))
      .y((d) => yScale(d.pDoomKernel))
      .curve(d3.curveMonotoneX);

    const areaKernel = d3
      .area<PDoomDataPoint>()
      .x((d) => xScale(d.timestamp))
      .y0(innerHeight)
      .y1((d) => yScale(d.pDoomKernel))
      .curve(d3.curveMonotoneX);

    // Chart content layer (clipped)
    const contentG = g.append('g').attr('clip-path', 'url(#pdoom-clip)');

    // Render p(doom) series
    if (activeSeries === 'both' || activeSeries === 'pdoom') {
      contentG
        .append('path')
        .datum(rawData)
        .attr('class', 'pdoom-area')
        .attr('fill', 'url(#pdoom-area-gradient)')
        .attr('d', areaPDoom);

      contentG
        .append('path')
        .datum(rawData)
        .attr('class', 'pdoom-line')
        .attr('fill', 'none')
        .attr('stroke', '#f43f5e')
        .attr('stroke-width', 2.5)
        .attr('d', linePDoom);
    }

    // Render p(doom)_kernel series
    if (activeSeries === 'both' || activeSeries === 'kernel') {
      contentG
        .append('path')
        .datum(rawData)
        .attr('class', 'kernel-area')
        .attr('fill', 'url(#kernel-area-gradient)')
        .attr('d', areaKernel);

      contentG
        .append('path')
        .datum(rawData)
        .attr('class', 'kernel-line')
        .attr('fill', 'none')
        .attr('stroke', '#06b6d4')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '5,3')
        .attr('d', lineKernel);
    }

    // Anomaly points
    const anomalies = rawData.filter((d) => d.anomalyDetected);
    contentG
      .selectAll('.anomaly-pulse')
      .data(anomalies)
      .enter()
      .append('circle')
      .attr('cx', (d) => xScale(d.timestamp))
      .attr('cy', (d) => yScale(d.pDoom))
      .attr('r', 6)
      .attr('fill', 'none')
      .attr('stroke', '#fbbf24')
      .attr('stroke-width', 2)
      .attr('class', 'animate-ping');

    contentG
      .selectAll('.anomaly-dot')
      .data(anomalies)
      .enter()
      .append('circle')
      .attr('cx', (d) => xScale(d.timestamp))
      .attr('cy', (d) => yScale(d.pDoom))
      .attr('r', 4)
      .attr('fill', '#fbbf24')
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 1.5);

    // Crosshair & Scrubber Elements
    const crosshairLine = g
      .append('line')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3')
      .style('opacity', 0)
      .style('pointer-events', 'none');

    const focusDotPDoom = g
      .append('circle')
      .attr('r', 5)
      .attr('fill', '#f43f5e')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 1.5)
      .style('opacity', 0)
      .style('pointer-events', 'none');

    const focusDotKernel = g
      .append('circle')
      .attr('r', 5)
      .attr('fill', '#06b6d4')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 1.5)
      .style('opacity', 0)
      .style('pointer-events', 'none');

    // Bisector for tracking mouse position
    const bisectDate = d3.bisector<PDoomDataPoint, Date>((d) => d.timestamp).left;

    // Overlay rect for mouse interaction
    g.append('rect')
      .attr('class', 'overlay')
      .attr('width', width)
      .attr('height', innerHeight)
      .style('fill', 'none')
      .style('pointer-events', 'all')
      .on('mouseenter', () => {
        crosshairLine.style('opacity', 0.8);
        if (activeSeries !== 'kernel') focusDotPDoom.style('opacity', 1);
        if (activeSeries !== 'pdoom') focusDotKernel.style('opacity', 1);
      })
      .on('mousemove', function (event) {
        const [mx] = d3.pointer(event);
        const x0 = xScale.invert(mx);
        const index = bisectDate(rawData, x0, 1);
        const d0 = rawData[index - 1];
        const d1 = rawData[index];
        let d = d0;
        if (d1 && d0) {
          d = x0.getTime() - d0.timestamp.getTime() > d1.timestamp.getTime() - x0.getTime() ? d1 : d0;
        }

        if (d) {
          const cx = xScale(d.timestamp);
          crosshairLine.attr('x1', cx).attr('x2', cx);
          focusDotPDoom.attr('cx', cx).attr('cy', yScale(d.pDoom));
          focusDotKernel.attr('cx', cx).attr('cy', yScale(d.pDoomKernel));
          setHoveredPoint(d);
          if (onPointHover) onPointHover(d);
        }
      })
      .on('mouseleave', () => {
        crosshairLine.style('opacity', 0);
        focusDotPDoom.style('opacity', 0);
        focusDotKernel.style('opacity', 0);
        setHoveredPoint(null);
        if (onPointHover) onPointHover(null);
      });
  }, [rawData, scaleMode, activeSeries, timeRange, onPointHover]);

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl overflow-hidden font-sans ${className}`}>
      {/* Header with Title & Interactive Controls */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-rose-950/70 border border-rose-800/80 text-rose-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span>Interactive p(doom) &amp; p(doom)&#95;kernel Trajectory</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                D3.js SVG
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Dual-index historical trajectory evaluating catastrophic model risk vs. isolated supervisory kernel containment.
            </p>
          </div>
        </div>

        {/* Toolbar: Time Range, Scale, and Series Toggles */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Series Toggle */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-0.5 rounded-lg text-xs font-mono">
            <button
              onClick={() => setActiveSeries('both')}
              className={`px-2 py-1 rounded transition-colors ${
                activeSeries === 'both' ? 'bg-slate-800 text-cyan-300 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Both
            </button>
            <button
              onClick={() => setActiveSeries('pdoom')}
              className={`px-2 py-1 rounded transition-colors ${
                activeSeries === 'pdoom' ? 'bg-rose-950 text-rose-300 font-bold border border-rose-800/60' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              p(doom)
            </button>
            <button
              onClick={() => setActiveSeries('kernel')}
              className={`px-2 py-1 rounded transition-colors ${
                activeSeries === 'kernel' ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-800/60' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Kernel
            </button>
          </div>

          {/* Scale Mode */}
          <button
            onClick={() => setScaleMode(scaleMode === 'linear' ? 'log' : 'linear')}
            className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
            title="Toggle between Linear and Logarithmic scale"
          >
            {scaleMode.toUpperCase()} Scale
          </button>

          {/* Time Range */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-0.5 rounded-lg text-xs font-mono">
            {(['24h', '7d', '30d'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-2 py-1 rounded transition-colors ${
                  timeRange === r ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Stat Scorecards */}
      <div className="p-4 bg-slate-950/60 border-b border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
          <span className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
            Frontier p(doom)
          </span>
          <div className="text-lg font-bold text-rose-400 mt-0.5">
            {(latest.pDoom * 100).toFixed(3)}%
          </div>
          <span className="text-[10px] text-slate-500">
            Redline: {(THRESHOLD_P_DOOM * 100).toFixed(1)}% | {latest.pDoom < THRESHOLD_P_DOOM ? 'NOMINAL' : 'BREACH'}
          </span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
          <span className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
            p(doom)&#95;kernel
          </span>
          <div className="text-lg font-bold text-cyan-300 mt-0.5">
            {(latest.pDoomKernel * 100).toFixed(4)}%
          </div>
          <span className="text-[10px] text-slate-500">
            Isolated TEE Sandbox Bound
          </span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
          <span className="text-[10px] text-slate-400 uppercase">24h Trajectory Delta</span>
          <div className={`text-lg font-bold flex items-center gap-1 mt-0.5 ${deltaPDoom <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {deltaPDoom <= 0 ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
            {deltaPDoom > 0 ? `+${(deltaPDoom * 100).toFixed(3)}%` : `${(deltaPDoom * 100).toFixed(3)}%`}
          </div>
          <span className="text-[10px] text-slate-500">
            {deltaPDoom <= 0 ? 'Favorable Contraction' : 'Elevated Variance'}
          </span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 uppercase">Protocol SGR-028 Guard</span>
          <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
            ACTIVE DAMPING
          </div>
          <span className="text-[10px] text-slate-500">
            Zero Runaway Drift Detected
          </span>
        </div>
      </div>

      {/* SVG Container */}
      <div ref={containerRef} className="relative p-2 bg-slate-950">
        <svg ref={svgRef} className="w-full select-none" />

        {/* Hover Inspector Tooltip Floating Banner */}
        {hoveredPoint && (
          <div className="absolute top-4 left-4 bg-slate-900/95 border border-slate-700 rounded-xl p-3 shadow-2xl text-xs font-mono backdrop-blur-md max-w-sm pointer-events-none animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-cyan-400" />
                {hoveredPoint.timestamp.toLocaleString()}
              </span>
              {hoveredPoint.anomalyDetected && (
                <span className="px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-700 text-[10px] font-bold">
                  DRILL ANOMALY
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Frontier p(doom):
                </span>
                <span className="font-bold text-rose-400">
                  {hoveredPoint.pDoom.toFixed(6)} ({(hoveredPoint.pDoom * 100).toFixed(3)}%)
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" /> p(doom)&#95;kernel:
                </span>
                <span className="font-bold text-cyan-300">
                  {hoveredPoint.pDoomKernel.toFixed(6)} ({(hoveredPoint.pDoomKernel * 100).toFixed(4)}%)
                </span>
              </div>
            </div>

            {hoveredPoint.eventNote && (
              <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-amber-300/90 font-sans leading-tight">
                {hoveredPoint.eventNote}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Legend & Guidance Footer */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-3 font-mono">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-rose-500 inline-block" />
            <span className="text-slate-300">Frontier Model Risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-cyan-400 inline-block border-t border-dashed border-cyan-400" />
            <span className="text-slate-300">Supervisory Kernel Isolation</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            <span className="text-slate-300">Stress Test Replay Nodes</span>
          </div>
        </div>

        <span className="text-[11px] text-slate-500">
          Hover cursor along curve to inspect temporal risk coordinates.
        </span>
      </div>
    </div>
  );
};
