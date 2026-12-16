import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { useGovernance } from '../../contexts/GovernanceContext';
import { ShieldCheck, AlertTriangle, Info, Sliders, RefreshCw, Globe, Scale } from 'lucide-react';

interface FairnessCell {
  attribute: string;
  category: 'Jurisdiction' | 'Gender' | 'Age' | 'Socioeconomic';
  modelOrEntity: string;
  ratio: number; // Disparate Impact Ratio (DIR), 1.0 is parity
  systemicCoupling: number; // Modulated by live S_sys
  sampleSize: number;
  biasDetected: boolean;
}

const GLOBAL_ENTITIES = [
  'EU High-Risk Cluster',
  'US Fed Interbank G-SIFI',
  'UK Prudential Mesh',
  'APAC Clearing Nodes',
  'Planetary Sovereign Core',
];

const FAIRNESS_DIMENSIONS = [
  { name: 'Cross-Border APAC Cohort', category: 'Jurisdiction' as const },
  { name: 'LATAM Emerging Sovereign', category: 'Jurisdiction' as const },
  { name: 'EU Tier-2 Region Intermediary', category: 'Jurisdiction' as const },
  { name: 'Sub-Saharan Micro-Sovereign', category: 'Jurisdiction' as const },
  { name: 'Protected Minority Cohort', category: 'Socioeconomic' as const },
  { name: 'Low Socioeconomic Quintile', category: 'Socioeconomic' as const },
  { name: 'Underrepresented Demographic', category: 'Gender' as const },
  { name: 'Senior Age Demographic (>65)', category: 'Age' as const },
];

export const FairnessHeatmap: React.FC = () => {
  const { liveRiskIndices } = useGovernance();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [threshold, setThreshold] = useState<number>(0.85); // 0.80 = EEOC 4/5ths, 0.90 = Strict EU AI Act
  const [hoveredCell, setHoveredCell] = useState<FairnessCell | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Extract live S_sys for systemic coupling modulation
  const sSysItem = liveRiskIndices.find((r) => r.id === 's_sys' || r.symbol === 'S_sys');
  const liveSSys = sSysItem ? sSysItem.currentValue : 0.0412;

  // Build grid data integrated with S_sys
  const data: FairnessCell[] = useMemo(() => {
    const list: FairnessCell[] = [];

    GLOBAL_ENTITIES.forEach((entity, eIdx) => {
      FAIRNESS_DIMENSIONS.forEach((dim, dIdx) => {
        // Base ratio around 0.88 - 0.98, perturbed slightly by live S_sys coupling
        const baseVariance = ((eIdx * 7 + dIdx * 13) % 17) / 100;
        const sSysPenalty = liveSSys * 0.45; // when S_sys spikes, systemic contagion lowers fairness parity
        const ratio = Math.max(0.68, Math.min(0.99, 0.94 - sSysPenalty + baseVariance - 0.05));

        list.push({
          attribute: dim.name,
          category: dim.category,
          modelOrEntity: entity,
          ratio: parseFloat(ratio.toFixed(3)),
          systemicCoupling: parseFloat((liveSSys * (1 + dIdx * 0.1)).toFixed(4)),
          sampleSize: 18500 + eIdx * 4200,
          biasDetected: ratio < threshold,
        });
      });
    });

    return list;
  }, [liveSSys, threshold]);

  const filteredDimensions = useMemo(() => {
    if (selectedCategory === 'ALL') return FAIRNESS_DIMENSIONS;
    return FAIRNESS_DIMENSIONS.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const margin = { top: 75, right: 30, bottom: 40, left: 210 };
    const width = 820 - margin.left - margin.right;
    const height = filteredDimensions.length * 44;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg.attr('viewBox', `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
      .attr('width', '100%')
      .attr('height', '100%');

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand().range([0, width]).domain(GLOBAL_ENTITIES).padding(0.08);
    const y = d3.scaleBand().range([0, height]).domain(filteredDimensions.map((a) => a.name)).padding(0.08);

    // Color Interpolator: Crimson (< threshold) -> Amber (borderline) -> Emerald (high parity)
    const colorScale = d3
      .scaleSequential()
      .domain([0.72, 0.98])
      .interpolator(d3.interpolateRgbBasis(['#dc2626', '#f59e0b', '#10b981', '#059669']));

    // X Axis
    g.append('g')
      .call(d3.axisTop(x).tickSize(0))
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10.5px')
      .attr('font-family', 'monospace')
      .attr('font-weight', '600')
      .attr('transform', 'rotate(-15)')
      .style('text-anchor', 'start');

    // Y Axis
    g.append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .selectAll('text')
      .attr('fill', '#cbd5e1')
      .attr('font-size', '11px')
      .attr('font-weight', '500');

    g.selectAll('.domain').remove();

    // Cells
    const filteredData = data.filter((d) =>
      selectedCategory === 'ALL' ? true : d.category === selectedCategory
    );

    const cells = g
      .selectAll('.fairness-cell')
      .data(filteredData)
      .enter()
      .append('g')
      .attr('class', 'fairness-cell')
      .style('cursor', 'pointer')
      .on('mouseenter', (_, d) => setHoveredCell(d))
      .on('mouseleave', () => setHoveredCell(null));

    cells
      .append('rect')
      .attr('x', (d) => x(d.modelOrEntity) || 0)
      .attr('y', (d) => y(d.attribute) || 0)
      .attr('width', x.bandwidth())
      .attr('height', y.bandwidth())
      .attr('rx', 5)
      .attr('ry', 5)
      .attr('fill', (d) => colorScale(d.ratio))
      .attr('stroke', (d) => (d.biasDetected ? '#ef4444' : '#1e293b'))
      .attr('stroke-width', (d) => (d.biasDetected ? 2 : 1))
      .attr('opacity', 0.92);

    cells
      .append('text')
      .attr('x', (d) => (x(d.modelOrEntity) || 0) + x.bandwidth() / 2)
      .attr('y', (d) => (y(d.attribute) || 0) + y.bandwidth() / 2 + 4)
      .attr('text-anchor', 'middle')
      .style('font-family', 'monospace')
      .style('font-size', '10px')
      .style('font-weight', '700')
      .style('fill', '#ffffff')
      .style('pointer-events', 'none')
      .text((d) => d.ratio.toFixed(2));
  }, [filteredDimensions, data, selectedCategory]);

  return (
    <div
      ref={containerRef}
      className="p-5 rounded-2xl bg-gray-900 border border-gray-800 space-y-4 shadow-xl text-gray-100"
    >
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-950/80 border border-purple-700/80 text-purple-400">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Global Fairness & Systemic Risk Heatmap
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-purple-950 border border-purple-800 text-[10px] font-mono text-purple-300">
                S_sys Integrated
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              D3.js visualization of Disparate Impact Ratio (DIR) across global jurisdictions and demographics, coupled to live S_sys telemetry.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-mono bg-gray-950 px-3 py-1.5 rounded-lg border border-gray-800">
            <Sliders className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-gray-400">Threshold:</span>
            <span className="text-white font-bold">{threshold.toFixed(2)}</span>
            <input
              type="range"
              min="0.75"
              max="0.95"
              step="0.01"
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
              className="w-20 accent-purple-500 cursor-pointer ml-1"
            />
          </div>

          <div className="flex bg-gray-950 p-1 rounded-lg border border-gray-800 text-xs font-mono">
            {['ALL', 'Jurisdiction', 'Socioeconomic'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-purple-950 text-purple-300 border border-purple-800 font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SVG CONTAINER */}
      <div className="bg-gray-950 rounded-xl p-3 border border-gray-800 overflow-x-auto">
        <svg ref={svgRef} className="w-full min-w-[700px] max-h-[420px]" />
      </div>

      {/* CELL DETAILS FOOTER */}
      {hoveredCell && (
        <div className="p-3 rounded-xl bg-gray-950/80 border border-purple-700/60 text-xs font-mono flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${hoveredCell.biasDetected ? 'bg-rose-500 animate-ping' : 'bg-emerald-400'}`}
            />
            <span className="font-bold text-white">{hoveredCell.modelOrEntity}</span>
            <span className="text-gray-500">×</span>
            <span className="text-purple-300 font-bold">{hoveredCell.attribute}</span>
          </div>
          <div className="flex items-center gap-4">
            <div>DIR: <span className="text-white font-bold">{hoveredCell.ratio}</span></div>
            <div>Coupled S_sys: <span className="text-cyan-400">{hoveredCell.systemicCoupling}</span></div>
            <div>Status: <span className={hoveredCell.biasDetected ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
              {hoveredCell.biasDetected ? 'BIAS DETECTED (Below threshold)' : 'COMPLIANT'}
            </span></div>
          </div>
        </div>
      )}
    </div>
  );
};
