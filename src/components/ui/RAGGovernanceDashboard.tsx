import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { Database, FileSearch, Sparkles, ShieldCheck, AlertCircle, ArrowUpRight } from 'lucide-react';

interface PartitionMetric {
  partition: string;
  category: string;
  docCount: number;
  freshnessScore: number; // 0-100%
  citationFaithfulness: number; // 0-100%
  hallucinationRisk: number; // 0-100% (lower is better)
  contextDensity: number; // 0-100%
  vectorDriftCosine: number; // 0-1
}

const PARTITION_DATA: PartitionMetric[] = [
  {
    partition: 'Treasury & Liquidity Desk',
    category: 'Finance',
    docCount: 14200,
    freshnessScore: 98,
    citationFaithfulness: 96,
    hallucinationRisk: 2.1,
    contextDensity: 94,
    vectorDriftCosine: 0.012,
  },
  {
    partition: 'Credit & Basel IV Mandates',
    category: 'Regulatory',
    docCount: 8900,
    freshnessScore: 99,
    citationFaithfulness: 98,
    hallucinationRisk: 1.4,
    contextDensity: 97,
    vectorDriftCosine: 0.008,
  },
  {
    partition: 'Algorithmic Execution Models',
    category: 'Trading',
    docCount: 22400,
    freshnessScore: 95,
    citationFaithfulness: 92,
    hallucinationRisk: 4.8,
    contextDensity: 89,
    vectorDriftCosine: 0.035,
  },
  {
    partition: 'GDPR / NIS2 / DORA Policies',
    category: 'Legal',
    docCount: 6500,
    freshnessScore: 100,
    citationFaithfulness: 99,
    hallucinationRisk: 0.8,
    contextDensity: 98,
    vectorDriftCosine: 0.004,
  },
  {
    partition: 'HR & Personnel Records',
    category: 'Internal',
    docCount: 11000,
    freshnessScore: 91,
    citationFaithfulness: 89,
    hallucinationRisk: 7.2,
    contextDensity: 82,
    vectorDriftCosine: 0.052,
  },
  {
    partition: 'Core Governance Ledger Docs',
    category: 'Architecture',
    docCount: 34100,
    freshnessScore: 99,
    citationFaithfulness: 99,
    hallucinationRisk: 0.5,
    contextDensity: 99,
    vectorDriftCosine: 0.002,
  },
];

const METRIC_COLUMNS = [
  { key: 'freshnessScore', label: 'Vector Freshness', unit: '%', isNegative: false },
  { key: 'citationFaithfulness', label: 'Citation Faithfulness', unit: '%', isNegative: false },
  { key: 'hallucinationRisk', label: 'Hallucination Risk', unit: '%', isNegative: true },
  { key: 'contextDensity', label: 'Context Density', unit: '%', isNegative: false },
];

export const RAGGovernanceDashboard: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedPartition, setSelectedPartition] = useState<PartitionMetric | null>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const containerWidth = containerRef.current.clientWidth || 740;
    const margin = { top: 40, right: 30, bottom: 20, left: 220 };
    const width = containerWidth - margin.left - margin.right;
    const height = PARTITION_DATA.length * 48;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale (Metrics)
    const x = d3
      .scaleBand()
      .domain(METRIC_COLUMNS.map((m) => m.label))
      .range([0, width])
      .padding(0.08);

    // Y Scale (Partitions)
    const y = d3
      .scaleBand()
      .domain(PARTITION_DATA.map((p) => p.partition))
      .range([0, height])
      .padding(0.1);

    // X Axis
    g.append('g')
      .call(d3.axisTop(x).tickSize(0))
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '11px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold');

    // Y Axis
    g.append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .selectAll('text')
      .attr('fill', '#f1f5f9')
      .attr('font-size', '11px')
      .attr('font-weight', '500');

    g.selectAll('.domain').remove();

    // Render Heatmap Matrix
    PARTITION_DATA.forEach((part) => {
      METRIC_COLUMNS.forEach((col) => {
        const rawVal = (part as any)[col.key] as number;
        const xPos = x(col.label) ?? 0;
        const yPos = y(part.partition) ?? 0;

        // Color calculation
        let cellColor = '#10b981';
        if (col.isNegative) {
          // Lower is better (Hallucination risk)
          if (rawVal < 2.0) cellColor = '#059669'; // Emerald
          else if (rawVal < 5.0) cellColor = '#f59e0b'; // Amber
          else cellColor = '#e11d48'; // Red
        } else {
          // Higher is better
          if (rawVal >= 95) cellColor = '#059669';
          else if (rawVal >= 88) cellColor = '#10b981';
          else if (rawVal >= 80) cellColor = '#f59e0b';
          else cellColor = '#e11d48';
        }

        const cell = g.append('g').attr('transform', `translate(${xPos}, ${yPos})`);

        cell
          .append('rect')
          .attr('width', x.bandwidth())
          .attr('height', y.bandwidth())
          .attr('rx', 6)
          .attr('fill', cellColor)
          .attr('fill-opacity', 0.85)
          .attr('stroke', '#334155')
          .attr('stroke-width', 1)
          .attr('cursor', 'pointer')
          .on('click', () => setSelectedPartition(part))
          .on('mouseenter', function () {
            d3.select(this).attr('fill-opacity', 1).attr('stroke', '#38bdf8').attr('stroke-width', 2);
          })
          .on('mouseleave', function () {
            d3.select(this).attr('fill-opacity', 0.85).attr('stroke', '#334155').attr('stroke-width', 1);
          });

        cell
          .append('text')
          .attr('x', x.bandwidth() / 2)
          .attr('y', y.bandwidth() / 2 + 4)
          .attr('text-anchor', 'middle')
          .attr('fill', '#ffffff')
          .attr('font-size', '11px')
          .attr('font-family', 'monospace')
          .attr('font-weight', 'bold')
          .attr('pointer-events', 'none')
          .text(`${rawVal}${col.unit}`);
      });
    });
  }, []);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-400" />
              D3.js RAG Governance & Retrieval Fidelity Heatmap
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/10 text-purple-400 border border-purple-500/30">
              VECTOR CORPUS HEALTH
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time telemetry across enterprise vector spaces measuring citation ground truth and hallucination probability.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span>Active Vectors:</span>
          <span className="text-cyan-400 font-bold">97,100 embeddings</span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div ref={containerRef} className="overflow-x-auto bg-slate-950/70 border border-slate-800/80 rounded-xl p-4">
        <svg ref={svgRef} className="w-full" />
      </div>

      {/* Detail or Audit Modal / Panel */}
      {selectedPartition && (
        <div className="bg-slate-950 p-4 rounded-xl border border-purple-500/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="text-xs font-mono text-purple-400 uppercase tracking-wider font-bold">
              Selected Partition: {selectedPartition.partition}
            </div>
            <div className="text-sm font-semibold text-slate-200 mt-0.5">
              Category: {selectedPartition.category} • Total Indexed Embeddings: {selectedPartition.docCount.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Cosine Drift: <span className="font-mono text-emerald-400">{selectedPartition.vectorDriftCosine}</span> (Nominal threshold &lt; 0.05)
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedPartition(null)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
