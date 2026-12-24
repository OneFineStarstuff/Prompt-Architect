import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Grid3X3, ShieldCheck, AlertTriangle, ShieldAlert, ArrowRight, X, SlidersHorizontal } from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

interface ControlDomainRow {
  id: string;
  label: string;
  shortCode: string;
  linkedIndexId: string;
  baselineCoverage: Record<string, number>;
  evidenceNote: string;
}

const FRAMEWORKS = ['EU AI Act', 'DORA', 'NIST AI RMF', 'ISO 42001', 'SEC 17a-4', 'Fed SR 11-7'] as const;

const CONTROL_DOMAINS: ControlDomainRow[] = [
  {
    id: 'cd-01',
    label: 'Safety & Alignment',
    shortCode: 'GIEN-CD-01',
    linkedIndexId: 'a_sri',
    baselineCoverage: {
      'EU AI Act': 94,
      DORA: 88,
      'NIST AI RMF': 96,
      'ISO 42001': 93,
      'SEC 17a-4': 86,
      'Fed SR 11-7': 91,
    },
    evidenceNote: 'Pre-deployment AI compliance review gates, negative constraints, and golden evaluation suites.',
  },
  {
    id: 'cd-02',
    label: 'Systemic Coupling',
    shortCode: 'GIEN-CD-02',
    linkedIndexId: 's_sys',
    baselineCoverage: {
      'EU AI Act': 89,
      DORA: 93,
      'NIST AI RMF': 90,
      'ISO 42001': 84,
      'SEC 17a-4': 82,
      'Fed SR 11-7': 95,
    },
    evidenceNote: 'Live cross-agent coupling S_sys telemetry and Monte Carlo stress test bounds.',
  },
  {
    id: 'cd-04',
    label: 'Catastrophic Containment',
    shortCode: 'GIEN-CD-04',
    linkedIndexId: 'p_doom',
    baselineCoverage: {
      'EU AI Act': 92,
      DORA: 85,
      'NIST AI RMF': 94,
      'ISO 42001': 88,
      'SEC 17a-4': 79,
      'Fed SR 11-7': 90,
    },
    evidenceNote: 'Real-time p(doom) threshold monitoring and automated containment circuit triggers.',
  },
  {
    id: 'cd-05',
    label: 'Provenance & WORM',
    shortCode: 'GIEN-CD-05',
    linkedIndexId: 'delta_oscal',
    baselineCoverage: {
      'EU AI Act': 95,
      DORA: 96,
      'NIST AI RMF': 91,
      'ISO 42001': 94,
      'SEC 17a-4': 98,
      'Fed SR 11-7': 92,
    },
    evidenceNote: 'SHA-256 sealed OSCAL packages, AES-GCM-256 submission archives, and WORM chain verification.',
  },
  {
    id: 'cd-08',
    label: 'Global Systemic Risk',
    shortCode: 'GIEN-CD-08',
    linkedIndexId: 'g_sri',
    baselineCoverage: {
      'EU AI Act': 90,
      DORA: 92,
      'NIST AI RMF': 93,
      'ISO 42001': 87,
      'SEC 17a-4': 84,
      'Fed SR 11-7': 94,
    },
    evidenceNote: 'G-SRI macro-prudential composite monitoring synchronized with custom regulator thresholds.',
  },
  {
    id: 'cd-10',
    label: 'Human Oversight (Art. 14)',
    shortCode: 'GIEN-CD-10',
    linkedIndexId: 'delta_drift',
    baselineCoverage: {
      'EU AI Act': 97,
      DORA: 89,
      'NIST AI RMF': 92,
      'ISO 42001': 95,
      'SEC 17a-4': 90,
      'Fed SR 11-7': 93,
    },
    evidenceNote: 'Authorized override logging, escalation workflows, and prompt drift monitoring.',
  },
];

interface SelectedCell {
  domain: ControlDomainRow;
  framework: string;
  coverage: number;
  status: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  linkedIndexSymbol: string;
  linkedIndexValue: number;
  linkedThreshold: number;
}

export const LiveComplianceRiskHeatmap: React.FC = () => {
  const { liveRiskIndices, breachedIndicesCount, overallGovernancePosture } = useGovernance();
  const [frameworkFilter, setFrameworkFilter] = useState<string>('ALL');
  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null);

  const visibleFrameworks =
    frameworkFilter === 'ALL' ? [...FRAMEWORKS] : FRAMEWORKS.filter((f) => f === frameworkFilter);

  const matrixRows = useMemo(() => {
    return CONTROL_DOMAINS.map((domain) => {
      const idx = liveRiskIndices.find((item) => item.id === domain.linkedIndexId);
      const status = (idx?.status || 'NOMINAL') as 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
      // Dynamically adjust coverage when the linked real-time risk index is elevated or breached
      const penalty = status === 'CRITICAL' ? 22 : status === 'ELEVATED' ? 10 : 0;

      const cells = FRAMEWORKS.map((framework) => {
        const raw = domain.baselineCoverage[framework] ?? 90;
        const coverage = Math.max(42, raw - penalty);
        return {
          framework,
          coverage,
          status,
          linkedIndexSymbol: idx?.symbol || domain.linkedIndexId,
          linkedIndexValue: idx?.currentValue ?? 0,
          linkedThreshold: idx?.threshold ?? 0,
        };
      });

      return { domain, cells, linkedIndex: idx };
    });
  }, [liveRiskIndices]);

  const cellStyle = (coverage: number, status: 'NOMINAL' | 'ELEVATED' | 'CRITICAL') => {
    if (status === 'CRITICAL' || coverage < 75) {
      return 'bg-rose-500/25 border-rose-500/50 text-rose-200 hover:bg-rose-500/35';
    }
    if (status === 'ELEVATED' || coverage < 86) {
      return 'bg-amber-500/20 border-amber-500/45 text-amber-200 hover:bg-amber-500/30';
    }
    if (coverage >= 94) {
      return 'bg-emerald-500/25 border-emerald-500/50 text-emerald-100 hover:bg-emerald-500/35';
    }
    return 'bg-cyan-500/18 border-cyan-500/40 text-cyan-100 hover:bg-cyan-500/28';
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Grid3X3 className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wide">
              Live Compliance Risk Heatmap (Control Domains × Frameworks)
            </h2>
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-mono font-bold ${
                overallGovernancePosture === 'CRITICAL'
                  ? 'border-rose-500/40 bg-rose-950/60 text-rose-300'
                  : overallGovernancePosture === 'ELEVATED'
                  ? 'border-amber-500/40 bg-amber-950/60 text-amber-300'
                  : 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
              }`}
            >
              {overallGovernancePosture} · {breachedIndicesCount} Active Breach(es)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dynamically reflects live telemetry from Risk Indices (S_sys, G-SRI, p(doom), Δ_drift). Click any cell to inspect evidence and linked controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setFrameworkFilter('ALL')}
            className={`px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
              frameworkFilter === 'ALL'
                ? 'bg-cyan-600 border-cyan-500 text-white font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            All (6)
          </button>
          {FRAMEWORKS.map((fw) => (
            <button
              key={fw}
              type="button"
              onClick={() => setFrameworkFilter(fw)}
              className={`px-2 py-1 rounded-md border cursor-pointer transition-colors whitespace-nowrap ${
                frameworkFilter === fw
                  ? 'bg-cyan-600 border-cyan-500 text-white font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {fw}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Matrix */}
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-1.5 text-xs font-mono">
          <thead>
            <tr>
              <th className="text-left text-[10px] uppercase text-slate-400 px-2 py-1 min-w-[190px]">
                Control Domain
              </th>
              {visibleFrameworks.map((fw) => (
                <th
                  key={fw}
                  className="text-center text-[10px] uppercase text-slate-300 px-2 py-1 min-w-[105px]"
                >
                  {fw}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrixRows.map(({ domain, cells, linkedIndex }) => (
              <tr key={domain.id}>
                <td className="bg-slate-950/90 border border-slate-800 rounded-lg px-2.5 py-2">
                  <div className="font-bold text-slate-100 text-[11px]">{domain.label}</div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <span className="text-cyan-400">{domain.shortCode}</span>
                    <span>·</span>
                    <span>{linkedIndex?.symbol || domain.linkedIndexId}</span>
                  </div>
                </td>
                {cells
                  .filter((cell) => visibleFrameworks.includes(cell.framework as (typeof FRAMEWORKS)[number]))
                  .map((cell) => {
                    const isSelected =
                      selectedCell?.domain.id === domain.id &&
                      selectedCell?.framework === cell.framework;
                    return (
                      <td key={cell.framework} className="p-0">
                        <button
                          type="button"
                          onClick={() => setSelectedCell({ domain, ...cell })}
                          title={`${domain.label} × ${cell.framework}: ${cell.coverage}% coverage (${cell.status})`}
                          className={`w-full rounded-lg border px-2 py-2.5 flex flex-col items-center justify-center transition-all cursor-pointer tabular-nums ${cellStyle(
                            cell.coverage,
                            cell.status
                          )} ${isSelected ? 'ring-2 ring-cyan-400 ring-offset-1 ring-offset-slate-950' : ''}`}
                        >
                          <span className="text-sm font-bold leading-none">{cell.coverage}%</span>
                          <span className="text-[9px] mt-1 opacity-85 flex items-center gap-1">
                            {cell.status === 'CRITICAL' ? (
                              <ShieldAlert className="w-2.5 h-2.5" />
                            ) : cell.status === 'ELEVATED' ? (
                              <AlertTriangle className="w-2.5 h-2.5" />
                            ) : (
                              <ShieldCheck className="w-2.5 h-2.5" />
                            )}
                            {cell.status}
                          </span>
                        </button>
                      </td>
                    );
                  })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/40 border border-emerald-400/60" />
            94–100% Strong Coverage
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500/30 border border-cyan-400/60" />
            86–93% Compliant
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/30 border border-amber-400/60" />
            Elevated Risk / Watch
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/35 border border-rose-400/60" />
            Critical Breach (&lt; 75%)
          </span>
        </div>
        <Link
          to="/risk-indices"
          className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
        >
          <SlidersHorizontal className="w-3 h-3" />
          Tune p(doom) &amp; G-SRI Trigger Limits
        </Link>
      </div>

      {/* Selected Cell Drilldown */}
      {selectedCell && (
        <div className="rounded-lg border border-cyan-700/60 bg-slate-950 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap font-mono">
              <span className="font-bold text-cyan-300">{selectedCell.domain.shortCode}</span>
              <span className="text-slate-200 font-semibold">{selectedCell.domain.label}</span>
              <span className="text-slate-500">×</span>
              <span className="text-white font-bold">{selectedCell.framework}</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-emerald-300 tabular-nums">
                {selectedCell.coverage}% coverage
              </span>
            </div>
            <p className="text-slate-400 text-[11px]">{selectedCell.domain.evidenceNote}</p>
            <p className="font-mono text-[10px] text-slate-300 tabular-nums">
              Linked Index <strong>{selectedCell.linkedIndexSymbol}</strong>: live{' '}
              {selectedCell.linkedIndexValue < 0.0001 && selectedCell.linkedIndexValue > 0
                ? selectedCell.linkedIndexValue.toExponential(2)
                : selectedCell.linkedIndexValue}{' '}
              vs. trigger limit{' '}
              {selectedCell.linkedThreshold < 0.0001 && selectedCell.linkedThreshold > 0
                ? selectedCell.linkedThreshold.toExponential(2)
                : selectedCell.linkedThreshold}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/risk-indices"
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-[11px] font-bold inline-flex items-center gap-1"
            >
              Inspect Index <ArrowRight className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              aria-label="Close cell details"
              className="p-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
