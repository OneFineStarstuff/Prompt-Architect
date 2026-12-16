import React, { useMemo, useState } from 'react';
import { Flame, ShieldAlert, CheckCircle2, Info, Activity } from 'lucide-react';
import { CONTROL_DOMAINS, RISK_INDICES_DATA } from '../../data/gienData';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';

interface RiskCell {
  domainId: string;
  domainName: string;
  indexSymbol: 'S_sys' | 'C-SRI' | 'A-SRI';
  value: number;
  threshold: number;
  ratioPct: number;
  tier: 'NOMINAL' | 'WATCH' | 'ELEVATED' | 'CRITICAL';
  rationale: string;
}

const DOMAIN_WEIGHTS: Record<string, { s_sys: number; c_sri: number; a_sri: number; note: string }> = {
  'CD-01': { s_sys: 0.72, c_sri: 0.65, a_sri: 0.58, note: 'Constitutional parameter locks keep coupling bounded.' },
  'CD-02': { s_sys: 1.05, c_sri: 0.94, a_sri: 1.25, note: 'Prompt version & Wasserstein-1 drift boundary active.' },
  'CD-03': { s_sys: 0.55, c_sri: 0.48, a_sri: 0.42, note: 'PQC WORM Merkle-DAG eliminates fork contagion.' },
  'CD-04': { s_sys: 1.62, c_sri: 1.48, a_sri: 1.38, note: 'GIEN-ZTAI-02 speculative decoding patch at 89% rollout.' },
  'CD-05': { s_sys: 1.35, c_sri: 1.20, a_sri: 0.95, note: 'Real-time Jacobian clearing house coupling monitors.' },
  'CD-06': { s_sys: 0.80, c_sri: 0.75, a_sri: 0.70, note: 'OPA-Rego & OSCAL 1.1.2 policy gating healthy.' },
  'CD-07': { s_sys: 1.18, c_sri: 1.10, a_sri: 1.55, note: '18,940 autonomous agents monitored under capability clamps.' },
  'CD-08': { s_sys: 0.88, c_sri: 0.92, a_sri: 0.86, note: 'Digital Twin Panels 13–15 stress replay isolated in shadow enclaves.' },
  'CD-09': { s_sys: 1.28, c_sri: 1.15, a_sri: 1.08, note: 'Active microcode patch orchestration across enclave fleet.' },
  'CD-10': { s_sys: 0.64, c_sri: 0.58, a_sri: 0.60, note: 'Infinity Pillars I–VII & Phase Ω-GAR readiness locked.' },
};

export const SystemicRiskHeatmap: React.FC = () => {
  const { liveRiskIndices } = useGovernance();
  const [selectedCell, setSelectedCell] = useState<RiskCell | null>(null);

  const activeIndices = liveRiskIndices && liveRiskIndices.length > 0 ? liveRiskIndices : RISK_INDICES_DATA;

  const targetMetrics = useMemo(() => {
    const sSys = activeIndices.find((r) => r.symbol === 'S_sys') || RISK_INDICES_DATA[0];
    const cSri = activeIndices.find((r) => r.symbol === 'C-SRI') || RISK_INDICES_DATA[2];
    const aSri = activeIndices.find((r) => r.symbol === 'A-SRI') || RISK_INDICES_DATA[6];
    return [
      { symbol: 'S_sys' as const, label: 'S_sys (Systemic Coupling)', base: sSys.currentValue, threshold: sSys.threshold },
      { symbol: 'C-SRI' as const, label: 'C-SRI (Compound Contagion)', base: cSri.currentValue, threshold: cSri.threshold },
      { symbol: 'A-SRI' as const, label: 'A-SRI (Autonomous Agent Risk)', base: aSri.currentValue, threshold: aSri.threshold },
    ];
  }, [activeIndices]);

  const gridData = useMemo(() => {
    const matrix: Record<string, RiskCell[]> = {
      'S_sys': [],
      'C-SRI': [],
      'A-SRI': [],
    };

    targetMetrics.forEach((metric) => {
      CONTROL_DOMAINS.forEach((dom) => {
        const w = DOMAIN_WEIGHTS[dom.id] || { s_sys: 1, c_sri: 1, a_sri: 1, note: 'Nominal operational domain.' };
        const multiplier = metric.symbol === 'S_sys' ? w.s_sys : metric.symbol === 'C-SRI' ? w.c_sri : w.a_sri;
        const val = Number((metric.base * multiplier).toFixed(4));
        const ratioPct = Math.min(100, Math.round((val / metric.threshold) * 100));

        let tier: RiskCell['tier'] = 'NOMINAL';
        if (ratioPct >= 85) tier = 'CRITICAL';
        else if (ratioPct >= 50 || (dom.openFindingsCount > 0 && ratioPct >= 38)) tier = 'ELEVATED';
        else if (ratioPct >= 30) tier = 'WATCH';

        matrix[metric.symbol].push({
          domainId: dom.id,
          domainName: dom.name,
          indexSymbol: metric.symbol,
          value: val,
          threshold: metric.threshold,
          ratioPct,
          tier,
          rationale: w.note,
        });
      });
    });

    return matrix;
  }, [targetMetrics]);

  const getCellStyle = (tier: RiskCell['tier'], isSelected: boolean) => {
    const ring = isSelected ? 'ring-2 ring-white scale-[1.03]' : '';
    switch (tier) {
      case 'CRITICAL':
        return `bg-rose-950/90 border-rose-500 text-rose-200 ${ring}`;
      case 'ELEVATED':
        return `bg-amber-950/80 border-amber-500/80 text-amber-200 ${ring}`;
      case 'WATCH':
        return `bg-cyan-950/60 border-cyan-700/70 text-cyan-200 ${ring}`;
      default:
        return `bg-emerald-950/50 border-emerald-800/70 text-emerald-300 ${ring}`;
    }
  };

  return (
    <section className="rounded-xl bg-gray-900 border border-gray-800 p-5 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-950/70 border border-amber-700/60 text-amber-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">
              Systemic Risk Heatmap (S_sys, C-SRI, A-SRI × Control Domains CD-01–CD-10)
            </h2>
            <p className="text-xs text-gray-400">
              Color-coded distribution of live coupling, contagion, and autonomous agent risk indices across GIEN control domains. Click any cell to inspect exposure rationale.
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
          <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800 text-emerald-300">
            ■ NOMINAL (&lt;30% ceiling)
          </span>
          <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-700 text-cyan-300">
            ■ WATCH (30–49%)
          </span>
          <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500 text-amber-300">
            ■ ELEVATED (50–84% / Finding)
          </span>
          <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-500 text-rose-300">
            ■ CRITICAL (≥85%)
          </span>
        </div>
      </div>

      {/* Color-Coded Matrix Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[880px] space-y-2">
          {/* Column Headers (CD-01 to CD-10) */}
          <div className="grid grid-cols-11 gap-2 text-[10px] font-mono text-gray-400">
            <div className="font-bold uppercase text-gray-300 flex items-center">Risk Index</div>
            {CONTROL_DOMAINS.map((dom) => (
              <div
                key={dom.id}
                className="text-center p-1.5 rounded bg-gray-950 border border-gray-800"
                title={dom.name}
              >
                <div className="font-bold text-indigo-300">{dom.id}</div>
                <div className="text-[9px] text-gray-500 truncate">{dom.name.split(' ')[0]}</div>
              </div>
            ))}
          </div>

          {/* 3 Risk Index Rows */}
          {targetMetrics.map((metric) => {
            const rowCells = gridData[metric.symbol] || [];
            return (
              <div key={metric.symbol} className="grid grid-cols-11 gap-2 items-stretch">
                {/* Row Header */}
                <div className="p-2 rounded-lg bg-gray-950 border border-gray-800 flex flex-col justify-center">
                  <span className="text-xs font-bold font-mono text-cyan-300">{metric.symbol}</span>
                  <span className="text-[9px] font-mono text-gray-400 truncate">
                    Ceiling: &lt;{metric.threshold}
                  </span>
                </div>

                {/* 10 Domain Cells */}
                {rowCells.map((cell) => {
                  const isSelected =
                    selectedCell?.domainId === cell.domainId && selectedCell?.indexSymbol === cell.indexSymbol;
                  return (
                    <button
                      key={`${cell.indexSymbol}-${cell.domainId}`}
                      type="button"
                      onClick={() => setSelectedCell(cell)}
                      className={`p-2 rounded-lg border text-center transition-all cursor-pointer flex flex-col justify-center items-center ${getCellStyle(
                        cell.tier,
                        isSelected
                      )}`}
                      title={`${cell.indexSymbol} in ${cell.domainId} (${cell.domainName}): ${cell.value} (${cell.ratioPct}% of ceiling)`}
                    >
                      <span className="text-xs font-mono font-bold">{cell.value.toFixed(4)}</span>
                      <span className="text-[9px] font-mono opacity-80">{cell.ratioPct}% cap</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Cell Inspection Panel */}
      {selectedCell && (
        <div className="p-3.5 rounded-lg bg-gray-950 border border-indigo-800/70 flex flex-wrap items-center justify-between gap-4 text-xs font-mono animate-in fade-in">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-gray-100">
                {selectedCell.indexSymbol} @ {selectedCell.domainId}: {selectedCell.domainName}
              </span>
              <StatusBadge status={selectedCell.tier} size="sm" />
            </div>
            <p className="text-[11px] text-gray-400 font-sans">{selectedCell.rationale}</p>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <div>
              <span className="text-gray-500 block">Domain Exposure</span>
              <span className="text-cyan-300 font-bold">{selectedCell.value.toFixed(4)}</span>
            </div>
            <div>
              <span className="text-gray-500 block">Ceiling Utilization</span>
              <span className="text-amber-300 font-bold">{selectedCell.ratioPct}% of &lt;{selectedCell.threshold}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
