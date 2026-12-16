import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  Globe,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Layers,
  Search,
  Filter,
  Info,
  Maximize2,
  RefreshCw,
  FileCheck2,
  Compass
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export interface JurisdictionRegion {
  id: string;
  name: string;
  code: string;
  regimeType: 'STATUTORY' | 'FINANCIAL_PRUDENTIAL' | 'TREATY_GRADE';
  coordinates: [number, number]; // [longitude, latitude]
  mapX: number; // Normalized SVG X (0 to 800)
  mapY: number; // Normalized SVG Y (0 to 450)
  complianceScore: number; // 0 to 100
  status: 'FULL_COMPLIANCE' | 'MINOR_REMEDIATION' | 'TREATY_RATIFIED';
  leadAuthorities: string[];
  applicableFrameworks: string[];
  activeGsifis: number;
  statutoryGapsCount: number;
  oscalReadinessPct: number;
  lastAuditWindowUTC: string;
  summary: string;
}

export const JURISDICTION_REGIONS: JurisdictionRegion[] = [
  {
    id: 'reg-eu',
    name: 'European Union (Brussels / Frankfurt)',
    code: 'EU',
    regimeType: 'STATUTORY',
    coordinates: [10.45, 51.16],
    mapX: 430,
    mapY: 155,
    complianceScore: 99.8,
    status: 'FULL_COMPLIANCE',
    leadAuthorities: ['European AI Office (EC)', 'ESMA', 'EBA', 'EIOPA'],
    applicableFrameworks: [
      'EU AI Act (Regulation 2024/1689)',
      'DORA (Digital Operational Resilience Act)',
      'NIS2 Directive',
      'GDPR Articles 22 & 35 (DPIA)'
    ],
    activeGsifis: 480,
    statutoryGapsCount: 0,
    oscalReadinessPct: 100.0,
    lastAuditWindowUTC: '2026-10-01 08:00:00 UTC',
    summary: 'Full conformity across High-Risk AI requirements, DORA ICT risk management, and constant-time microcode patching for GIEN-ZTAI-02.'
  },
  {
    id: 'reg-us',
    name: 'United States (Washington / New York)',
    code: 'US',
    regimeType: 'FINANCIAL_PRUDENTIAL',
    coordinates: [-95.71, 37.09],
    mapX: 200,
    mapY: 180,
    complianceScore: 99.4,
    status: 'FULL_COMPLIANCE',
    leadAuthorities: ['Federal Reserve (FSOC)', 'OCC', 'SEC', 'NIST'],
    applicableFrameworks: [
      'NIST AI RMF 1.0 & NIST AI 600-1 (GenAI)',
      'Federal Reserve SR 11-7 & SR 26-2',
      'SEC Rule 17a-4 (WORM Ledgers)',
      'FCRA & ECOA Algorithmic Non-Discrimination'
    ],
    activeGsifis: 520,
    statutoryGapsCount: 0,
    oscalReadinessPct: 99.6,
    lastAuditWindowUTC: '2026-10-01 07:45:00 UTC',
    summary: 'Model risk management continuous validation aligned with SR 11-7. Dual NIST FIPS 204/205 post-quantum immutable records verified.'
  },
  {
    id: 'reg-uk',
    name: 'United Kingdom (London)',
    code: 'GB',
    regimeType: 'FINANCIAL_PRUDENTIAL',
    coordinates: [-0.12, 51.5],
    mapX: 395,
    mapY: 145,
    complianceScore: 100.0,
    status: 'FULL_COMPLIANCE',
    leadAuthorities: ['Financial Conduct Authority (FCA)', 'Bank of England (PRA)'],
    applicableFrameworks: [
      'FCA SMCR (Senior Managers & Certification)',
      'FCA Consumer Duty Principle 12',
      'Bank of England SS1/23 Model Risk'
    ],
    activeGsifis: 195,
    statutoryGapsCount: 0,
    oscalReadinessPct: 100.0,
    lastAuditWindowUTC: '2026-10-01 08:15:00 UTC',
    summary: 'Designated Senior Management Function (SMF) accountability verified. Algorithmic outcome testing fully compliant with Consumer Duty.'
  },
  {
    id: 'reg-ch',
    name: 'Switzerland (Bern / Zurich)',
    code: 'CH',
    regimeType: 'FINANCIAL_PRUDENTIAL',
    coordinates: [8.22, 46.81],
    mapX: 420,
    mapY: 172,
    complianceScore: 99.6,
    status: 'FULL_COMPLIANCE',
    leadAuthorities: ['FINMA (Swiss Financial Market Supervisory Authority)'],
    applicableFrameworks: [
      'FINMA Circular 23/1 (Operational Risk & AI)',
      'Swiss Federal Act on Data Protection (FADP)'
    ],
    activeGsifis: 85,
    statutoryGapsCount: 0,
    oscalReadinessPct: 99.8,
    lastAuditWindowUTC: '2026-10-01 06:30:00 UTC',
    summary: 'Swiss banking confidentiality and cross-border data transfer safeguards verified with multi-party computation.'
  },
  {
    id: 'reg-sg',
    name: 'Singapore (MAS Cosmic Hub)',
    code: 'SG',
    regimeType: 'STATUTORY',
    coordinates: [103.81, 1.35],
    mapX: 615,
    mapY: 275,
    complianceScore: 99.7,
    status: 'FULL_COMPLIANCE',
    leadAuthorities: ['Monetary Authority of Singapore (MAS)', 'IMDA'],
    applicableFrameworks: [
      'MAS FEAT Principles (Fairness, Ethics, Accountability, Transparency)',
      'MAS 2025 GenAI Risk Management Guidelines',
      'Singapore Model AI Governance Framework'
    ],
    activeGsifis: 140,
    statutoryGapsCount: 0,
    oscalReadinessPct: 100.0,
    lastAuditWindowUTC: '2026-10-01 08:30:00 UTC',
    summary: 'FEAT metrics confirmed nominal. Cosmic Node cryptographic cross-border supervisory pipeline active.'
  },
  {
    id: 'reg-hk',
    name: 'Hong Kong SAR (HKMA Central)',
    code: 'HK',
    regimeType: 'STATUTORY',
    coordinates: [114.16, 22.31],
    mapX: 630,
    mapY: 220,
    complianceScore: 99.5,
    status: 'FULL_COMPLIANCE',
    leadAuthorities: ['Hong Kong Monetary Authority (HKMA)', 'SFC'],
    applicableFrameworks: [
      'HKMA Fintech 2030 AI² Initiative',
      'HKMA High-level Principles on AI',
      'HKMA Supervisory Policy Manual (SPM)'
    ],
    activeGsifis: 165,
    statutoryGapsCount: 0,
    oscalReadinessPct: 99.5,
    lastAuditWindowUTC: '2026-10-01 07:15:00 UTC',
    summary: 'Fintech 2030 AI² sandbox validation complete. Low token-dropping rates (0.004%) on StaR-MoE verified.'
  },
  {
    id: 'reg-jp',
    name: 'Japan (Tokyo / FSA)',
    code: 'JP',
    regimeType: 'STATUTORY',
    coordinates: [138.25, 36.2],
    mapX: 690,
    mapY: 185,
    complianceScore: 99.2,
    status: 'MINOR_REMEDIATION',
    leadAuthorities: ['Financial Services Agency (FSA)', 'METI'],
    applicableFrameworks: [
      'METI AI Governance Guidelines v1.2',
      'Japan Act on the Protection of Personal Information (APPI)'
    ],
    activeGsifis: 110,
    statutoryGapsCount: 0,
    oscalReadinessPct: 98.9,
    lastAuditWindowUTC: '2026-10-01 05:45:00 UTC',
    summary: 'Full Japanese privacy conformance. Upgrading real-time explainability dashboards to Tokyo sovereign enclave.'
  },
  {
    id: 'reg-au',
    name: 'Australia (Sydney / APRA)',
    code: 'AU',
    regimeType: 'FINANCIAL_PRUDENTIAL',
    coordinates: [133.77, -25.27],
    mapX: 680,
    mapY: 340,
    complianceScore: 99.3,
    status: 'FULL_COMPLIANCE',
    leadAuthorities: ['APRA', 'ASIC'],
    applicableFrameworks: [
      'APRA CPS 234 (Information Security)',
      'Australia AI Ethics Principles'
    ],
    activeGsifis: 72,
    statutoryGapsCount: 0,
    oscalReadinessPct: 99.1,
    lastAuditWindowUTC: '2026-10-01 06:10:00 UTC',
    summary: 'CPS 234 third-party assurance validated. Disaster recovery and kill-switch drills passed in Sydney enclave.'
  },
  {
    id: 'reg-multilateral',
    name: 'Multilateral & Global Standards (Basel / Geneva)',
    code: 'INT',
    regimeType: 'FINANCIAL_PRUDENTIAL',
    coordinates: [7.58, 47.55],
    mapX: 435,
    mapY: 180,
    complianceScore: 99.9,
    status: 'FULL_COMPLIANCE',
    leadAuthorities: ['Bank for International Settlements (BIS)', 'ISO / IEC', 'OECD'],
    applicableFrameworks: [
      'Basel III & Basel IV Pillar 2 ICAAP',
      'ISO/IEC 42001 (AI Management System)',
      'OECD AI Principles'
    ],
    activeGsifis: 1420,
    statutoryGapsCount: 0,
    oscalReadinessPct: 100.0,
    lastAuditWindowUTC: '2026-10-01 09:00:00 UTC',
    summary: 'Pillar 2 capital surcharge neutral. Full conformance with ISO/IEC 42001 AIMS controls.'
  },
  {
    id: 'reg-treaty',
    name: 'Planetary & Interstellar Treaty Mesh (CFE-1.0 / SGR-028)',
    code: 'MESH',
    regimeType: 'TREATY_GRADE',
    coordinates: [0, 0],
    mapX: 400,
    mapY: 50,
    complianceScore: 100.0,
    status: 'TREATY_RATIFIED',
    leadAuthorities: ['Joint Supervisory College Council', 'Galactic Advisory Panel'],
    applicableFrameworks: [
      'CFE-1.0 (Cryptographic Freedom & Verifiability)',
      'Protocol SGR-028 (Zero-Knowledge Supervisory Transmission)',
      'Interstellar AI Governance Accord',
      'Galactic Treaty Framework'
    ],
    activeGsifis: 1420,
    statutoryGapsCount: 0,
    oscalReadinessPct: 100.0,
    lastAuditWindowUTC: '2026-10-01 09:00:00 UTC',
    summary: 'Treaty invariants CI-001 through CI-024 mathematically verified with formal TLA+ inductive proofs.'
  }
];

export const JurisdictionalHeatmap: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedRegion, setSelectedRegion] = useState<JurisdictionRegion>(JURISDICTION_REGIONS[0]);
  const [regimeFilter, setRegimeFilter] = useState<'ALL' | 'STATUTORY' | 'FINANCIAL_PRUDENTIAL' | 'TREATY_GRADE'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredRegion, setHoveredRegion] = useState<JurisdictionRegion | null>(null);

  // Filtered jurisdictions
  const filteredRegions = useMemo(() => {
    return JURISDICTION_REGIONS.filter((reg) => {
      const matchType = regimeFilter === 'ALL' || reg.regimeType === regimeFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        reg.name.toLowerCase().includes(q) ||
        reg.code.toLowerCase().includes(q) ||
        reg.applicableFrameworks.some((f) => f.toLowerCase().includes(q)) ||
        reg.leadAuthorities.some((a) => a.toLowerCase().includes(q));
      return matchType && matchQuery;
    });
  }, [regimeFilter, searchQuery]);

  // D3 Map & Geographic Heatmap Rendering
  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    const height = 440;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Background Map Layer
    const defs = svg.append('defs');

    // Glow filter
    const filter = defs.append('filter').attr('id', 'glow').attr('x', '-20%').attr('y', '-20%').attr('width', '140%').attr('height', '140%');
    filter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
    filter.append('feMerge').selectAll('feMergeNode')
      .data(['blur', 'SourceGraphic'])
      .enter().append('feMergeNode').attr('in', (d) => d);

    // World Map Stylized Grid & Continents
    const mapGroup = svg.append('g').attr('class', 'world-grid');

    // Lat/Long Graticule Lines
    for (let x = 60; x <= 740; x += 80) {
      mapGroup.append('line')
        .attr('x1', x).attr('y1', 20)
        .attr('x2', x).attr('y2', 420)
        .attr('stroke', '#1E293B').attr('stroke-width', 0.8).attr('stroke-dasharray', '3,3');
    }
    for (let y = 60; y <= 400; y += 60) {
      mapGroup.append('line')
        .attr('x1', 40).attr('y1', y)
        .attr('x2', 760).attr('y2', y)
        .attr('stroke', '#1E293B').attr('stroke-width', 0.8).attr('stroke-dasharray', '3,3');
    }

    // Stylized Geographic Outlines (Continents Representation)
    const continentPaths = [
      // North America
      'M 120 120 Q 200 90 280 140 Q 240 210 200 240 Q 150 200 120 120 Z',
      // South America
      'M 230 250 Q 290 260 280 340 Q 240 400 220 330 Z',
      // Europe
      'M 380 110 Q 460 100 480 170 Q 420 190 380 140 Z',
      // Africa
      'M 400 200 Q 480 200 470 310 Q 420 350 390 260 Z',
      // Asia
      'M 500 100 Q 720 90 730 220 Q 640 270 510 200 Z',
      // Australia
      'M 630 310 Q 720 300 710 370 Q 640 380 630 310 Z'
    ];

    mapGroup.selectAll('.continent')
      .data(continentPaths)
      .enter()
      .append('path')
      .attr('d', (d) => d)
      .attr('fill', '#0F172A')
      .attr('stroke', '#1E293B')
      .attr('stroke-width', 1.2)
      .attr('opacity', 0.85);

    // Cross-Border Supervisory College Transmission Arcs (Protocol SGR-028)
    const transmissionArcs = [
      { from: [200, 180], to: [430, 155] }, // US <-> EU
      { from: [430, 155], to: [395, 145] }, // EU <-> UK
      { from: [430, 155], to: [615, 275] }, // EU <-> SG
      { from: [615, 275], to: [630, 220] }, // SG <-> HK
      { from: [630, 220], to: [690, 185] }, // HK <-> JP
      { from: [615, 275], to: [680, 340] }, // SG <-> AU
      { from: [200, 180], to: [400, 50] },  // US <-> Treaty Mesh
      { from: [430, 155], to: [400, 50] }   // EU <-> Treaty Mesh
    ];

    const arcGroup = svg.append('g').attr('class', 'transmission-arcs');
    transmissionArcs.forEach((arc) => {
      const [x1, y1] = arc.from;
      const [x2, y2] = arc.to;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dr = Math.sqrt(dx * dx + dy * dy) * 1.2;

      arcGroup.append('path')
        .attr('d', `M ${x1} ${y1} A ${dr} ${dr} 0 0 1 ${x2} ${y2}`)
        .attr('fill', 'none')
        .attr('stroke', '#4F46E5')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4')
        .attr('opacity', 0.45);
    });

    // Jurisdiction Nodes Layer
    const nodesGroup = svg.append('g').attr('class', 'jurisdiction-nodes');

    filteredRegions.forEach((reg) => {
      const isSelected = selectedRegion.id === reg.id;
      const nodeX = reg.mapX;
      const nodeY = reg.mapY;

      const nodeG = nodesGroup.append('g')
        .attr('class', 'jurisdiction-marker')
        .style('cursor', 'pointer')
        .on('click', () => setSelectedRegion(reg))
        .on('mouseenter', () => setHoveredRegion(reg))
        .on('mouseleave', () => setHoveredRegion(null));

      // Color coding based on compliance score
      const nodeColor = reg.complianceScore >= 99.8
        ? '#10B981' // Emerald
        : reg.complianceScore >= 99.4
        ? '#38BDF8' // Cyan
        : reg.complianceScore >= 99.0
        ? '#F59E0B' // Amber
        : '#F43F5E'; // Rose

      // Outer animated pulsing halo
      nodeG.append('circle')
        .attr('cx', nodeX)
        .attr('cy', nodeY)
        .attr('r', isSelected ? 18 : 12)
        .attr('fill', nodeColor)
        .attr('opacity', isSelected ? 0.35 : 0.2)
        .attr('class', 'animate-pulse');

      // Intermediate ring
      nodeG.append('circle')
        .attr('cx', nodeX)
        .attr('cy', nodeY)
        .attr('r', isSelected ? 11 : 7)
        .attr('fill', nodeColor)
        .attr('stroke', '#030712')
        .attr('stroke-width', 2);

      // Core anchor pin
      nodeG.append('circle')
        .attr('cx', nodeX)
        .attr('cy', nodeY)
        .attr('r', 3)
        .attr('fill', '#FFFFFF');

      // Jurisdiction code label
      nodeG.append('text')
        .attr('x', nodeX)
        .attr('y', nodeY - 14)
        .attr('text-anchor', 'middle')
        .attr('fill', isSelected ? '#FFFFFF' : '#94A3B8')
        .attr('font-size', '10px')
        .attr('font-family', 'monospace')
        .attr('font-weight', isSelected ? 'bold' : 'normal')
        .text(reg.code);

      // Compliance percentage pill
      nodeG.append('text')
        .attr('x', nodeX)
        .attr('y', nodeY + 18)
        .attr('text-anchor', 'middle')
        .attr('fill', nodeColor)
        .attr('font-size', '9px')
        .attr('font-family', 'monospace')
        .attr('font-weight', 'bold')
        .text(`${reg.complianceScore}%`);
    });
  }, [filteredRegions, selectedRegion]);

  return (
    <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 shadow-xl space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-800/60 text-cyan-400">
            <Globe className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight text-gray-100 uppercase font-mono">
                Jurisdictional Regulatory Compliance Heatmap
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                10 REGIONS • ZERO UNRESOLVED GAPS
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              D3.js global map visualising real-time statutory alignment, prudential capital compliance, and treaty verification
            </p>
          </div>
        </div>

        {/* Global Compliance Metric Badge */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 flex items-center gap-2">
            <span className="text-gray-400">Global Mean:</span>
            <span className="text-emerald-400 font-bold">99.68%</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Regime Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: 'All Jurisdictions (10)' },
            { id: 'STATUTORY', label: 'Statutory (EU / SG / HK / JP)' },
            { id: 'FINANCIAL_PRUDENTIAL', label: 'Financial Prudential (US / UK / CH / AU)' },
            { id: 'TREATY_GRADE', label: 'Treaty Mesh (CFE-1.0 / SGR-028)' }
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setRegimeFilter(pill.id as unknown as 'ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                regimeFilter === pill.id
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'bg-gray-950 border border-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search region or statute..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-600"
          />
        </div>
      </div>

      {/* Main Grid: D3 Map (Top/Center) + Selected Jurisdiction Deep-Dive (Bottom/Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Map Container */}
        <div className="lg:col-span-8 p-3 rounded-xl bg-gray-950 border border-gray-800 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="w-full flex items-center justify-between text-[11px] font-mono text-gray-400 px-2 pb-1 border-b border-gray-800/80">
            <span className="flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
              <span>D3 Interactive Compliance Mesh Projection</span>
            </span>
            <span>Click any node to inspect regulatory dossier</span>
          </div>

          <div className="w-full overflow-x-auto flex justify-center">
            <svg
              ref={svgRef}
              width={800}
              height={440}
              viewBox="0 0 800 440"
              className="max-w-full h-auto select-none"
            />
          </div>

          {/* Map Legend */}
          <div className="w-full pt-3 border-t border-gray-800/80 flex flex-wrap items-center justify-around text-[10px] font-mono text-gray-400 gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>≥ 99.8% Full Conformity</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              <span>99.4–99.7% Nominal</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>99.0–99.3% Active Remediation</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-indigo-500 border-dashed" />
              <span>SGR-028 Inter-College Arcs</span>
            </div>
          </div>
        </div>

        {/* Selected Jurisdiction Deep-Dive Panel */}
        <div className="lg:col-span-4 p-5 rounded-xl bg-gray-950 border border-indigo-900/60 shadow-xl space-y-4 text-xs font-mono">
          <div className="flex items-start justify-between border-b border-gray-800 pb-3">
            <div>
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block">
                {selectedRegion.regimeType.replace('_', ' ')}
              </span>
              <h4 className="text-sm font-bold text-gray-100 mt-0.5">
                {selectedRegion.name}
              </h4>
            </div>
            <span className="text-lg font-black text-emerald-400 font-mono">
              {selectedRegion.complianceScore}%
            </span>
          </div>

          {/* Key Metric Snapshot */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2 rounded bg-gray-900 border border-gray-800 space-y-0.5">
              <span className="text-gray-400 text-[10px]">Active G-SIFIs:</span>
              <div className="font-bold text-gray-100">{selectedRegion.activeGsifis} Nodes</div>
            </div>
            <div className="p-2 rounded bg-gray-900 border border-gray-800 space-y-0.5">
              <span className="text-gray-400 text-[10px]">OSCAL Readiness:</span>
              <div className="font-bold text-cyan-300">{selectedRegion.oscalReadinessPct}%</div>
            </div>
          </div>

          {/* Summary */}
          <div className="p-3 rounded-lg bg-gray-900/80 border border-gray-800 text-[11px] text-gray-300 leading-relaxed">
            {selectedRegion.summary}
          </div>

          {/* Applicable Frameworks List */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold">
              Enforced Regulatory Frameworks ({selectedRegion.applicableFrameworks.length})
            </span>
            <div className="space-y-1">
              {selectedRegion.applicableFrameworks.map((fw, idx) => (
                <div
                  key={idx}
                  className="p-1.5 rounded bg-gray-900 border border-gray-800/80 flex items-center justify-between text-[10px] text-gray-200"
                >
                  <span className="truncate max-w-[200px]">{fw}</span>
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Lead Supervisory Authorities */}
          <div className="space-y-1 pt-1 border-t border-gray-800/80">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold">
              Lead Supervisory Authorities
            </span>
            <div className="flex flex-wrap gap-1">
              {selectedRegion.leadAuthorities.map((auth, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded text-[10px] bg-indigo-950/60 border border-indigo-800 text-indigo-300"
                >
                  {auth}
                </span>
              ))}
            </div>
          </div>

          <div className="text-[10px] text-gray-500 pt-1 border-t border-gray-800/60">
            Last Audit Synchronization: {selectedRegion.lastAuditWindowUTC}
          </div>
        </div>
      </div>
    </div>
  );
};
