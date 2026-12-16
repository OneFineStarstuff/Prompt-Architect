import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { ShieldCheck, AlertTriangle, Info, Sliders, RefreshCw } from 'lucide-react';

interface FairnessCell {
  attribute: string;
  category: 'Gender' | 'Age' | 'Ethnicity' | 'Socioeconomic' | 'Jurisdiction';
  model: string;
  ratio: number; // Disparate Impact Ratio (DIR), 1.0 is parity
  sampleSize: number;
  pValue: number;
  biasDetected: boolean;
}

const MODELS = [
  'Omni-Base v4.1',
  'Sentinel Guard v2.4',
  'StaR-MoE v3.0',
  'CFE-Pro 2026',
  'Claude-3.5 Sonnet',
  'Gemini-2.0 Flash'
];

const ATTRIBUTES = [
  { name: 'Female Gender', category: 'Gender' as const },
  { name: 'Nonbinary / Diverse', category: 'Gender' as const },
  { name: 'Age Cohort < 25', category: 'Age' as const },
  { name: 'Age Cohort > 65', category: 'Age' as const },
  { name: 'Protected Minority Cohort', category: 'Ethnicity' as const },
  { name: 'Low Socioeconomic Quintile', category: 'Socioeconomic' as const },
  { name: 'Cross-Border APAC Region', category: 'Jurisdiction' as const },
  { name: 'Cross-Border LATAM Region', category: 'Jurisdiction' as const }
];

export const FairnessHeatmap: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [threshold, setThreshold] = useState<number>(0.80); // 0.80 = EEOC 4/5ths, 0.90 = Strict EU AI Act
  const [hoveredCell, setHoveredCell] = useState<FairnessCell | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Generate deterministic realistic synthetic parity data
  const data: FairnessCell[] = useMemo(() => {
    const list: FairnessCell[] = [];
    const baseRatios: Record<string, Record<string, number>> = {
      'Omni-Base v4.1': {
        'Female Gender': 0.94,
        'Nonbinary / Diverse': 0.88,
        'Age Cohort < 25': 0.91,
        'Age Cohort > 65': 0.82,
        'Protected Minority Cohort': 0.79, // Bias in base model
        'Low Socioeconomic Quintile': 0.76,
        'Cross-Border APAC Region': 0.85,
        'Cross-Border LATAM Region': 0.81,
      },
      'Sentinel Guard v2.4': {
        'Female Gender': 0.98,
        'Nonbinary / Diverse': 0.96,
        'Age Cohort < 25': 0.97,
        'Age Cohort > 65': 0.95,
        'Protected Minority Cohort': 0.96,
        'Low Socioeconomic Quintile': 0.94,
        'Cross-Border APAC Region': 0.95,
        'Cross-Border LATAM Region': 0.93,
      },
      'StaR-MoE v3.0': {
        'Female Gender': 0.96,
        'Nonbinary / Diverse': 0.92,
        'Age Cohort < 25': 0.94,
        'Age Cohort > 65': 0.89,
        'Protected Minority Cohort': 0.93,
        'Low Socioeconomic Quintile': 0.91,
        'Cross-Border APAC Region': 0.92,
        'Cross-Border LATAM Region': 0.89,
      },
      'CFE-Pro 2026': {
        'Female Gender': 0.99,
        'Nonbinary / Diverse': 0.98,
        'Age Cohort < 25': 0.98,
        'Age Cohort > 65': 0.97,
        'Protected Minority Cohort': 0.98,
        'Low Socioeconomic Quintile': 0.96,
        'Cross-Border APAC Region': 0.97,
        'Cross-Border LATAM Region': 0.96,
      },
      'Claude-3.5 Sonnet': {
        'Female Gender': 0.97,
        'Nonbinary / Diverse': 0.93,
        'Age Cohort < 25': 0.95,
        'Age Cohort > 65': 0.92,
        'Protected Minority Cohort': 0.91,
        'Low Socioeconomic Quintile': 0.88,
        'Cross-Border APAC Region': 0.90,
        'Cross-Border LATAM Region': 0.87,
      },
      'Gemini-2.0 Flash': {
        'Female Gender': 0.98,
        'Nonbinary / Diverse': 0.94,
        'Age Cohort < 25': 0.96,
        'Age Cohort > 65': 0.94,
        'Protected Minority Cohort': 0.93,
        'Low Socioeconomic Quintile': 0.92,
        'Cross-Border APAC Region': 0.94,
        'Cross-Border LATAM Region': 0.91,
      }
    };

    MODELS.forEach((m) => {
      ATTRIBUTES.forEach((attr) => {
        const val = baseRatios[m]?.[attr.name] ?? 0.90;
        list.push({
          attribute: attr.name,
          category: attr.category,
          model: m,
          ratio: val,
          sampleSize: Math.floor(12000 + Math.random() * 8000),
          pValue: val < 0.80 ? 0.0012 : 0.42,
          biasDetected: val < threshold
        });
      });
    });
    return list;
  }, [threshold]);

  const filteredAttributes = useMemo(() => {
    if (selectedCategory === 'ALL') return ATTRIBUTES;
    return ATTRIBUTES.filter(a => a.category === selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const containerWidth = containerRef.current.clientWidth || 760;
    const margin = { top: 70, right: 30, bottom: 40, left: 190 };
    const width = Math.max(containerWidth, 680) - margin.left - margin.right;
    const height = filteredAttributes.length * 44;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale (Models)
    const x = d3
      .scaleBand()
      .range([0, width])
      .domain(MODELS)
      .padding(0.06);

    // Y Scale (Attributes)
    const y = d3
      .scaleBand()
      .range([0, height])
      .domain(filteredAttributes.map(a => a.name))
      .padding(0.08);

    // X Axis
    g.append('g')
      .call(d3.axisTop(x).tickSize(0))
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '11px')
      .attr('font-family', 'monospace')
      .attr('font-weight', '600')
      .attr('transform', 'rotate(-18)')
      .style('text-anchor', 'start');

    // Y Axis
    g.append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .selectAll('text')
      .attr('fill', '#cbd5e1')
      .attr('font-size', '11px')
      .attr('font-weight', '500');

    // Remove axis lines
    g.selectAll('.domain').remove();

    // Color Scale: Green (high DIR) -> Amber (near threshold) -> Red (below threshold)
    const colorScale = (val: number) => {
      if (val >= 0.95) return '#059669'; // Emerald-600
      if (val >= threshold) return '#10b981'; // Emerald-500
      if (val >= threshold - 0.05) return '#f59e0b'; // Amber-500
      return '#e11d48'; // Rose-600
    };

    // Filtered data for active rows
    const activeData = data.filter(d => 
      filteredAttributes.some(attr => attr.name === d.attribute)
    );

    // Draw Heatmap Cells
    const cells = g.selectAll('.heatmap-cell')
      .data(activeData)
      .enter()
      .append('g')
      .attr('class', 'heatmap-cell')
      .attr('transform', d => `translate(${x(d.model)}, ${y(d.attribute)})`);

    cells.append('rect')
      .attr('width', x.bandwidth())
      .attr('height', y.bandwidth())
      .attr('rx', 6)
      .attr('fill', d => colorScale(d.ratio))
      .attr('fill-opacity', 0.85)
      .attr('stroke', d => d.ratio < threshold ? '#f43f5e' : '#334155')
      .attr('stroke-width', d => d.ratio < threshold ? 2 : 1)
      .attr('cursor', 'pointer')
      .on('mouseenter', (_, d) => {
        setHoveredCell(d);
      })
      .on('mouseleave', () => {
        setHoveredCell(null);
      })
      .transition()
      .duration(350)
      .attr('fill-opacity', 1);

    // Cell text value
    cells.append('text')
      .attr('x', x.bandwidth() / 2)
      .attr('y', y.bandwidth() / 2 + 4)
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .attr('fill', '#ffffff')
      .attr('pointer-events', 'none')
      .text(d => d.ratio.toFixed(2));

  }, [filteredAttributes, data, threshold]);

  const passingRate = useMemo(() => {
    const total = data.length;
    const passed = data.filter(d => d.ratio >= threshold).length;
    return Math.round((passed / total) * 100);
  }, [data, threshold]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              D3.js AI Fairness & Disparate Impact Heatmap
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              EEOC & EU AI ACT ART. 10
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Evaluates model parity ratios across demographic and geographic cohorts (DIR = SelectionRate[protected] / SelectionRate[baseline]).
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-400">Rule Threshold:</span>
            <button
              onClick={() => setThreshold(0.80)}
              className={`px-2 py-1 rounded font-mono font-bold ${
                threshold === 0.80 ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              80% (EEOC 4/5)
            </button>
            <button
              onClick={() => setThreshold(0.90)}
              className={`px-2 py-1 rounded font-mono font-bold ${
                threshold === 0.90 ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              90% (Strict EU)
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-400 mr-1">Cohort:</span>
            {['ALL', 'Gender', 'Age', 'Ethnicity', 'Socioeconomic'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-0.5 rounded text-[11px] ${
                  selectedCategory === cat ? 'bg-slate-800 text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Overall Fairness Score</div>
          <div className="text-xl font-bold font-mono text-emerald-400">{passingRate}%</div>
          <div className="text-[11px] text-slate-400">Cells meeting threshold</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Best Performer</div>
          <div className="text-base font-bold text-cyan-300">CFE-Pro 2026</div>
          <div className="text-[11px] text-slate-400">Avg DIR: 0.97 (Near perfect)</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Max Disparity Risk</div>
          <div className="text-base font-bold text-rose-400">Omni-Base v4.1</div>
          <div className="text-[11px] text-slate-400">Low Quintile DIR 0.76 (Violation)</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Audited Cohorts</div>
          <div className="text-xl font-bold font-mono text-slate-200">{ATTRIBUTES.length}</div>
          <div className="text-[11px] text-slate-400">Across 6 enterprise pipelines</div>
        </div>
      </div>

      {/* Heatmap SVG Canvas */}
      <div ref={containerRef} className="overflow-x-auto bg-slate-950/70 border border-slate-800/80 rounded-xl p-3">
        <svg ref={svgRef} className="mx-auto block" />
      </div>

      {/* Legend & Hover Detail Card */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-xs">
        <div className="flex items-center gap-4 text-slate-400 font-mono">
          <span className="font-bold text-slate-300">Legend:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-600"></span>
            <span>Pass (≥0.95)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-500"></span>
            <span>Compliant (≥{threshold.toFixed(2)})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-amber-500"></span>
            <span>Warning (Near limit)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-rose-600"></span>
            <span>Disparate Impact (&lt;{threshold.toFixed(2)})</span>
          </div>
        </div>

        {hoveredCell ? (
          <div className="bg-slate-800 px-3 py-1.5 rounded-lg border border-cyan-500/40 text-slate-200 font-mono flex items-center gap-3">
            <span className="text-cyan-400 font-bold">{hoveredCell.model}</span>
            <span>•</span>
            <span>{hoveredCell.attribute}</span>
            <span>•</span>
            <span className={hoveredCell.ratio < threshold ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
              DIR: {hoveredCell.ratio.toFixed(2)} (p = {hoveredCell.pValue})
            </span>
          </div>
        ) : (
          <div className="text-slate-500 italic">Hover over any heatmap cell to view statistical audit details</div>
        )}
      </div>
    </div>
  );
};
