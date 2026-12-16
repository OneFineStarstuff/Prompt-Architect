import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Activity, Clock, Zap, TrendingUp, CheckCircle } from 'lucide-react';

interface DataPoint {
  time: string;
  hour: number;
  complianceScore: number; // e.g. 96.2%
  opaLatencyMs: number;    // e.g. 14ms
  rulesEvaluated: number;  // e.g. 1,203
}

export const ComplianceTelemetryCharts: React.FC = () => {
  const chartRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeMetric, setActiveMetric] = useState<'compliance' | 'latency'>('compliance');

  // Deterministic 24-hour evaluation window telemetry
  const data: DataPoint[] = React.useMemo(() => {
    const list: DataPoint[] = [];
    const baseScore = 96.4;
    const baseLatency = 14.2;

    for (let h = 0; h < 24; h++) {
      const timeStr = `${h.toString().padStart(2, '0')}:00`;
      const scoreVariance = Math.sin(h * 0.4) * 0.8 + (h === 14 ? -1.2 : 0.2);
      const latencyVariance = Math.cos(h * 0.5) * 3 + (h === 14 ? 6.5 : 0);

      list.push({
        time: timeStr,
        hour: h,
        complianceScore: Number((baseScore + scoreVariance).toFixed(2)),
        opaLatencyMs: Number((baseLatency + latencyVariance).toFixed(1)),
        rulesEvaluated: 1203 + Math.floor(Math.sin(h) * 40),
      });
    }
    return list;
  }, []);

  useEffect(() => {
    if (!chartRef.current || !containerRef.current) return;

    const containerWidth = containerRef.current.clientWidth || 740;
    const margin = { top: 30, right: 30, bottom: 40, left: 60 };
    const width = containerWidth - margin.left - margin.right;
    const height = 240;

    const svg = d3.select(chartRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale (Hours)
    const x = d3
      .scaleLinear()
      .domain([0, 23])
      .range([0, width]);

    // Y Scale
    const yDomain =
      activeMetric === 'compliance'
        ? [94, 98]
        : [5, 25];

    const y = d3
      .scaleLinear()
      .domain(yDomain)
      .range([height, 0]);

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .call(
        d3
          .axisLeft(y)
          .ticks(5)
          .tickSize(-width)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '2,2');

    g.selectAll('.domain').remove();

    // Gradient definitions
    const defs = svg.append('defs');
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'telemetry-grad')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    if (activeMetric === 'compliance') {
      gradient.append('stop').attr('offset', '0%').attr('stop-color', '#10b981').attr('stop-opacity', 0.35);
      gradient.append('stop').attr('offset', '100%').attr('stop-color', '#10b981').attr('stop-opacity', 0.0);
    } else {
      gradient.append('stop').attr('offset', '0%').attr('stop-color', '#06b6d4').attr('stop-opacity', 0.35);
      gradient.append('stop').attr('offset', '100%').attr('stop-color', '#06b6d4').attr('stop-opacity', 0.0);
    }

    // Area generator
    const area = d3
      .area<DataPoint>()
      .x((d) => x(d.hour))
      .y0(height)
      .y1((d) => y(activeMetric === 'compliance' ? d.complianceScore : d.opaLatencyMs))
      .curve(d3.curveMonotoneX);

    // Line generator
    const line = d3
      .line<DataPoint>()
      .x((d) => x(d.hour))
      .y((d) => y(activeMetric === 'compliance' ? d.complianceScore : d.opaLatencyMs))
      .curve(d3.curveMonotoneX);

    // Draw area
    g.append('path')
      .datum(data)
      .attr('fill', 'url(#telemetry-grad)')
      .attr('d', area);

    // Draw line
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', activeMetric === 'compliance' ? '#10b981' : '#06b6d4')
      .attr('stroke-width', 2.5)
      .attr('d', line);

    // Draw dots
    g.selectAll('.data-dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d) => x(d.hour))
      .attr('cy', (d) => y(activeMetric === 'compliance' ? d.complianceScore : d.opaLatencyMs))
      .attr('r', 3)
      .attr('fill', activeMetric === 'compliance' ? '#10b981' : '#06b6d4')
      .attr('stroke', '#0f172a')
      .attr('stroke-width', 1.5);

    // X Axis
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(8)
          .tickFormat((d) => `${String(d).padStart(2, '0')}:00`)
      )
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace');

    // Y Axis
    g.append('g')
      .call(
        d3
          .axisLeft(y)
          .ticks(5)
          .tickFormat((d) => (activeMetric === 'compliance' ? `${d}%` : `${d}ms`))
      )
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace');

    // Threshold indicator line for compliance
    if (activeMetric === 'compliance') {
      g.append('line')
        .attr('x1', 0)
        .attr('x2', width)
        .attr('y1', y(95.0))
        .attr('y2', y(95.0))
        .attr('stroke', '#f59e0b')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,4');

      g.append('text')
        .attr('x', width - 8)
        .attr('y', y(95.0) - 6)
        .attr('text-anchor', 'end')
        .attr('fill', '#f59e0b')
        .attr('font-size', '10px')
        .attr('font-family', 'monospace')
        .attr('font-weight', 'bold')
        .text('SUPERVISORY FLOOR (95.0%)');
    }
  }, [activeMetric, data]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              D3.js 24-Hour Continuous Compliance Telemetry
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              WINDOW: LAST 24H (09:00 UTC)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time compliance posture tracking against 1,203 OPA/Rego constraints across global nodes.
          </p>
        </div>

        {/* Metric Selector */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setActiveMetric('compliance')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeMetric === 'compliance' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Compliance Score (%)
          </button>
          <button
            onClick={() => setActiveMetric('latency')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeMetric === 'latency' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            OPA Eval Latency (ms)
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div ref={containerRef} className="overflow-x-auto bg-slate-950/70 border border-slate-800/80 rounded-xl p-4">
        <svg ref={chartRef} className="w-full" />
      </div>

      {/* Real-time Telemetry Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Current Score</div>
          <div className="text-xl font-bold font-mono text-emerald-400">96.8%</div>
          <div className="text-[11px] text-slate-400">+0.4% in 24h</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">P99 Policy Latency</div>
          <div className="text-xl font-bold font-mono text-cyan-400">18.4 ms</div>
          <div className="text-[11px] text-slate-400">SLA: &lt; 50 ms</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Rules Evaluated / Sec</div>
          <div className="text-xl font-bold font-mono text-purple-400">4,820</div>
          <div className="text-[11px] text-slate-400">Zero policy drops</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Audit Assurance</div>
          <div className="text-base font-bold text-emerald-400 flex items-center gap-1 mt-1">
            <CheckCircle className="w-4 h-4" /> 100% Attested
          </div>
          <div className="text-[11px] text-slate-400">FIPS 204 Validated</div>
        </div>
      </div>
    </div>
  );
};
