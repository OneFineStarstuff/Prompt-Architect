import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as d3 from 'd3';
import {
  ShieldCheck,
  Sliders,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';

export interface GovernanceControlToggle {
  id: string;
  name: string;
  group: 'OPA Policy' | 'RAG Guardrail' | 'Cryptographic & Runtime';
  description: string;
  gsriReductionFactor: number; // Fractional reduction on shock spike (0..1)
  sSysReductionFactor: number;
  complianceBoostPct: number;
  enabled: boolean;
}

const DEFAULT_CONTROLS: GovernanceControlToggle[] = [
  {
    id: 'opa-art14',
    name: 'OPA Dual-Key Human Oversight Gate (EU AI Act Art. 14)',
    group: 'OPA Policy',
    description: 'Blocks unattested autonomous tool executions lacking 2-of-3 supervisory quorum signatures.',
    gsriReductionFactor: 0.19,
    sSysReductionFactor: 0.21,
    complianceBoostPct: 6.4,
    enabled: true,
  },
  {
    id: 'rag-poison-guard',
    name: 'RAG Corpus Provenance & Retrieval Poisoning Guardrail',
    group: 'RAG Guardrail',
    description: 'Enforces SHA-384 chunk attestation and filters indirect prompt-injection vectors pre-context.',
    gsriReductionFactor: 0.22,
    sSysReductionFactor: 0.17,
    complianceBoostPct: 5.8,
    enabled: true,
  },
  {
    id: 'rag-strict-grounding',
    name: 'RAG Zero-Speculation Attribution Clamp',
    group: 'RAG Guardrail',
    description: 'Constrains generative synthesis strictly to verified institution-signed retrieval documents.',
    gsriReductionFactor: 0.14,
    sSysReductionFactor: 0.12,
    complianceBoostPct: 4.1,
    enabled: true,
  },
  {
    id: 'opa-rtee-clamp',
    name: 'OPA DORA Art. 9 RTEE Enclave Attestation Policy',
    group: 'OPA Policy',
    description: 'Routes frontier inference exclusively to SEV-SNP / TDX hardware enclaves under 30ms SLA.',
    gsriReductionFactor: 0.16,
    sSysReductionFactor: 0.24,
    complianceBoostPct: 7.2,
    enabled: true,
  },
  {
    id: 'star-moe-entropy',
    name: 'StaR-MoE Routing Entropy Lower Bound (>=1.45 nats)',
    group: 'Cryptographic & Runtime',
    description: 'Prevents token-dropping cascades and gating collapse under burst adversarial queries.',
    gsriReductionFactor: 0.13,
    sSysReductionFactor: 0.15,
    complianceBoostPct: 3.9,
    enabled: false,
  },
  {
    id: 'pqc-worm-seal',
    name: 'SEC 17a-4 PQC WORM Merkle-DAG Anchoring',
    group: 'Cryptographic & Runtime',
    description: 'Commits immutable SHA-384 + ML-DSA-87 ledger snapshots every 1,000ms for forensic traceability.',
    gsriReductionFactor: 0.11,
    sSysReductionFactor: 0.10,
    complianceBoostPct: 8.5,
    enabled: true,
  },
];

interface ProjectionPoint {
  day: number;
  unmitigatedGsri: number;
  mitigatedGsri: number;
  mitigatedSSys: number;
}

export const RiskMitigationSimulator: React.FC = () => {
  const { liveRiskIndices } = useGovernance();
  const [controls, setControls] = useState<GovernanceControlToggle[]>(DEFAULT_CONTROLS);
  const [stressSeverity, setStressSeverity] = useState<number>(1.8); // 1.0x nominal .. 3.0x extreme shock
  const [horizonDays, setHorizonDays] = useState<number>(30);
  const [hoveredDay, setHoveredDay] = useState<ProjectionPoint | null>(null);

  const svgContainerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(820);

  const gSriBase = useMemo(() => {
    return liveRiskIndices.find((r) => r.id === 'g_sri')?.currentValue ?? 0.0284;
  }, [liveRiskIndices]);

  const gSriThreshold = useMemo(() => {
    return liveRiskIndices.find((r) => r.id === 'g_sri')?.threshold ?? 0.12;
  }, [liveRiskIndices]);

  const sSysBase = useMemo(() => {
    return liveRiskIndices.find((r) => r.id === 's_sys')?.currentValue ?? 0.0412;
  }, [liveRiskIndices]);

  useEffect(() => {
    if (!svgContainerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 200) {
          setContainerWidth(Math.floor(entry.contentRect.width));
        }
      }
    });
    observer.observe(svgContainerRef.current);
    return () => observer.disconnect();
  }, []);

  const aggregateFactors = useMemo(() => {
    const active = controls.filter((c) => c.enabled);
    // Compound diminishing returns mitigation so toggling controls stacks realistically
    const residualGsri = active.reduce((acc, c) => acc * (1 - c.gsriReductionFactor), 1.0);
    const residualSSys = active.reduce((acc, c) => acc * (1 - c.sSysReductionFactor), 1.0);
    const totalReductionPct = (1 - residualGsri) * 100;
    const complianceScore = Math.min(
      100,
      Number((64.1 + active.reduce((sum, c) => sum + c.complianceBoostPct, 0)).toFixed(1))
    );
    return {
      activeCount: active.length,
      residualGsri,
      residualSSys,
      totalReductionPct,
      complianceScore,
    };
  }, [controls]);

  const projectionData = useMemo<ProjectionPoint[]>(() => {
    const points: ProjectionPoint[] = [];
    for (let day = 0; day <= horizonDays; day++) {
      const t = day / Math.max(1, horizonDays);
      // Synthetic systemic shock wave peaking mid-horizon and decaying slowly if mitigated
      const wave =
        Math.sin(t * Math.PI * 0.92) * 0.052 * stressSeverity +
        t * 0.036 * Math.max(0, stressSeverity - 0.8);
      const ripple = Math.cos(day * 0.65) * 0.0025 * stressSeverity;
      const unmitigatedGsri = Number(Math.max(0.01, gSriBase + wave + Math.abs(ripple)).toFixed(4));
      const mitigatedSpike = (wave + Math.abs(ripple)) * aggregateFactors.residualGsri;
      const mitigatedGsri = Number(Math.max(0.008, gSriBase + mitigatedSpike).toFixed(4));
      const mitigatedSSys = Number(
        Math.max(0.01, sSysBase + (wave * 1.15) * aggregateFactors.residualSSys).toFixed(4)
      );
      points.push({ day, unmitigatedGsri, mitigatedGsri, mitigatedSSys });
    }
    return points;
  }, [horizonDays, stressSeverity, gSriBase, sSysBase, aggregateFactors]);

  const peakUnmitigated = Math.max(...projectionData.map((d) => d.unmitigatedGsri));
  const peakMitigated = Math.max(...projectionData.map((d) => d.mitigatedGsri));
  const exceedsRedline = peakMitigated >= gSriThreshold;

  // Render D3.js projection chart
  useEffect(() => {
    if (!svgRef.current || projectionData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = containerWidth;
    const height = 270;
    const margin = { top: 20, right: 24, bottom: 34, left: 54 };
    const innerWidth = Math.max(200, width - margin.left - margin.right);
    const innerHeight = height - margin.top - margin.bottom;

    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', width).attr('height', height);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxY = Math.max(gSriThreshold * 1.25, peakUnmitigated * 1.12, 0.16);
    const xScale = d3.scaleLinear().domain([0, horizonDays]).range([0, innerWidth]);
    const yScale = d3.scaleLinear().domain([0, maxY]).range([innerHeight, 0]);

    // Gridlines
    g.append('g')
      .attr('class', 'grid')
      .call(
        d3
          .axisLeft(yScale)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat(() => '')
      )
      .call((sel) => sel.select('.domain').remove())
      .call((sel) =>
        sel.selectAll('line').attr('stroke', '#1e293b').attr('stroke-dasharray', '3,3')
      );

    // Axes
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(
        d3
          .axisBottom(xScale)
          .ticks(Math.min(10, horizonDays))
          .tickFormat((d) => `D+${d}`)
      )
      .call((sel) => sel.select('.domain').attr('stroke', '#334155'))
      .call((sel) => sel.selectAll('line').attr('stroke', '#334155'))
      .call((sel) =>
        sel
          .selectAll('text')
          .attr('fill', '#94a3b8')
          .style('font-size', '10px')
          .style('font-family', 'monospace')
      );

    g.append('g')
      .call(
        d3
          .axisLeft(yScale)
          .ticks(5)
          .tickFormat((d) => Number(d).toFixed(3))
      )
      .call((sel) => sel.select('.domain').attr('stroke', '#334155'))
      .call((sel) => sel.selectAll('line').attr('stroke', '#334155'))
      .call((sel) =>
        sel
          .selectAll('text')
          .attr('fill', '#94a3b8')
          .style('font-size', '10px')
          .style('font-family', 'monospace')
      );

    // Defs for gradient under mitigated G-SRI area
    const defs = svg.append('defs');
    const areaGrad = defs
      .append('linearGradient')
      .attr('id', 'mitigated-gsri-grad')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    areaGrad
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', exceedsRedline ? '#f59e0b' : '#10b981')
      .attr('stop-opacity', 0.35);
    areaGrad
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', exceedsRedline ? '#f59e0b' : '#10b981')
      .attr('stop-opacity', 0.02);

    // Area under Mitigated G-SRI
    const areaGen = d3
      .area<ProjectionPoint>()
      .x((d) => xScale(d.day))
      .y0(innerHeight)
      .y1((d) => yScale(d.mitigatedGsri))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(projectionData)
      .attr('fill', 'url(#mitigated-gsri-grad)')
      .attr('d', areaGen);

    // Statutory threshold line
    g.append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', yScale(gSriThreshold))
      .attr('y2', yScale(gSriThreshold))
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5,4');

    g.append('text')
      .attr('x', innerWidth - 4)
      .attr('y', yScale(gSriThreshold) - 6)
      .attr('text-anchor', 'end')
      .attr('fill', '#f87171')
      .style('font-size', '10px')
      .style('font-family', 'monospace')
      .text(`Statutory G-SRI Ceiling (${gSriThreshold.toFixed(4)})`);

    // Unmitigated trajectory line
    const unmitigatedLine = d3
      .line<ProjectionPoint>()
      .x((d) => xScale(d.day))
      .y((d) => yScale(d.unmitigatedGsri))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(projectionData)
      .attr('fill', 'none')
      .attr('stroke', '#fb7185')
      .attr('stroke-width', 1.75)
      .attr('stroke-dasharray', '4,4')
      .attr('d', unmitigatedLine);

    // Mitigated trajectory line
    const mitigatedLine = d3
      .line<ProjectionPoint>()
      .x((d) => xScale(d.day))
      .y((d) => yScale(d.mitigatedGsri))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(projectionData)
      .attr('fill', 'none')
      .attr('stroke', exceedsRedline ? '#f59e0b' : '#34d399')
      .attr('stroke-width', 2.5)
      .attr('d', mitigatedLine);

    // Interactive hover points
    const focusGroup = g.append('g').style('display', 'none');
    focusGroup
      .append('line')
      .attr('class', 'hover-line')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', '#64748b')
      .attr('stroke-dasharray', '2,2');
    focusGroup
      .append('circle')
      .attr('class', 'hover-dot-mit')
      .attr('r', 4.5)
      .attr('fill', exceedsRedline ? '#f59e0b' : '#34d399')
      .attr('stroke', '#0f172a')
      .attr('stroke-width', 1.5);
    focusGroup
      .append('circle')
      .attr('class', 'hover-dot-unmit')
      .attr('r', 4)
      .attr('fill', '#fb7185')
      .attr('stroke', '#0f172a')
      .attr('stroke-width', 1.5);

    g.append('rect')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('mouseenter', () => focusGroup.style('display', null))
      .on('mouseleave', () => {
        focusGroup.style('display', 'none');
        setHoveredDay(null);
      })
      .on('mousemove', (event) => {
        const [mx] = d3.pointer(event);
        const dayApprox = Math.round(xScale.invert(mx));
        const clamped = Math.max(0, Math.min(horizonDays, dayApprox));
        const pt = projectionData[clamped];
        if (!pt) return;
        setHoveredDay(pt);
        const px = xScale(pt.day);
        focusGroup.select('.hover-line').attr('x1', px).attr('x2', px);
        focusGroup.select('.hover-dot-mit').attr('cx', px).attr('cy', yScale(pt.mitigatedGsri));
        focusGroup.select('.hover-dot-unmit').attr('cx', px).attr('cy', yScale(pt.unmitigatedGsri));
      });
  }, [containerWidth, projectionData, horizonDays, gSriThreshold, peakUnmitigated, exceedsRedline]);

  const toggleControl = (id: string) => {
    setControls((prev) => prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)));
  };

  const applyPreset = (preset: 'full' | 'baseline' | 'opa-rag') => {
    setControls((prev) =>
      prev.map((c) => {
        if (preset === 'full') return { ...c, enabled: true };
        if (preset === 'baseline') return { ...c, enabled: false };
        return { ...c, enabled: c.group === 'OPA Policy' || c.group === 'RAG Guardrail' };
      })
    );
  };

  return (
    <section className="rounded-xl bg-gray-900 border border-gray-800 p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <Activity className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">
              Risk Mitigation Simulator — Real-Time D3.js G-SRI Projection
            </h2>
            <StatusBadge status={exceedsRedline ? 'WARNING' : 'VERIFIED'} size="sm" />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Toggle OPA policies, RAG guardrails, and PQC runtime interlocks to project predicted containment impact on the Global Systemic Risk Index (G-SRI).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <button
            type="button"
            onClick={() => applyPreset('full')}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-700 text-emerald-300 cursor-pointer"
          >
            All Controls Active
          </button>
          <button
            type="button"
            onClick={() => applyPreset('opa-rag')}
            className="px-2.5 py-1.5 rounded-lg bg-indigo-950/70 hover:bg-indigo-900 border border-indigo-700 text-indigo-300 cursor-pointer"
          >
            OPA + RAG Only
          </button>
          <button
            type="button"
            onClick={() => applyPreset('baseline')}
            className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Unmitigated
          </button>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800">
          <span className="text-[11px] text-gray-400 block">Unmitigated Peak G-SRI</span>
          <span className="text-lg font-bold text-rose-400 mt-0.5 block">
            {peakUnmitigated.toFixed(4)}
          </span>
          <span className="text-[10px] text-gray-500">Stress multiplier {stressSeverity.toFixed(1)}x</span>
        </div>

        <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800">
          <span className="text-[11px] text-gray-400 block">Projected Mitigated Peak</span>
          <span
            className={`text-lg font-bold mt-0.5 block ${
              exceedsRedline ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {peakMitigated.toFixed(4)}
          </span>
          <span className="text-[10px] text-gray-400 flex items-center gap-1">
            {exceedsRedline ? (
              <>
                <AlertTriangle className="w-3 h-3 text-amber-400" />
                Above {gSriThreshold.toFixed(4)} limit
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                Within {gSriThreshold.toFixed(4)} limit
              </>
            )}
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800">
          <span className="text-[11px] text-gray-400 block">Shock Risk Suppression</span>
          <span className="text-lg font-bold text-cyan-300 mt-0.5 block">
            -{aggregateFactors.totalReductionPct.toFixed(1)}%
          </span>
          <span className="text-[10px] text-gray-500">
            {aggregateFactors.activeCount} / {controls.length} controls engaged
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800">
          <span className="text-[11px] text-gray-400 block">Projected Mesh Compliance</span>
          <span className="text-lg font-bold text-indigo-300 mt-0.5 block">
            {aggregateFactors.complianceScore}%
          </span>
          <span className="text-[10px] text-gray-500">OSCAL 1.1.2 readiness</span>
        </div>
      </div>

      {/* Main Split: D3.js Chart + Stress Sliders / Governance Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* D3.js Visualization Canvas */}
        <div className="lg:col-span-2 p-4 rounded-xl bg-gray-950 border border-gray-800 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-3 h-0.5 bg-emerald-400 inline-block" /> Mitigated G-SRI
              </span>
              <span className="flex items-center gap-1.5 text-rose-400">
                <span className="w-3 h-0.5 border-t border-dashed border-rose-400 inline-block" /> Unmitigated Baseline
              </span>
            </div>
            {hoveredDay ? (
              <span className="text-cyan-300 tabular-nums">
                D+{hoveredDay.day}: Mitigated {hoveredDay.mitigatedGsri.toFixed(4)} vs Unmitigated{' '}
                {hoveredDay.unmitigatedGsri.toFixed(4)}
              </span>
            ) : (
              <span className="text-gray-500">Hover chart to inspect daily projection deltas</span>
            )}
          </div>

          <div ref={svgContainerRef} className="w-full overflow-hidden">
            <svg ref={svgRef} className="w-full block" />
          </div>

          {/* Stress & Horizon Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-800 text-xs font-mono tabular-nums">
            <div className="space-y-1">
              <div className="flex justify-between text-gray-300">
                <span className="flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-indigo-400" /> Stress Perturbation Severity
                </span>
                <span className="text-indigo-300 font-bold">{stressSeverity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.8"
                max="3.0"
                step="0.2"
                value={stressSeverity}
                onChange={(e) => setStressSeverity(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 h-1.5 bg-gray-800 rounded cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-gray-300">
                <span>Projection Horizon</span>
                <span className="text-cyan-300 font-bold">{horizonDays} Days</span>
              </div>
              <input
                type="range"
                min="14"
                max="90"
                step="1"
                value={horizonDays}
                onChange={(e) => setHorizonDays(parseInt(e.target.value, 10))}
                className="w-full accent-cyan-500 h-1.5 bg-gray-800 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Toggleable Governance Controls */}
        <div className="space-y-2.5">
          <div className="text-xs font-mono font-bold text-gray-200 flex items-center gap-1.5 pb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Toggle Governance Controls</span>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {controls.map((ctrl) => (
              <label
                key={ctrl.id}
                className={`block p-3 rounded-lg border cursor-pointer transition-colors ${
                  ctrl.enabled
                    ? 'bg-indigo-950/30 border-indigo-700/70'
                    : 'bg-gray-950 border-gray-800 opacity-75 hover:opacity-100'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={ctrl.enabled}
                    onChange={() => toggleControl(ctrl.id)}
                    className="mt-0.5 rounded bg-gray-900 border-gray-700 text-indigo-500 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-cyan-300 font-semibold">{ctrl.group}</span>
                      <span className="text-emerald-400 tabular-nums">
                        -{(ctrl.gsriReductionFactor * 100).toFixed(0)}% G-SRI
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-gray-100 mt-0.5">{ctrl.name}</div>
                    <p className="text-[11px] text-gray-400 mt-1 leading-snug">{ctrl.description}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
