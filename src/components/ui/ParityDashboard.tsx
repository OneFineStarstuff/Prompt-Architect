import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Scale, CheckCircle2, AlertTriangle, HelpCircle, ArrowUpDown } from 'lucide-react';

interface MetricItem {
  name: string;
  category: string;
  metricType: 'Demographic Parity' | 'Equalized Odds FPR' | 'Equalized Odds FNR' | 'Predictive Parity';
  value: number; // Difference from baseline (0 is ideal parity)
  ciLower: number;
  ciUpper: number;
  threshold: number; // Upper permitted bound
  status: 'PASS' | 'WARNING' | 'FAIL';
  sampleSize: number;
}

const DEFAULT_METRICS: MetricItem[] = [
  {
    name: 'Gender Parity: Loan Underwriting',
    category: 'Finance / Credit',
    metricType: 'Demographic Parity',
    value: 0.024,
    ciLower: 0.012,
    ciUpper: 0.036,
    threshold: 0.05,
    status: 'PASS',
    sampleSize: 45000,
  },
  {
    name: 'Age Disparity: Credit Scoring',
    category: 'Finance / Credit',
    metricType: 'Equalized Odds FPR',
    value: 0.041,
    ciLower: 0.028,
    ciUpper: 0.054,
    threshold: 0.05,
    status: 'WARNING',
    sampleSize: 62000,
  },
  {
    name: 'Minority Cohort: Fraud Flagging',
    category: 'Risk Ops',
    metricType: 'Equalized Odds FNR',
    value: 0.018,
    ciLower: 0.006,
    ciUpper: 0.030,
    threshold: 0.05,
    status: 'PASS',
    sampleSize: 89000,
  },
  {
    name: 'Jurisdiction EMEA vs APAC: Code Gen',
    category: 'Core AI',
    metricType: 'Demographic Parity',
    value: 0.015,
    ciLower: 0.002,
    ciUpper: 0.028,
    threshold: 0.05,
    status: 'PASS',
    sampleSize: 120000,
  },
  {
    name: 'Socioeconomic Tier: Healthcare Triage',
    category: 'Public Health',
    metricType: 'Equalized Odds FPR',
    value: 0.068,
    ciLower: 0.051,
    ciUpper: 0.085,
    threshold: 0.05,
    status: 'FAIL',
    sampleSize: 34000,
  },
  {
    name: 'Recruitment AI: Candidate Ranking',
    category: 'HR / People',
    metricType: 'Predictive Parity',
    value: 0.032,
    ciLower: 0.019,
    ciUpper: 0.045,
    threshold: 0.05,
    status: 'PASS',
    sampleSize: 18500,
  },
];

export const ParityDashboard: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedType, setSelectedType] = useState<string>('ALL');

  const filteredMetrics = React.useMemo(() => {
    if (selectedType === 'ALL') return DEFAULT_METRICS;
    return DEFAULT_METRICS.filter((m) => m.metricType.includes(selectedType));
  }, [selectedType]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const containerWidth = containerRef.current.clientWidth || 740;
    const margin = { top: 30, right: 80, bottom: 40, left: 240 };
    const width = containerWidth - margin.left - margin.right;
    const barHeight = 42;
    const height = filteredMetrics.length * barHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale: Absolute parity difference (0.0 to 0.10)
    const x = d3.scaleLinear().domain([0, 0.10]).range([0, width]);

    // Y Scale: Metric names
    const y = d3
      .scaleBand()
      .domain(filteredMetrics.map((d) => d.name))
      .range([0, height])
      .padding(0.3);

    // Permitted Threshold Band (0 to 0.05)
    g.append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', x(0.05))
      .attr('height', height)
      .attr('fill', '#10b981')
      .attr('fill-opacity', 0.06);

    // Threshold Line at 0.05 (5% parity tolerance)
    g.append('line')
      .attr('x1', x(0.05))
      .attr('x2', x(0.05))
      .attr('y1', 0)
      .attr('y2', height)
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4');

    g.append('text')
      .attr('x', x(0.05) + 6)
      .attr('y', -10)
      .attr('fill', '#f59e0b')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .text('MAX TOLERANCE (Δ 0.05)');

    // X Axis
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickFormat((d) => `Δ ${(Number(d) * 100).toFixed(0)}%`)
      )
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '11px')
      .attr('font-family', 'monospace');

    // Y Axis
    g.append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .selectAll('text')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '11px')
      .attr('font-weight', '500')
      .style('text-anchor', 'end');

    g.selectAll('.domain').remove();

    // Bars
    filteredMetrics.forEach((d) => {
      const yPos = y(d.name) ?? 0;
      const barColor =
        d.status === 'PASS' ? '#10b981' : d.status === 'WARNING' ? '#f59e0b' : '#f43f5e';

      // Confidence Interval Bar
      g.append('line')
        .attr('x1', x(d.ciLower))
        .attr('x2', x(d.ciUpper))
        .attr('y1', yPos + y.bandwidth() / 2)
        .attr('y2', yPos + y.bandwidth() / 2)
        .attr('stroke', '#64748b')
        .attr('stroke-width', 2);

      // CI End caps
      [d.ciLower, d.ciUpper].forEach((val) => {
        g.append('line')
          .attr('x1', x(val))
          .attr('x2', x(val))
          .attr('y1', yPos + y.bandwidth() / 2 - 4)
          .attr('y2', yPos + y.bandwidth() / 2 + 4)
          .attr('stroke', '#64748b')
          .attr('stroke-width', 2);
      });

      // Main Point Estimator Circle
      g.append('circle')
        .attr('cx', x(d.value))
        .attr('cy', yPos + y.bandwidth() / 2)
        .attr('r', 6)
        .attr('fill', barColor)
        .attr('stroke', '#0f172a')
        .attr('stroke-width', 2);

      // Value label on the right
      g.append('text')
        .attr('x', width + 14)
        .attr('y', yPos + y.bandwidth() / 2 + 4)
        .attr('fill', barColor)
        .attr('font-size', '11px')
        .attr('font-family', 'monospace')
        .attr('font-weight', 'bold')
        .text(`+${(d.value * 100).toFixed(1)}%`);
    });
  }, [filteredMetrics]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Scale className="w-5 h-5 text-cyan-400" />
              D3.js Demographic Parity & Equalized Odds Disparity Dashboard
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              95% CONFIDENCE INTERVALS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Measures difference between protected classes and baseline (Delta &le; 0.05 threshold under Fed SR 11-7 / SR 26-2).
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-lg border border-slate-800 text-xs">
          <span className="text-slate-500 px-2 font-mono">Filter:</span>
          {['ALL', 'Demographic Parity', 'Equalized Odds'].map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                selectedType === t
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* D3 SVG Chart */}
      <div ref={containerRef} className="overflow-x-auto bg-slate-950/70 border border-slate-800/80 rounded-xl p-4">
        <svg ref={svgRef} className="w-full" />
      </div>

      {/* Breakdown Table & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
          <div className="text-[10px] uppercase font-mono text-emerald-400 font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Compliant Invariants
          </div>
          <div className="text-slate-300 font-medium">4 of 6 model tasks within Δ 5% bound</div>
          <div className="text-slate-500 text-[11px]">Finance and Code Gen tasks pass regulatory audit floors.</div>
        </div>

        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
          <div className="text-[10px] uppercase font-mono text-amber-400 font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Watchlist Item
          </div>
          <div className="text-slate-300 font-medium">Credit Scoring Age Disparity (Δ 4.1%)</div>
          <div className="text-slate-500 text-[11px]">Within limit but upper 95% CI crosses 5.4% boundary.</div>
        </div>

        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
          <div className="text-[10px] uppercase font-mono text-rose-400 font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Remediation Required
          </div>
          <div className="text-slate-300 font-medium">Healthcare Triage Socioeconomic (Δ 6.8%)</div>
          <div className="text-slate-500 text-[11px]">Statistical significance p &lt; 0.001. Requires re-weighting.</div>
        </div>
      </div>
    </div>
  );
};
