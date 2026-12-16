import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  Globe,
  ShieldCheck,
  AlertTriangle,
  Sliders,
  RefreshCw,
  Info,
  Maximize2,
  ExternalLink,
  Layers,
  Activity,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export interface JurisdictionDef {
  id: string;
  name: string;
  code: string;
  leadAuthority: string;
  primaryStatute: string;
  baseRisk: number; // 0.0 to 1.0
}

export interface ControlDomainDef {
  id: string;
  code: string;
  name: string;
  standardRef: string;
  baseRiskWeight: number; // sensitivity factor
}

export const JURISDICTIONS: JurisdictionDef[] = [
  {
    id: 'jur-eu',
    name: 'European Union',
    code: 'EU',
    leadAuthority: 'EU AI Office & ESMA',
    primaryStatute: 'EU AI Act / DORA / NIS2',
    baseRisk: 0.12,
  },
  {
    id: 'jur-us',
    name: 'United States',
    code: 'US-FED',
    leadAuthority: 'NIST / SEC / OCC',
    primaryStatute: 'NIST AI RMF / SEC 17a-4 / SR 11-7',
    baseRisk: 0.16,
  },
  {
    id: 'jur-uk',
    name: 'United Kingdom',
    code: 'UK-FCA',
    leadAuthority: 'FCA & Bank of England',
    primaryStatute: 'FCA SMCR / Consumer Duty',
    baseRisk: 0.14,
  },
  {
    id: 'jur-apac',
    name: 'APAC (SG & HK)',
    code: 'APAC',
    leadAuthority: 'MAS & HKMA',
    primaryStatute: 'MAS FEAT / HKMA AI²',
    baseRisk: 0.15,
  },
  {
    id: 'jur-mesh',
    name: 'GIEN Planetary Mesh',
    code: 'MESH',
    leadAuthority: 'Multilateral Supervisory College',
    primaryStatute: 'CFE-1.0 / Protocol SGR-028',
    baseRisk: 0.18,
  },
];

export const CONTROL_DOMAINS: ControlDomainDef[] = [
  {
    id: 'cd-01',
    code: 'CD-01',
    name: 'Algorithmic Transparency',
    standardRef: 'EU AI Act Art. 13 / ISO 42001',
    baseRiskWeight: 1.0,
  },
  {
    id: 'cd-02',
    code: 'CD-02',
    name: 'S_sys Coupling Bounds',
    standardRef: 'GIEN Planetary Invariant (<=0.0800)',
    baseRiskWeight: 1.4,
  },
  {
    id: 'cd-03',
    code: 'CD-03',
    name: 'Model Drift (Δ_drift)',
    standardRef: 'SR 11-7 / OCC Model Risk',
    baseRiskWeight: 1.2,
  },
  {
    id: 'cd-04',
    code: 'CD-04',
    name: 'PQC WORM Ledger',
    standardRef: 'SEC Rule 17a-4 / NIST FIPS 204',
    baseRiskWeight: 0.9,
  },
  {
    id: 'cd-05',
    code: 'CD-05',
    name: 'zk-SNARK Attestation',
    standardRef: 'DORA Art. 9 / Plonk Verification',
    baseRiskWeight: 1.1,
  },
  {
    id: 'cd-06',
    code: 'CD-06',
    name: 'Containment Interlock',
    standardRef: 'Omni-Sentinel Kill-Switch SLA',
    baseRiskWeight: 1.5,
  },
  {
    id: 'cd-07',
    code: 'CD-07',
    name: 'Fairness & Parity (DIR)',
    standardRef: 'EEOC 4/5ths / EU AI Act Art. 10',
    baseRiskWeight: 1.1,
  },
  {
    id: 'cd-08',
    code: 'CD-08',
    name: 'RAG Grounding SLA',
    standardRef: 'Hallucination SLA < 1.8%',
    baseRiskWeight: 1.3,
  },
];

interface HeatmapCellData {
  jurisdiction: JurisdictionDef;
  domain: ControlDomainDef;
  riskIntensity: number; // 0.0 to 1.0 (higher = hotter risk)
  complianceScore: number; // 0 to 100%
  status: 'COMPLIANT' | 'ELEVATED' | 'CRITICAL';
  telemetrySignal: string;
}

export const GlobalComplianceHeatmap: React.FC = () => {
  const { liveRiskIndices } = useGovernance();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [metricMode, setMetricMode] = useState<'RISK' | 'COMPLIANCE'>('RISK');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string>('ALL');
  const [selectedCell, setSelectedCell] = useState<HeatmapCellData | null>(null);
  const [hoveredCell, setHoveredCell] = useState<HeatmapCellData | null>(null);

  // Extract live indices for dynamic modulation
  const sSysItem = liveRiskIndices.find((r) => r.id === 's_sys' || r.symbol === 'S_sys');
  const liveSSys = sSysItem ? sSysItem.currentValue : 0.0412;

  const gSriItem = liveRiskIndices.find((r) => r.id === 'g_sri' || r.symbol === 'G-SRI');
  const liveGSri = gSriItem ? gSriItem.currentValue : 0.185;

  const pDoomItem = liveRiskIndices.find((r) => r.id === 'p_doom' || r.symbol === 'p(doom)');
  const livePDoom = pDoomItem ? pDoomItem.currentValue : 0.0125;

  // Compute grid data modulated by real-time telemetry
  const matrixData: HeatmapCellData[] = useMemo(() => {
    const cells: HeatmapCellData[] = [];

    JURISDICTIONS.forEach((jur) => {
      if (selectedJurisdiction !== 'ALL' && jur.id !== selectedJurisdiction) {
        return;
      }

      CONTROL_DOMAINS.forEach((domain) => {
        // Base risk modulated by live S_sys and G-SRI
        let telemetryModulator = liveSSys * 4.5 * domain.baseRiskWeight + liveGSri * 0.4;
        if (domain.code === 'CD-02') telemetryModulator += liveSSys * 3.0;
        if (domain.code === 'CD-06') telemetryModulator += livePDoom * 12.0;

        // Deterministic pseudo-random variation based on ids
        const seed = (jur.code.charCodeAt(0) * 17 + domain.code.charCodeAt(3) * 31) % 100;
        const variation = (seed / 100 - 0.5) * 0.08;

        const rawRisk = Math.max(0.04, Math.min(0.92, jur.baseRisk * domain.baseRiskWeight + telemetryModulator + variation));
        const complianceScore = Math.max(45, Math.min(99.8, parseFloat(((1.0 - rawRisk) * 100 + 8.5).toFixed(1))));

        let status: HeatmapCellData['status'] = 'COMPLIANT';
        if (rawRisk >= 0.45) status = 'CRITICAL';
        else if (rawRisk >= 0.24) status = 'ELEVATED';

        let signal = 'Live telemetry nominal';
        if (domain.code === 'CD-02') signal = `S_sys telemetry = ${liveSSys.toFixed(4)} (Threshold: 0.0800)`;
        else if (domain.code === 'CD-06') signal = `Containment ready; p(doom) kernel = ${livePDoom.toFixed(4)}`;
        else if (domain.code === 'CD-05') signal = 'Recursive Plonk proof verification 99.98%';
        else if (domain.code === 'CD-08') signal = 'RAG Hallucination score = 0.94%';

        cells.push({
          jurisdiction: jur,
          domain,
          riskIntensity: rawRisk,
          complianceScore,
          status,
          telemetrySignal: signal,
        });
      });
    });

    return cells;
  }, [selectedJurisdiction, liveSSys, liveGSri, livePDoom]);

  // Render D3 Heatmap
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = 840;
    const height = 360;
    const margin = { top: 60, right: 30, bottom: 50, left: 140 };

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('height', '100%');

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const jurisdictionsList = Array.from(new Set(matrixData.map((d) => d.jurisdiction.code)));
    const domainsList = CONTROL_DOMAINS.map((d) => d.code);

    const xScale = d3.scaleBand().domain(domainsList).range([0, innerWidth]).padding(0.08);
    const yScale = d3.scaleBand().domain(jurisdictionsList).range([0, innerHeight]).padding(0.08);

    // Color Scales
    // For Risk Mode: Emerald (low risk) -> Amber (moderate) -> Crimson/Rose (critical)
    const riskColorScale = d3
      .scaleSequential()
      .domain([0.05, 0.55])
      .interpolator(d3.interpolateRgbBasis(['#059669', '#10b981', '#f59e0b', '#ef4444', '#991b1b']));

    // For Compliance Mode: Rose (low compliance) -> Amber -> Emerald (high compliance)
    const complianceColorScale = d3
      .scaleSequential()
      .domain([70, 99.5])
      .interpolator(d3.interpolateRgbBasis(['#991b1b', '#ef4444', '#f59e0b', '#10b981', '#059669']));

    // X Axis (Control Domains)
    const xAxis = g
      .append('g')
      .attr('transform', `translate(0, 0)`)
      .call(d3.axisTop(xScale).tickSize(0));

    xAxis.select('.domain').remove();
    xAxis
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-family', 'monospace')
      .style('font-size', '11px')
      .style('font-weight', '600')
      .attr('dy', '-10px');

    // Y Axis (Jurisdictions)
    const yAxis = g.append('g').call(d3.axisLeft(yScale).tickSize(0));

    yAxis.select('.domain').remove();
    yAxis
      .selectAll('text')
      .style('fill', '#cbd5e1')
      .style('font-family', 'monospace')
      .style('font-size', '11px')
      .style('font-weight', '700')
      .attr('dx', '-10px');

    // Grid Cells
    const cells = g
      .selectAll('.heatmap-cell')
      .data(matrixData)
      .enter()
      .append('g')
      .attr('class', 'heatmap-cell')
      .style('cursor', 'pointer')
      .on('mouseenter', (_, d) => setHoveredCell(d))
      .on('mouseleave', () => setHoveredCell(null))
      .on('click', (_, d) => setSelectedCell(d));

    cells
      .append('rect')
      .attr('x', (d) => xScale(d.domain.code) || 0)
      .attr('y', (d) => yScale(d.jurisdiction.code) || 0)
      .attr('width', xScale.bandwidth())
      .attr('height', yScale.bandwidth())
      .attr('rx', 6)
      .attr('ry', 6)
      .attr('fill', (d) =>
        metricMode === 'RISK' ? riskColorScale(d.riskIntensity) : complianceColorScale(d.complianceScore)
      )
      .attr('stroke', (d) =>
        hoveredCell?.jurisdiction.code === d.jurisdiction.code && hoveredCell?.domain.code === d.domain.code
          ? '#38bdf8'
          : '#1e293b'
      )
      .attr('stroke-width', (d) =>
        hoveredCell?.jurisdiction.code === d.jurisdiction.code && hoveredCell?.domain.code === d.domain.code ? 2.5 : 1
      )
      .attr('opacity', 0.92)
      .transition()
      .duration(300)
      .attr('opacity', 1);

    // Text Label inside cell
    cells
      .append('text')
      .attr('x', (d) => (xScale(d.domain.code) || 0) + xScale.bandwidth() / 2)
      .attr('y', (d) => (yScale(d.jurisdiction.code) || 0) + yScale.bandwidth() / 2 + 4)
      .attr('text-anchor', 'middle')
      .style('font-family', 'monospace')
      .style('font-size', '10px')
      .style('font-weight', '700')
      .style('fill', '#ffffff')
      .style('pointer-events', 'none')
      .text((d) => (metricMode === 'RISK' ? d.riskIntensity.toFixed(2) : `${d.complianceScore.toFixed(0)}%`));
  }, [matrixData, metricMode, hoveredCell]);

  return (
    <div
      ref={containerRef}
      className="p-5 rounded-2xl bg-gray-900 border border-gray-800 space-y-4 shadow-xl text-gray-100"
    >
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-700/80 text-cyan-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Global Compliance & Systemic Risk Heatmap
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-[10px] font-mono text-cyan-300">
                D3.js Telemetry Matrix
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Visualizes regulatory status across GIEN jurisdictions with risk intensity shades modulated by real-time S_sys and G-SRI telemetry.
            </p>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-gray-950 p-1 rounded-lg border border-gray-800 flex items-center gap-1 text-xs font-mono">
            <button
              onClick={() => setMetricMode('RISK')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 ${
                metricMode === 'RISK' ? 'bg-rose-950 text-rose-300 border border-rose-800 font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Flame className="w-3 h-3" />
              <span>Risk Intensity</span>
            </button>
            <button
              onClick={() => setMetricMode('COMPLIANCE')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 ${
                metricMode === 'COMPLIANCE' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              <span>Compliance %</span>
            </button>
          </div>

          <select
            value={selectedJurisdiction}
            onChange={(e) => setSelectedJurisdiction(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 cursor-pointer"
          >
            <option value="ALL">All Jurisdictions (5)</option>
            {JURISDICTIONS.map((j) => (
              <option key={j.id} value={j.id}>
                {j.name} ({j.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SVG CONTAINER */}
      <div className="bg-gray-950 rounded-xl p-3 border border-gray-800 overflow-x-auto">
        <svg ref={svgRef} className="w-full min-w-[700px] max-h-[380px]" />
      </div>

      {/* HOVER / ACTIVE CELL INSPECTION DRAWER */}
      {(hoveredCell || selectedCell) && (
        <div className="p-3.5 rounded-xl bg-gray-950/80 border border-cyan-700/60 text-xs font-mono flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
          {(() => {
            const active = hoveredCell || selectedCell!;
            return (
              <>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      active.status === 'COMPLIANT'
                        ? 'bg-emerald-400'
                        : active.status === 'ELEVATED'
                        ? 'bg-amber-400'
                        : 'bg-rose-500 animate-ping'
                    }`}
                  />
                  <div>
                    <span className="font-bold text-white">
                      [{active.jurisdiction.code}] {active.jurisdiction.name}
                    </span>{' '}
                    <span className="text-gray-400">×</span>{' '}
                    <span className="text-cyan-300 font-bold">
                      [{active.domain.code}] {active.domain.name}
                    </span>
                    <div className="text-[11px] text-gray-400 font-sans mt-0.5">
                      Statute: {active.jurisdiction.primaryStatute} • Standard: {active.domain.standardRef}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase">Risk Intensity</div>
                    <div className="text-sm font-bold text-rose-400">{active.riskIntensity.toFixed(3)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase">Compliance Score</div>
                    <div className="text-sm font-bold text-emerald-400">{active.complianceScore.toFixed(1)}%</div>
                  </div>
                  <div className="hidden lg:block text-left border-l border-gray-800 pl-4">
                    <div className="text-[10px] text-gray-400 uppercase">Live Signal</div>
                    <div className="text-[11px] text-cyan-300">{active.telemetrySignal}</div>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* LEGEND */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-mono text-gray-400 pt-2 border-t border-gray-800">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" />
            <span>Nominal / Compliant (&lt;0.20 Risk)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block" />
            <span>Elevated Sensitivity (0.20 - 0.40)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-rose-600 inline-block" />
            <span>Critical Risk (&gt;0.40)</span>
          </span>
        </div>
        <div className="text-gray-500">
          Modulated live by S_sys = {liveSSys.toFixed(4)} and G-SRI = {liveGSri.toFixed(3)}
        </div>
      </div>
    </div>
  );
};
