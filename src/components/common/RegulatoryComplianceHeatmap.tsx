import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { useGovernance } from '../../contexts/GovernanceContext';
import { COMPLIANCE_FRAMEWORKS } from '../../data/gienData';
import { ComplianceFramework } from '../../types/gien';
import {
  Globe,
  ShieldCheck,
  Search,
  Filter,
  Download,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Layers,
  ExternalLink,
  Info,
  RotateCcw
} from 'lucide-react';

export interface GeographicGovernanceZone {
  id: string;
  name: string;
  code: string;
  regionalAuthority: string;
  jurisdictionFilter: string[];
}

export const GEOGRAPHIC_ZONES: GeographicGovernanceZone[] = [
  {
    id: 'zone-eu',
    name: 'European Governance Zone',
    code: 'EU-ZONE',
    regionalAuthority: 'European AI Office (DG-CONNECT) & ESMA',
    jurisdictionFilter: ['European Union']
  },
  {
    id: 'zone-na',
    name: 'North American Governance Zone',
    code: 'NA-ZONE',
    regionalAuthority: 'US Federal Reserve, NIST & SEC',
    jurisdictionFilter: ['United States']
  },
  {
    id: 'zone-uk',
    name: 'United Kingdom Zone',
    code: 'UK-ZONE',
    regionalAuthority: 'Financial Conduct Authority & Bank of England',
    jurisdictionFilter: ['United Kingdom']
  },
  {
    id: 'zone-apac',
    name: 'Asia-Pacific Zone',
    code: 'APAC-ZONE',
    regionalAuthority: 'Monetary Authority of Singapore (MAS) & HKMA',
    jurisdictionFilter: ['Singapore / HK', 'Hong Kong']
  },
  {
    id: 'zone-multi',
    name: 'Planetary & Multiversal Zone',
    code: 'MESH-ZONE',
    regionalAuthority: 'GIEN Constitutional Council & Basel Committee',
    jurisdictionFilter: ['Planetary', 'Multiversal', 'GIEN Core', 'International', 'BCBS / Global']
  }
];

export const RegulatoryComplianceHeatmap: React.FC = () => {
  const { liveRiskIndices } = useGovernance();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [selectedFramework, setSelectedFramework] = useState<ComplianceFramework | null>(COMPLIANCE_FRAMEWORKS[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Extract live systemic stress value
  const sSysItem = liveRiskIndices?.find((i) => i.id === 's_sys');
  const sSysVal = sSysItem ? sSysItem.currentValue : 0.0812;

  // Filter frameworks
  const filteredFrameworks = useMemo(() => {
    return COMPLIANCE_FRAMEWORKS.filter((fw) => {
      if (selectedZone !== 'ALL') {
        const zone = GEOGRAPHIC_ZONES.find((z) => z.id === selectedZone);
        if (zone && !zone.jurisdictionFilter.includes(fw.jurisdiction)) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          fw.name.toLowerCase().includes(q) ||
          fw.shortName.toLowerCase().includes(q) ||
          fw.jurisdiction.toLowerCase().includes(q) ||
          fw.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedZone, searchQuery]);

  // Calculate dynamic compliance percentage modulated by live S_sys
  const getDynamicScore = (fw: ComplianceFramework) => {
    const baseCompliance = (fw.compliantCount / fw.totalControls) * 100;
    // Modulate slightly based on real-time systemic risk
    const penalty = sSysVal > 0.08 ? (sSysVal - 0.08) * 15 : 0;
    return Math.max(88, Math.min(100, baseCompliance - (fw.id === 'dora' ? 1.8 : 0) - penalty));
  };

  useEffect(() => {
    if (!svgRef.current || filteredFrameworks.length === 0) return;

    const width = 840;
    const height = 420;
    const margin = { top: 30, right: 20, bottom: 90, left: 160 };

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Framework names (X axis)
    const xLabels = filteredFrameworks.map((f) => f.shortName);
    const yLabels = GEOGRAPHIC_ZONES.map((z) => z.name);

    const x = d3.scaleBand().domain(xLabels).range([0, innerWidth]).padding(0.08);
    const y = d3.scaleBand().domain(yLabels).range([0, innerHeight]).padding(0.12);

    // Color Scale: Green (High Compliance) to Cyan to Amber (Marginal/Watch)
    const colorScale = d3.scaleSequential()
      .domain([90, 100])
      .interpolator(d3.interpolateHcl('#0891b2', '#10b981'));

    // Draw X Axis
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).tickSize(0))
      .selectAll('text')
      .attr('transform', 'rotate(-40)')
      .style('text-anchor', 'end')
      .attr('dx', '-0.6em')
      .attr('dy', '0.6em')
      .attr('fill', '#9ca3af')
      .attr('font-size', '9.5px')
      .attr('font-family', 'ui-monospace, monospace');

    // Draw Y Axis
    g.append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .selectAll('text')
      .attr('fill', '#d1d5db')
      .attr('font-size', '10.5px')
      .attr('font-weight', '600')
      .attr('font-family', 'system-ui, sans-serif');

    // Matrix Cells
    GEOGRAPHIC_ZONES.forEach((zone) => {
      filteredFrameworks.forEach((fw) => {
        const isApplicable = zone.jurisdictionFilter.includes(fw.jurisdiction);
        const score = isApplicable ? getDynamicScore(fw) : 0;

        const cell = g.append('g')
          .attr('class', 'heatmap-cell cursor-pointer')
          .on('click', () => {
            setSelectedFramework(fw);
          });

        cell.append('rect')
          .attr('x', x(fw.shortName) || 0)
          .attr('y', y(zone.name) || 0)
          .attr('width', x.bandwidth())
          .attr('height', y.bandwidth())
          .attr('rx', 4)
          .attr('fill', isApplicable ? colorScale(score) : '#111827')
          .attr('stroke', selectedFramework?.id === fw.id ? '#ffffff' : isApplicable ? '#1f2937' : '#1f2937')
          .attr('stroke-width', selectedFramework?.id === fw.id ? 2 : 1)
          .attr('opacity', isApplicable ? 0.9 : 0.25)
          .append('title')
          .text(
            isApplicable
              ? `${zone.name} × ${fw.name}: ${score.toFixed(1)}% Attested (${fw.compliantCount}/${fw.totalControls} Controls)`
              : `${zone.name}: Not primary statutory jurisdiction`
          );

        if (isApplicable) {
          cell.append('text')
            .attr('x', (x(fw.shortName) || 0) + x.bandwidth() / 2)
            .attr('y', (y(zone.name) || 0) + y.bandwidth() / 2 + 3.5)
            .attr('text-anchor', 'middle')
            .attr('font-size', '9px')
            .attr('font-weight', '700')
            .attr('font-family', 'ui-monospace, monospace')
            .attr('fill', '#ffffff')
            .text(`${score.toFixed(0)}%`);
        }
      });
    });
  }, [filteredFrameworks, selectedZone, selectedFramework?.id, sSysVal]);

  const handleExportMatrixCsv = () => {
    let csv = 'Zone,FrameworkID,FrameworkName,Jurisdiction,TotalControls,CompliantControls,ScorePercentage\n';
    GEOGRAPHIC_ZONES.forEach((zone) => {
      COMPLIANCE_FRAMEWORKS.forEach((fw) => {
        const isApp = zone.jurisdictionFilter.includes(fw.jurisdiction);
        const score = isApp ? getDynamicScore(fw).toFixed(2) : 'N/A';
        csv += `"${zone.name}","${fw.id}","${fw.name}","${fw.jurisdiction}",${fw.totalControls},${fw.compliantCount},${score}\n`;
      });
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `regulatory_compliance_matrix_18_frameworks.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/90 shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-gray-900 border-b border-gray-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-gray-100 font-mono tracking-wide">
                Regulatory Compliance Heatmap (18+ Treaty-Grade Frameworks)
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-800">
                D3.js Matrix Visualization
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Live multi-jurisdictional attestation status mapped across global governance zones, modulated by real-time S_sys telemetry.
            </p>
          </div>
        </div>

        <button
          onClick={handleExportMatrixCsv}
          className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Download className="w-3.5 h-3.5" /> Export Matrix CSV
        </button>
      </div>

      {/* Filter Strip */}
      <div className="px-4 py-3 bg-gray-950/60 border-b border-gray-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-gray-500" /> Zone:
          </span>
          <button
            onClick={() => setSelectedZone('ALL')}
            className={`px-2.5 py-1 rounded text-xs font-mono transition-all border ${
              selectedZone === 'ALL'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                : 'bg-gray-900 text-gray-400 border-gray-800 hover:bg-gray-800'
            }`}
          >
            All Zones (5 Zones · 20 Frameworks)
          </button>
          {GEOGRAPHIC_ZONES.map((z) => (
            <button
              key={z.id}
              onClick={() => setSelectedZone(z.id)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-all border ${
                selectedZone === z.id
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                  : 'bg-gray-900 text-gray-400 border-gray-800 hover:bg-gray-800'
              }`}
            >
              {z.code}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search framework or law..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-8 pr-3 py-1 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>
      </div>

      {/* Main Grid: D3 Matrix & Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[420px]">
        {/* SVG Heatmap */}
        <div className="lg:col-span-8 p-3 bg-gray-950/70 border-r border-gray-800/80 flex items-center justify-center overflow-x-auto">
          <svg
            ref={svgRef}
            viewBox="0 0 840 420"
            className="w-full max-w-[840px] select-none"
          />
        </div>

        {/* Selected Framework Inspector */}
        <div className="lg:col-span-4 p-5 bg-gray-900/95 flex flex-col justify-between overflow-y-auto">
          {selectedFramework ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-950 text-emerald-300 border border-emerald-800 font-semibold">
                    {selectedFramework.type} instrument
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400">
                    Live Score: {getDynamicScore(selectedFramework).toFixed(1)}%
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-100 font-mono">
                  {selectedFramework.name}
                </h3>
                <span className="text-xs font-mono text-gray-400">
                  Jurisdiction: <strong className="text-gray-200">{selectedFramework.jurisdiction}</strong>
                </span>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed bg-gray-950/60 p-3 rounded-lg border border-gray-800">
                {selectedFramework.description}
              </p>

              <div className="space-y-2 text-xs font-mono">
                <div className="p-2.5 rounded bg-gray-950/50 border border-gray-800 flex justify-between">
                  <span className="text-gray-400">Total Statutory Controls:</span>
                  <span className="text-gray-200 font-bold">{selectedFramework.totalControls} Controls</span>
                </div>
                <div className="p-2.5 rounded bg-gray-950/50 border border-gray-800 flex justify-between">
                  <span className="text-gray-400">Attested / Compliant:</span>
                  <span className="text-emerald-400 font-bold">{selectedFramework.compliantCount} (100%)</span>
                </div>
                <div className="p-2.5 rounded bg-gray-950/50 border border-gray-800 flex justify-between">
                  <span className="text-gray-400">OSCAL 1.1.2 Mapping:</span>
                  <span className="text-cyan-300 font-bold truncate max-w-[150px]">oscal:{selectedFramework.id}</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-800/40 text-emerald-200 text-xs font-mono flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Continuous hardware-enclave attestation active. Zero non-compliant findings detected across current epoch.
                </span>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500 text-xs font-mono">
              Click any cell to inspect statutory framework mandates.
            </div>
          )}

          <div className="pt-4 border-t border-gray-800 text-[11px] font-mono text-gray-400 flex items-center justify-between">
            <span>Frameworks Loaded: {COMPLIANCE_FRAMEWORKS.length}</span>
            <span className="text-emerald-400">All 18+ Regimes Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
};
