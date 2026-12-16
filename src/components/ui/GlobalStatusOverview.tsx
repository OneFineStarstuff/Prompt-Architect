import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { Activity, ShieldAlert, TrendingDown, TrendingUp, RefreshCw, Zap } from 'lucide-react';

interface TelemetryPoint {
  timeStr: string;
  timestamp: number;
  sSys: number; // Systemic Coupling Index (0 - 1)
  gSri: number; // Global Systemic Risk Index (0 - 1)
}

export const GlobalStatusOverview: React.FC = () => {
  const chartRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [timescale, setTimescale] = useState<'1h' | '6h' | '24h' | '7d'>('24h');
  const [liveStreamActive, setLiveStreamActive] = useState(true);
  const [dataPoints, setDataPoints] = useState<TelemetryPoint[]>([]);

  // Generate baseline historical curve
  const initialData = useMemo(() => {
    const points: TelemetryPoint[] = [];
    const count = timescale === '1h' ? 20 : timescale === '6h' ? 30 : timescale === '24h' ? 48 : 56;
    const now = Date.now();
    const intervalMs =
      timescale === '1h' ? 180000 : timescale === '6h' ? 720000 : timescale === '24h' ? 1800000 : 10800000;

    for (let i = count - 1; i >= 0; i--) {
      const ts = now - i * intervalMs;
      const d = new Date(ts);
      const timeStr = `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
      const sinOffset = Math.sin(i * 0.35) * 0.08;
      const cosOffset = Math.cos(i * 0.25) * 0.05;

      points.push({
        timeStr,
        timestamp: ts,
        sSys: Math.min(0.89, Math.max(0.68, 0.74 + sinOffset)),
        gSri: Math.min(0.79, Math.max(0.55, 0.62 + cosOffset)),
      });
    }
    return points;
  }, [timescale]);

  useEffect(() => {
    setDataPoints(initialData);
  }, [initialData]);

  // Real-time live pulse simulation
  useEffect(() => {
    if (!liveStreamActive) return;

    const interval = setInterval(() => {
      setDataPoints((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        const nextTs = Date.now();
        const d = new Date(nextTs);
        const timeStr = `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
        const deltaSys = (Math.random() - 0.5) * 0.015;
        const deltaSri = (Math.random() - 0.5) * 0.012;

        const nextPoint: TelemetryPoint = {
          timeStr,
          timestamp: nextTs,
          sSys: Math.min(0.88, Math.max(0.69, Number((last.sSys + deltaSys).toFixed(4)))),
          gSri: Math.min(0.76, Math.max(0.56, Number((last.gSri + deltaSri).toFixed(4)))),
        };

        return [...prev.slice(1), nextPoint];
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [liveStreamActive]);

  // Render D3 chart
  useEffect(() => {
    if (!chartRef.current || !containerRef.current || dataPoints.length === 0) return;

    const containerWidth = containerRef.current.clientWidth || 740;
    const margin = { top: 35, right: 80, bottom: 40, left: 55 };
    const width = containerWidth - margin.left - margin.right;
    const height = 280;

    const svg = d3.select(chartRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale
    const x = d3
      .scaleLinear()
      .domain([0, dataPoints.length - 1])
      .range([0, width]);

    // Y Scale (0.50 to 1.00)
    const y = d3.scaleLinear().domain([0.5, 1.0]).range([height, 0]);

    // Threshold colored zones
    // Critical (> 0.85)
    g.append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', width)
      .attr('height', y(0.85))
      .attr('fill', '#e11d48')
      .attr('fill-opacity', 0.08);

    // Elevated (0.80 - 0.85)
    g.append('rect')
      .attr('x', 0)
      .attr('y', y(0.85))
      .attr('width', width)
      .attr('height', y(0.80) - y(0.85))
      .attr('fill', '#f59e0b')
      .attr('fill-opacity', 0.08);

    // Guarded (0.65 - 0.80)
    g.append('rect')
      .attr('x', 0)
      .attr('y', y(0.80))
      .attr('width', width)
      .attr('height', y(0.65) - y(0.80))
      .attr('fill', '#06b6d4')
      .attr('fill-opacity', 0.05);

    // Threshold lines
    g.append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', y(0.80))
      .attr('y2', y(0.80))
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4');

    g.append('text')
      .attr('x', width + 6)
      .attr('y', y(0.80) + 4)
      .attr('fill', '#f59e0b')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .text('ELEVATED (0.80)');

    g.append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', y(0.85))
      .attr('y2', y(0.85))
      .attr('stroke', '#e11d48')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4');

    g.append('text')
      .attr('x', width + 6)
      .attr('y', y(0.85) + 4)
      .attr('fill', '#e11d48')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .text('CRITICAL (0.85)');

    // Grid lines
    g.append('g')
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

    // S_sys line & area (Cyan)
    const lineSys = d3
      .line<TelemetryPoint>()
      .x((_, i) => x(i))
      .y((d) => y(d.sSys))
      .curve(d3.curveMonotoneX);

    // G-SRI line (Emerald)
    const lineSri = d3
      .line<TelemetryPoint>()
      .x((_, i) => x(i))
      .y((d) => y(d.gSri))
      .curve(d3.curveMonotoneX);

    // Draw lines
    g.append('path')
      .datum(dataPoints)
      .attr('fill', 'none')
      .attr('stroke', '#06b6d4')
      .attr('stroke-width', 2.5)
      .attr('d', lineSys);

    g.append('path')
      .datum(dataPoints)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2.5)
      .attr('d', lineSri);

    // Draw active pulsing end-markers
    const lastIdx = dataPoints.length - 1;
    const lastPt = dataPoints[lastIdx];

    // S_sys pulse marker
    g.append('circle')
      .attr('cx', x(lastIdx))
      .attr('cy', y(lastPt.sSys))
      .attr('r', 5)
      .attr('fill', '#06b6d4')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2);

    // G-SRI pulse marker
    g.append('circle')
      .attr('cx', x(lastIdx))
      .attr('cy', y(lastPt.gSri))
      .attr('r', 5)
      .attr('fill', '#10b981')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2);

    // X Axis
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(6)
          .tickFormat((d) => {
            const idx = Math.round(Number(d));
            return dataPoints[idx]?.timeStr || '';
          })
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
          .tickFormat((d) => Number(d).toFixed(2))
      )
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace');
  }, [dataPoints]);

  const latest = dataPoints[dataPoints.length - 1] || { sSys: 0.742, gSri: 0.621 };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              Global Status Overview (Real-Time S_sys & G-SRI Charts)
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              D3.js TIME-SERIES
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Continuous systemic coupling and multiversal contagion indices tracked across real-time mesh telemetry.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            {(['1h', '6h', '24h', '7d'] as const).map((ts) => (
              <button
                key={ts}
                onClick={() => setTimescale(ts)}
                className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-colors ${
                  timescale === ts ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {ts}
              </button>
            ))}
          </div>

          <button
            onClick={() => setLiveStreamActive(!liveStreamActive)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-colors ${
              liveStreamActive
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${liveStreamActive ? 'animate-pulse' : ''}`} />
            <span>{liveStreamActive ? 'LIVE STREAM' : 'PAUSED'}</span>
          </button>
        </div>
      </div>

      {/* KPI Ticker Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-cyan-400 font-bold flex items-center justify-between">
            <span>S_sys (Coupling)</span>
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-1">{latest.sSys.toFixed(3)}</div>
          <div className="text-[11px] text-slate-400">Normal zone (&lt; 0.800)</div>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-emerald-400 font-bold flex items-center justify-between">
            <span>G-SRI (Systemic Risk)</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-1">{latest.gSri.toFixed(3)}</div>
          <div className="text-[11px] text-slate-400">Normal zone (&lt; 0.650)</div>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-amber-400 font-bold">Coupling Velocity</div>
          <div className="text-2xl font-bold font-mono text-amber-300 mt-1">+0.002/h</div>
          <div className="text-[11px] text-slate-400">Decoupling invariant holds</div>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-purple-400 font-bold">Mesh Resonance</div>
          <div className="text-2xl font-bold font-mono text-purple-300 mt-1">99.4%</div>
          <div className="text-[11px] text-slate-400">Zero rogue cascades</div>
        </div>
      </div>

      {/* SVG Canvas */}
      <div ref={containerRef} className="overflow-x-auto bg-slate-950/70 border border-slate-800/80 rounded-xl p-4">
        <svg ref={chartRef} className="w-full" />
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-cyan-400 rounded-full"></span>
            <span>S_sys (Systemic Coupling)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-emerald-400 rounded-full"></span>
            <span>G-SRI (Global Risk Index)</span>
          </div>
        </div>
        <div>Evaluation Epoch: 2026-10-01 (CFE-1.0 Protocol)</div>
      </div>
    </div>
  );
};
