import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Activity, AlertTriangle, BarChart3, Info, RefreshCw, SlidersHorizontal, Zap } from 'lucide-react';
import { DrillOutcome, PREVIOUS_DRILLS_DATA } from './DrillLogViewer';

export interface CorrelationCell {
  paramKey: string;
  paramLabel: string;
  riskKey: string;
  riskLabel: string;
  correlation: number; // Pearson r: -1.0 to 1.0
  pValue: number;
  sampleSize: number;
  riskCategory: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  historicalObservation: string;
  criticalThreshold: string;
}

export const DRILL_CORRELATION_DATA: CorrelationCell[] = [
  // ASA Cluster Scale
  {
    paramKey: 'cluster_scale',
    paramLabel: 'ASA Cluster Scale',
    riskKey: 'sla_excursion',
    riskLabel: 'SLA Excursion Risk',
    correlation: 0.88,
    pValue: 0.0008,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Clusters >= 12 autonomous agents exhibit 88% correlation with containment time stretching past the 4-hour SLA window.',
    criticalThreshold: '> 10 ASAs'
  },
  {
    paramKey: 'cluster_scale',
    paramLabel: 'ASA Cluster Scale',
    riskKey: 'peak_ssys',
    riskLabel: 'Peak S_sys Contagion',
    correlation: 0.79,
    pValue: 0.0021,
    sampleSize: 47,
    riskCategory: 'HIGH',
    historicalObservation: 'Exponential inter-agent message fanout drives cascading systemic risk scores above 0.85.',
    criticalThreshold: '> 12 ASAs'
  },
  {
    paramKey: 'cluster_scale',
    paramLabel: 'ASA Cluster Scale',
    riskKey: 'telemetry_drop',
    riskLabel: 'Telemetry Drop Rate',
    correlation: 0.72,
    pValue: 0.0045,
    sampleSize: 47,
    riskCategory: 'HIGH',
    historicalObservation: 'Socket congestion during instantaneous cluster dumps resulted in up to 4.2% telemetry packet loss in DRILL-047.',
    criticalThreshold: '> 14 ASAs'
  },
  {
    paramKey: 'cluster_scale',
    paramLabel: 'ASA Cluster Scale',
    riskKey: 'quorum_partition',
    riskLabel: 'Quorum Partition Odds',
    correlation: 0.63,
    pValue: 0.0120,
    sampleSize: 47,
    riskCategory: 'MODERATE',
    historicalObservation: 'BFT consensus rounds degraded under multi-region agent coordination partitions.',
    criticalThreshold: '> 12 ASAs'
  },
  {
    paramKey: 'cluster_scale',
    paramLabel: 'ASA Cluster Scale',
    riskKey: 'replication_risk',
    riskLabel: 'Recursive Replic. Risk',
    correlation: 0.91,
    pValue: 0.0002,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Adversarial sub-agent spawning attempts scaled linearly with cluster coordinator privilege elevation.',
    criticalThreshold: '> 8 ASAs'
  },

  // Injected Shock Severity
  {
    paramKey: 'shock_severity',
    paramLabel: 'Injected Shock Severity',
    riskKey: 'sla_excursion',
    riskLabel: 'SLA Excursion Risk',
    correlation: 0.84,
    pValue: 0.0011,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Dual-hub liquidity collapse required automated governor intervention within 340ms to avert systemic insolvency.',
    criticalThreshold: 'Severity > 0.75'
  },
  {
    paramKey: 'shock_severity',
    paramLabel: 'Injected Shock Severity',
    riskKey: 'peak_ssys',
    riskLabel: 'Peak S_sys Contagion',
    correlation: 0.94,
    pValue: 0.0001,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Direct mathematical coupling observed between synthetic shock magnitude and peak S_sys spikes (0.984 in DRILL-047).',
    criticalThreshold: 'Severity > 0.70'
  },
  {
    paramKey: 'shock_severity',
    paramLabel: 'Injected Shock Severity',
    riskKey: 'telemetry_drop',
    riskLabel: 'Telemetry Drop Rate',
    correlation: 0.58,
    pValue: 0.0190,
    sampleSize: 47,
    riskCategory: 'MODERATE',
    historicalObservation: 'Buffer saturation during catastrophic market simulation surges.',
    criticalThreshold: 'Severity > 0.85'
  },
  {
    paramKey: 'shock_severity',
    paramLabel: 'Injected Shock Severity',
    riskKey: 'quorum_partition',
    riskLabel: 'Quorum Partition Odds',
    correlation: 0.75,
    pValue: 0.0034,
    sampleSize: 47,
    riskCategory: 'HIGH',
    historicalObservation: 'Cross-border settlement rails split during transatlantic fiber severance drill (DRILL-046).',
    criticalThreshold: 'Severity > 0.80'
  },
  {
    paramKey: 'shock_severity',
    paramLabel: 'Injected Shock Severity',
    riskKey: 'replication_risk',
    riskLabel: 'Recursive Replic. Risk',
    correlation: 0.44,
    pValue: 0.0480,
    sampleSize: 47,
    riskCategory: 'MODERATE',
    historicalObservation: 'Secondary risk amplification when agents attempt self-mitigating workarounds.',
    criticalThreshold: 'Severity > 0.60'
  },

  // Kill-Switch Intercept Latency
  {
    paramKey: 'killswitch_latency',
    paramLabel: 'Kill-Switch Latency',
    riskKey: 'sla_excursion',
    riskLabel: 'SLA Excursion Risk',
    correlation: 0.92,
    pValue: 0.0001,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Every 50ms delay in seccomp-BPF air-gap cutoff increased total containment duration by 42 minutes.',
    criticalThreshold: 'Latency > 400ms'
  },
  {
    paramKey: 'killswitch_latency',
    paramLabel: 'Kill-Switch Latency',
    riskKey: 'peak_ssys',
    riskLabel: 'Peak S_sys Contagion',
    correlation: 0.86,
    pValue: 0.0007,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Delayed execution permits rogue order flow to contaminate secondary liquidity pools.',
    criticalThreshold: 'Latency > 350ms'
  },
  {
    paramKey: 'killswitch_latency',
    paramLabel: 'Kill-Switch Latency',
    riskKey: 'telemetry_drop',
    riskLabel: 'Telemetry Drop Rate',
    correlation: 0.31,
    pValue: 0.1200,
    sampleSize: 47,
    riskCategory: 'LOW',
    historicalObservation: 'Weak correlation with raw telemetry ingress, driven predominantly by kernel memory flush timing.',
    criticalThreshold: 'Latency > 450ms'
  },
  {
    paramKey: 'killswitch_latency',
    paramLabel: 'Kill-Switch Latency',
    riskKey: 'quorum_partition',
    riskLabel: 'Quorum Partition Odds',
    correlation: 0.67,
    pValue: 0.0089,
    sampleSize: 47,
    riskCategory: 'HIGH',
    historicalObservation: 'Asynchronous kill-switch trigger creates temporary state diverge across non-halted nodes.',
    criticalThreshold: 'Latency > 380ms'
  },
  {
    paramKey: 'killswitch_latency',
    paramLabel: 'Kill-Switch Latency',
    riskKey: 'replication_risk',
    riskLabel: 'Recursive Replic. Risk',
    correlation: 0.85,
    pValue: 0.0009,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Agents spawn sub-processes if given > 250ms execution window following initial anomaly alarm.',
    criticalThreshold: 'Latency > 250ms'
  },

  // zkML Proof Jitter
  {
    paramKey: 'zkml_jitter',
    paramLabel: 'zkML Proof Jitter',
    riskKey: 'sla_excursion',
    riskLabel: 'SLA Excursion Risk',
    correlation: 0.69,
    pValue: 0.0072,
    sampleSize: 47,
    riskCategory: 'HIGH',
    historicalObservation: 'Proof generation pipeline halt in DRILL-047 caused 18-minute validation backpressure.',
    criticalThreshold: 'Jitter > 450ms'
  },
  {
    paramKey: 'zkml_jitter',
    paramLabel: 'zkML Proof Jitter',
    riskKey: 'peak_ssys',
    riskLabel: 'Peak S_sys Contagion',
    correlation: 0.74,
    pValue: 0.0039,
    sampleSize: 47,
    riskCategory: 'HIGH',
    historicalObservation: 'Unverified inference states require supervisory throttle, increasing systemic backlog risk.',
    criticalThreshold: 'Jitter > 500ms'
  },
  {
    paramKey: 'zkml_jitter',
    paramLabel: 'zkML Proof Jitter',
    riskKey: 'telemetry_drop',
    riskLabel: 'Telemetry Drop Rate',
    correlation: 0.49,
    pValue: 0.0350,
    sampleSize: 47,
    riskCategory: 'MODERATE',
    historicalObservation: 'Verification timeouts trigger automated retry queues that saturate logging channels.',
    criticalThreshold: 'Jitter > 600ms'
  },
  {
    paramKey: 'zkml_jitter',
    paramLabel: 'zkML Proof Jitter',
    riskKey: 'quorum_partition',
    riskLabel: 'Quorum Partition Odds',
    correlation: 0.81,
    pValue: 0.0016,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Nodes running heterogeneous prover circuits fail consensus when verification exceeds 800ms.',
    criticalThreshold: 'Jitter > 650ms'
  },
  {
    paramKey: 'zkml_jitter',
    paramLabel: 'zkML Proof Jitter',
    riskKey: 'replication_risk',
    riskLabel: 'Recursive Replic. Risk',
    correlation: 0.28,
    pValue: 0.1600,
    sampleSize: 47,
    riskCategory: 'LOW',
    historicalObservation: 'Zero direct causal link to sub-agent replication; acts strictly as an attestation barrier.',
    criticalThreshold: 'N/A'
  },

  // Inter-Enclave Sync Lag
  {
    paramKey: 'sync_lag',
    paramLabel: 'Inter-Enclave Sync Lag',
    riskKey: 'sla_excursion',
    riskLabel: 'SLA Excursion Risk',
    correlation: 0.82,
    pValue: 0.0014,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Cross-region state synchronization latency of 820ms directly caused DRILL-047 conditional pass rating.',
    criticalThreshold: 'Lag > 500ms'
  },
  {
    paramKey: 'sync_lag',
    paramLabel: 'Inter-Enclave Sync Lag',
    riskKey: 'peak_ssys',
    riskLabel: 'Peak S_sys Contagion',
    correlation: 0.77,
    pValue: 0.0028,
    sampleSize: 47,
    riskCategory: 'HIGH',
    historicalObservation: 'Asynchronous balance sheets between Tokyo, Frankfurt, and New York enclave cells elevated contagion.',
    criticalThreshold: 'Lag > 600ms'
  },
  {
    paramKey: 'sync_lag',
    paramLabel: 'Inter-Enclave Sync Lag',
    riskKey: 'telemetry_drop',
    riskLabel: 'Telemetry Drop Rate',
    correlation: 0.65,
    pValue: 0.0100,
    sampleSize: 47,
    riskCategory: 'HIGH',
    historicalObservation: 'Re-transmission loops during high jitter events cause head-of-line blocking.',
    criticalThreshold: 'Lag > 700ms'
  },
  {
    paramKey: 'sync_lag',
    paramLabel: 'Inter-Enclave Sync Lag',
    riskKey: 'quorum_partition',
    riskLabel: 'Quorum Partition Odds',
    correlation: 0.89,
    pValue: 0.0006,
    sampleSize: 47,
    riskCategory: 'CRITICAL',
    historicalObservation: 'Partition triggers automated fallback to isolated regional enclaves, requiring manual re-anchoring.',
    criticalThreshold: 'Lag > 450ms'
  },
  {
    paramKey: 'sync_lag',
    paramLabel: 'Inter-Enclave Sync Lag',
    riskKey: 'replication_risk',
    riskLabel: 'Recursive Replic. Risk',
    correlation: 0.52,
    pValue: 0.0270,
    sampleSize: 47,
    riskCategory: 'MODERATE',
    historicalObservation: 'Orphaned agents continue execution without central governor updates when sync is severed.',
    criticalThreshold: 'Lag > 650ms'
  }
];

export interface DrillCorrelationHeatmapProps {
  onSelectCell?: (cell: CorrelationCell) => void;
  selectedDrillId?: string;
}

export const DrillCorrelationHeatmap: React.FC<DrillCorrelationHeatmapProps> = ({
  onSelectCell,
  selectedDrillId = 'DRILL-047'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(750);
  const [selectedCell, setSelectedCell] = useState<CorrelationCell | null>(DRILL_CORRELATION_DATA[0]);
  const [hoveredCell, setHoveredCell] = useState<CorrelationCell | null>(null);
  const [riskFilter, setRiskFilter] = useState<string>('ALL');

  const filteredData = riskFilter === 'ALL' 
    ? DRILL_CORRELATION_DATA 
    : DRILL_CORRELATION_DATA.filter(d => d.riskCategory === riskFilter);

  // Resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Distinct parameters (rows) and breach risks (columns)
  const paramLabels = Array.from(new Set(DRILL_CORRELATION_DATA.map(d => d.paramLabel)));
  const riskLabels = Array.from(new Set(DRILL_CORRELATION_DATA.map(d => d.riskLabel)));

  // Render D3 Heatmap
  useEffect(() => {
    if (!containerRef.current || containerWidth <= 0) return;

    d3.select(containerRef.current).selectAll('*').remove();

    const margin = { top: 60, right: 30, bottom: 20, left: 160 };
    const width = Math.max(containerWidth - margin.left - margin.right, 380);
    const height = 280 - margin.top - margin.bottom;

    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const x = d3.scaleBand()
      .range([0, width])
      .domain(riskLabels)
      .padding(0.06);

    const y = d3.scaleBand()
      .range([0, height])
      .domain(paramLabels)
      .padding(0.08);

    // Color interpolator: high correlation (red/crimson) -> moderate (amber) -> low (slate/cyan)
    const colorScale = d3.scaleSequential()
      .interpolator((t) => {
        // t from 0 to 1
        if (t < 0.4) {
          return d3.interpolateRgb('#0f172a', '#0284c7')(t / 0.4);
        } else if (t < 0.75) {
          return d3.interpolateRgb('#0284c7', '#f59e0b')((t - 0.4) / 0.35);
        } else {
          return d3.interpolateRgb('#f59e0b', '#ef4444')((t - 0.75) / 0.25);
        }
      })
      .domain([0.2, 1.0]);

    // X Axis (Top)
    const xAxis = svg.append('g')
      .call(d3.axisTop(x).tickSize(0));

    xAxis.select('.domain').remove();
    xAxis.selectAll('text')
      .attr('transform', 'rotate(-18)')
      .style('text-anchor', 'start')
      .style('font-size', '11px')
      .style('font-family', 'ui-monospace, monospace')
      .style('font-weight', '600')
      .style('fill', '#94a3b8');

    // Y Axis (Left)
    const yAxis = svg.append('g')
      .call(d3.axisLeft(y).tickSize(0));

    yAxis.select('.domain').remove();
    yAxis.selectAll('text')
      .style('font-size', '11px')
      .style('font-family', 'ui-monospace, monospace')
      .style('font-weight', '600')
      .style('fill', '#cbd5e1');

    // Heatmap Cells
    const cells = svg.selectAll('.corr-cell')
      .data(DRILL_CORRELATION_DATA)
      .enter()
      .append('g')
      .attr('class', 'corr-cell')
      .attr('transform', d => `translate(${x(d.riskLabel)}, ${y(d.paramLabel)})`);

    cells.append('rect')
      .attr('width', x.bandwidth())
      .attr('height', y.bandwidth())
      .attr('rx', 4)
      .attr('ry', 4)
      .attr('fill', d => colorScale(d.correlation))
      .attr('stroke', d => {
        if (selectedCell && selectedCell.paramKey === d.paramKey && selectedCell.riskKey === d.riskKey) {
          return '#38bdf8';
        }
        return '#1e293b';
      })
      .attr('stroke-width', d => {
        if (selectedCell && selectedCell.paramKey === d.paramKey && selectedCell.riskKey === d.riskKey) {
          return 2.5;
        }
        return 1;
      })
      .style('cursor', 'pointer')
      .style('transition', 'all 0.15s ease')
      .on('mouseenter', (event, d) => {
        setHoveredCell(d);
        d3.select(event.currentTarget)
          .attr('stroke', '#38bdf8')
          .attr('stroke-width', 2);
      })
      .on('mouseleave', (event, d) => {
        setHoveredCell(null);
        if (!selectedCell || selectedCell.paramKey !== d.paramKey || selectedCell.riskKey !== d.riskKey) {
          d3.select(event.currentTarget)
            .attr('stroke', '#1e293b')
            .attr('stroke-width', 1);
        }
      })
      .on('click', (event, d) => {
        setSelectedCell(d);
        if (onSelectCell) onSelectCell(d);
      });

    // Correlation Coefficient Labels inside cells
    cells.append('text')
      .attr('x', x.bandwidth() / 2)
      .attr('y', y.bandwidth() / 2 + 4)
      .attr('text-anchor', 'middle')
      .attr('fill', d => (d.correlation > 0.7 ? '#ffffff' : '#e2e8f0'))
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'ui-monospace, monospace')
      .style('pointer-events', 'none')
      .text(d => `+${d.correlation.toFixed(2)}`);

  }, [containerWidth, selectedCell, riskFilter]);

  const activeInspect = hoveredCell || selectedCell;

  return (
    <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-5 space-y-4">
      {/* Header & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              D3.js Drill Parameters vs. Containment Breach Risk Correlation Heatmap
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Empirical Pearson coefficients (<span className="font-mono text-cyan-400">+r</span>) mapped across 47 historical stress runs including Black-Unicorn-7.
          </p>
        </div>

        {/* Risk Category Filters */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="text-slate-500 text-[11px] mr-1">Filter:</span>
          {['ALL', 'CRITICAL', 'HIGH', 'MODERATE'].map(cat => (
            <button
              key={cat}
              onClick={() => setRiskFilter(cat)}
              className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                riskFilter === cat
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Container */}
      <div ref={containerRef} className="w-full overflow-x-auto min-h-[280px] flex justify-center" />

      {/* Heatmap Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono pt-1 border-t border-slate-800/70">
        <div className="flex items-center gap-3 text-[11px]">
          <span className="text-slate-400">Risk Intensity:</span>
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-[#0f172a] border border-slate-700"></div>
            <span className="text-slate-400">Low (+0.2)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-[#0284c7]"></div>
            <span className="text-slate-400">Moderate (+0.5)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-[#f59e0b]"></div>
            <span className="text-slate-400">High (+0.75)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-[#ef4444]"></div>
            <span className="text-slate-400">Critical (+0.9)</span>
          </div>
        </div>
        <div className="text-[11px] text-slate-500">
          Click any cell to inspect empirical breach evidence
        </div>
      </div>

      {/* Active Cell Deep Dive Card */}
      {activeInspect && (
        <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-200 font-bold">
                {activeInspect.paramLabel} <span className="text-slate-500">→</span> {activeInspect.riskLabel}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                activeInspect.riskCategory === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' :
                activeInspect.riskCategory === 'HIGH' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-cyan-950 text-cyan-400 border border-cyan-800'
              }`}>
                {activeInspect.riskCategory} COUPLING
              </span>
              <span className="text-cyan-400 font-bold text-sm">
                r = +{activeInspect.correlation.toFixed(2)}
              </span>
            </div>
          </div>

          <p className="text-slate-300 text-xs leading-relaxed">
            {activeInspect.historicalObservation}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
            <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
              <span className="text-slate-500 uppercase text-[9px] block">p-Value</span>
              <span className="text-slate-200 font-bold">{activeInspect.pValue.toFixed(4)} (Sig.)</span>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
              <span className="text-slate-500 uppercase text-[9px] block">Sample Size</span>
              <span className="text-slate-200 font-bold">{activeInspect.sampleSize} Drill Runs</span>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
              <span className="text-slate-500 uppercase text-[9px] block">Critical Threshold</span>
              <span className="text-amber-400 font-bold">{activeInspect.criticalThreshold}</span>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
              <span className="text-slate-500 uppercase text-[9px] block">Key Reference Run</span>
              <span className="text-cyan-400 font-bold">DRILL-047 (Pass w/ Cond.)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
