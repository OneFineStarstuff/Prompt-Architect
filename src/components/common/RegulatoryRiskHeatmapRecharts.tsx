import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  Scatter,
} from 'recharts';
import { ShieldAlert, Globe, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { CONTROL_DOMAINS } from '../../data/gienData';
import { StatusBadge } from './StatusBadge';

interface JurisdictionSpec {
  id: string;
  index: number;
  shortLabel: string;
  fullName: string;
  frameworks: string;
  sensitivityMultiplier: number;
}

const GLOBAL_JURISDICTIONS: JurisdictionSpec[] = [
  {
    id: 'EU',
    index: 0,
    shortLabel: 'EU',
    fullName: 'European Union (ESMA / AI Office)',
    frameworks: 'EU AI Act · DORA · GDPR · NIS2',
    sensitivityMultiplier: 1.25,
  },
  {
    id: 'US',
    index: 1,
    shortLabel: 'US',
    fullName: 'United States (Fed / SEC / NIST)',
    frameworks: 'Fed SR 26-2 · SR 11-7 · SEC 17a-4 · NIST AI RMF',
    sensitivityMultiplier: 1.15,
  },
  {
    id: 'UK',
    index: 2,
    shortLabel: 'UK',
    fullName: 'United Kingdom (FCA / BoE)',
    frameworks: 'FCA SMCR · Consumer Duty · BoE SS1/23',
    sensitivityMultiplier: 1.0,
  },
  {
    id: 'APAC',
    index: 3,
    shortLabel: 'APAC',
    fullName: 'Asia-Pacific (MAS / HKMA)',
    frameworks: 'MAS FEAT · HKMA Fintech 2030 AI²',
    sensitivityMultiplier: 1.1,
  },
  {
    id: 'GIEN',
    index: 4,
    shortLabel: 'GIEN Core',
    fullName: 'GIEN Planetary & Treaty Mesh',
    frameworks: 'CFE-1.0 · Protocol SGR-028 · ICGC/GASO',
    sensitivityMultiplier: 1.2,
  },
];

interface HeatmapDatum {
  x: number;
  y: number;
  domainId: string;
  domainName: string;
  jurisdictionId: string;
  jurisdictionLabel: string;
  frameworks: string;
  violations: number;
  severityScore: number; // 0..100 risk index
  severityTier: 'COMPLIANT' | 'WATCH' | 'ELEVATED' | 'CRITICAL';
  remediationNote: string;
  color: string;
  borderColor: string;
}

function getHeatmapColors(violations: number, severityScore: number): {
  color: string;
  borderColor: string;
  tier: 'COMPLIANT' | 'WATCH' | 'ELEVATED' | 'CRITICAL';
} {
  if (violations >= 3 || severityScore >= 70) {
    return { color: '#9f1239', borderColor: '#f43f5e', tier: 'CRITICAL' };
  }
  if (violations === 2 || severityScore >= 40) {
    return { color: '#92400e', borderColor: '#f59e0b', tier: 'ELEVATED' };
  }
  if (violations === 1 || severityScore >= 18) {
    return { color: '#155e75', borderColor: '#22d3ee', tier: 'WATCH' };
  }
  return { color: '#064e3b', borderColor: '#10b981', tier: 'COMPLIANT' };
}

interface CustomCellShapeProps {
  cx?: number;
  cy?: number;
  payload?: HeatmapDatum;
  selectedKey?: string;
  onSelect?: (datum: HeatmapDatum) => void;
}

const HeatmapSquareCell: React.FC<CustomCellShapeProps> = ({
  cx = 0,
  cy = 0,
  payload,
  selectedKey,
  onSelect,
}) => {
  if (!payload) return null;
  const width = 92;
  const height = 26;
  const cellKey = `${payload.domainId}-${payload.jurisdictionId}`;
  const isSelected = selectedKey === cellKey;

  return (
    <g
      transform={`translate(${cx - width / 2}, ${cy - height / 2})`}
      onClick={() => onSelect?.(payload)}
      style={{ cursor: 'pointer' }}
    >
      <rect
        width={width}
        height={height}
        rx={5}
        fill={payload.color}
        fillOpacity={0.88}
        stroke={isSelected ? '#ffffff' : payload.borderColor}
        strokeWidth={isSelected ? 2 : 1}
      />
      <text
        x={width / 2}
        y={height / 2 + 4}
        textAnchor="middle"
        fill="#f8fafc"
        fontSize={10}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontWeight={payload.violations > 0 ? 700 : 500}
      >
        {payload.violations > 0
          ? `${payload.violations} viol · ${payload.severityScore}%`
          : `0 · ${payload.severityScore}%`}
      </text>
    </g>
  );
};

export const RegulatoryRiskHeatmapRecharts: React.FC = () => {
  const { liveRiskIndices, thresholdSensitivity } = useGovernance();
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>('ALL');
  const [selectedCell, setSelectedCell] = useState<HeatmapDatum | null>(null);

  const sSysVal = liveRiskIndices.find((r) => r.id === 's_sys')?.currentValue ?? 0.0412;
  const gSriVal = liveRiskIndices.find((r) => r.id === 'g_sri')?.currentValue ?? 0.0284;
  const deltaDrift = liveRiskIndices.find((r) => r.id === 'delta_drift')?.currentValue ?? 0.0184;

  const heatmapData = useMemo<HeatmapDatum[]>(() => {
    const rows: HeatmapDatum[] = [];
    const stressFactor = Math.max(0, (sSysVal - 0.04) * 280 + (gSriVal - 0.028) * 220) / Math.max(0.5, thresholdSensitivity);

    CONTROL_DOMAINS.forEach((domain, dIdx) => {
      const yPos = CONTROL_DOMAINS.length - 1 - dIdx;
      GLOBAL_JURISDICTIONS.forEach((jur) => {
        if (jurisdictionFilter !== 'ALL' && jur.id !== jurisdictionFilter) return;

        // Reflect active finding GIEN-ZTAI-02 on CD-04 / CD-09 across EU, US, APAC, GIEN
        let baseViolations = domain.openFindingsCount;
        if (domain.id === 'CD-04' && (jur.id === 'EU' || jur.id === 'US' || jur.id === 'GIEN')) {
          baseViolations = 1;
        } else if (domain.id === 'CD-09' && (jur.id === 'EU' || jur.id === 'APAC')) {
          baseViolations = 1;
        } else if (domain.id === 'CD-02' && deltaDrift > 0.045) {
          baseViolations += 1;
        }

        const dynamicEscalation =
          stressFactor * jur.sensitivityMultiplier > 22 && (domain.id === 'CD-05' || domain.id === 'CD-07')
            ? 1
            : 0;

        const violations = baseViolations + dynamicEscalation;
        const rawScore = Math.min(
          98,
          Math.round(
            violations * 26 * jur.sensitivityMultiplier +
              (100 - domain.complianceScore) * 4.5 +
              stressFactor * 0.45 * jur.sensitivityMultiplier
          )
        );

        const styling = getHeatmapColors(violations, rawScore);
        const remediationNote =
          domain.id === 'CD-04' || domain.id === 'CD-09'
            ? 'GIEN-ZTAI-02 speculative decoding cache isolation rollout at 89% completion; DORA Art. 9 SLA closure scheduled.'
            : violations > 0
              ? 'Threshold sensitivity escalation detected; OPA/Rego clamp verification queued.'
              : 'All sub-controls attested nominal via OSCAL 1.1.2 & OPA-Rego continuous evaluation.';

        rows.push({
          x: jur.index,
          y: yPos,
          domainId: domain.id,
          domainName: domain.name,
          jurisdictionId: jur.id,
          jurisdictionLabel: jur.shortLabel,
          frameworks: jur.frameworks,
          violations,
          severityScore: rawScore,
          severityTier: styling.tier,
          remediationNote,
          color: styling.color,
          borderColor: styling.borderColor,
        });
      });
    });
    return rows;
  }, [sSysVal, gSriVal, deltaDrift, thresholdSensitivity, jurisdictionFilter]);

  const activeSelection = useMemo(() => {
    if (selectedCell) {
      return (
        heatmapData.find(
          (d) => d.domainId === selectedCell.domainId && d.jurisdictionId === selectedCell.jurisdictionId
        ) || heatmapData[0]
      );
    }
    return heatmapData.find((d) => d.domainId === 'CD-04' && d.jurisdictionId === 'EU') || heatmapData[0] || null;
  }, [heatmapData, selectedCell]);

  const summary = useMemo(() => {
    const totalViolations = heatmapData.reduce((acc, d) => acc + d.violations, 0);
    const elevatedCells = heatmapData.filter((d) => d.severityTier === 'ELEVATED' || d.severityTier === 'CRITICAL').length;
    const avgRiskScore =
      heatmapData.length > 0
        ? (heatmapData.reduce((acc, d) => acc + d.severityScore, 0) / heatmapData.length).toFixed(1)
        : '0.0';
    return { totalViolations, elevatedCells, avgRiskScore };
  }, [heatmapData]);

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2 font-mono uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>Regulatory Risk Heatmap (Recharts · CD-01–CD-10 × Global Jurisdictions)</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Real-time Recharts matrix of GIEN control domain violations, open remediation findings, and systemic risk intensity across 5 sovereign jurisdictions.
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setJurisdictionFilter('ALL')}
            className={`px-2.5 py-1 rounded border cursor-pointer transition-colors whitespace-nowrap ${
              jurisdictionFilter === 'ALL'
                ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            All Jurisdictions
          </button>
          {GLOBAL_JURISDICTIONS.map((jur) => (
            <button
              key={jur.id}
              type="button"
              onClick={() => setJurisdictionFilter(jur.id)}
              className={`px-2.5 py-1 rounded border cursor-pointer transition-colors whitespace-nowrap ${
                jurisdictionFilter === jur.id
                  ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                  : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              {jur.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
        <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-gray-400 uppercase block">Active Jurisdiction-Domain Violations</span>
            <span className="text-lg font-bold text-amber-300 tabular-nums">{summary.totalViolations}</span>
          </div>
          <AlertTriangle className="w-5 h-5 text-amber-400" />
        </div>
        <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-gray-400 uppercase block">Elevated / Critical Cells</span>
            <span className="text-lg font-bold text-cyan-300 tabular-nums">{summary.elevatedCells}</span>
          </div>
          <Globe className="w-5 h-5 text-cyan-400" />
        </div>
        <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-gray-400 uppercase block">Mean Regulatory Risk Intensity</span>
            <span className="text-lg font-bold text-emerald-300 tabular-nums">{summary.avgRiskScore}%</span>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
        </div>
      </div>

      {/* Main Recharts Heatmap + Cell Drilldown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-8 bg-gray-950 border border-gray-800 rounded-xl p-3">
          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 18, right: 24, bottom: 20, left: 10 }}>
                <XAxis
                  type="number"
                  dataKey="x"
                  domain={[-0.6, 4.6]}
                  ticks={[0, 1, 2, 3, 4]}
                  tickFormatter={(val: number) => GLOBAL_JURISDICTIONS[val]?.shortLabel || ''}
                  stroke="#94a3b8"
                  tick={{ fill: '#cbd5e1', fontSize: 11, fontFamily: 'monospace' }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  domain={[-0.6, CONTROL_DOMAINS.length - 0.4]}
                  ticks={CONTROL_DOMAINS.map((_, idx) => idx)}
                  tickFormatter={(val: number) => {
                    const domain = CONTROL_DOMAINS[CONTROL_DOMAINS.length - 1 - val];
                    return domain ? domain.id : '';
                  }}
                  stroke="#94a3b8"
                  width={56}
                  tick={{ fill: '#cbd5e1', fontSize: 11, fontFamily: 'monospace' }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <ZAxis type="number" dataKey="severityScore" range={[100, 400]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3', stroke: '#475569' }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const item = payload[0].payload as HeatmapDatum;
                    return (
                      <div className="bg-slate-950 border border-slate-700 rounded-lg p-3 shadow-2xl text-xs font-mono space-y-1 max-w-xs">
                        <div className="font-bold text-slate-100">
                          {item.domainId} × {item.jurisdictionLabel}
                        </div>
                        <div className="text-[11px] text-cyan-300">{item.domainName}</div>
                        <div className="text-[11px] text-slate-400">{item.frameworks}</div>
                        <div className="pt-1 border-t border-slate-800 flex justify-between">
                          <span className="text-slate-400">Open Violations:</span>
                          <span className="text-amber-300 font-bold tabular-nums">{item.violations}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Risk Intensity:</span>
                          <span className="text-slate-100 font-bold tabular-nums">{item.severityScore}%</span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Scatter
                  data={heatmapData}
                  shape={(props: unknown) => {
                    const p = props as CustomCellShapeProps;
                    return (
                      <HeatmapSquareCell
                        cx={p.cx}
                        cy={p.cy}
                        payload={p.payload}
                        selectedKey={
                          activeSelection
                            ? `${activeSelection.domainId}-${activeSelection.jurisdictionId}`
                            : undefined
                        }
                        onSelect={setSelectedCell}
                      />
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-800 text-[10px] font-mono text-gray-400">
            <span>Click any matrix cell to inspect violation lineage &amp; statutory citations.</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-900 border border-emerald-500 inline-block" /> Nominal (0)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-900 border border-cyan-400 inline-block" /> Watch (1)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-800 border border-amber-400 inline-block" /> Elevated (2)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-900 border border-rose-500 inline-block" /> Critical (3+)
              </span>
            </div>
          </div>
        </div>

        {/* Selected Cell Drill-Down Panel */}
        <div className="xl:col-span-4 bg-gray-950 border border-gray-800 rounded-xl p-4 flex flex-col justify-between gap-3">
          {activeSelection ? (
            <div className="space-y-3 text-xs font-mono">
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-gray-800">
                <div>
                  <span className="text-[10px] text-indigo-400 uppercase block">Selected Cell Telemetry</span>
                  <h4 className="text-sm font-bold text-gray-100 mt-0.5">
                    {activeSelection.domainId} · {activeSelection.jurisdictionLabel}
                  </h4>
                  <div className="text-[11px] text-gray-400 mt-0.5">{activeSelection.domainName}</div>
                </div>
                <StatusBadge
                  status={
                    activeSelection.severityTier === 'COMPLIANT'
                      ? 'NOMINAL'
                      : activeSelection.severityTier === 'WATCH'
                        ? 'ELEVATED'
                        : 'CRITICAL'
                  }
                  size="sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded bg-gray-900 border border-gray-800">
                  <span className="text-[10px] text-gray-400 block">Violations</span>
                  <span className="text-base font-bold text-amber-300 tabular-nums">
                    {activeSelection.violations}
                  </span>
                </div>
                <div className="p-2.5 rounded bg-gray-900 border border-gray-800">
                  <span className="text-[10px] text-gray-400 block">Risk Intensity</span>
                  <span className="text-base font-bold text-cyan-300 tabular-nums">
                    {activeSelection.severityScore}%
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-[10px] text-gray-400 uppercase block">Applicable Statutory Scope</span>
                <div className="text-[11px] text-indigo-300 leading-relaxed">
                  {activeSelection.frameworks}
                </div>
              </div>

              <div className="p-2.5 rounded bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                  <Info className="w-3 h-3 text-cyan-400" /> Remediation &amp; Policy State
                </span>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  {activeSelection.remediationNote}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-xs text-gray-500 font-mono">Select a heatmap cell to inspect details.</div>
          )}

          <div className="pt-2 border-t border-gray-800 flex items-center justify-between text-[10px] font-mono text-gray-500">
            <span>Live S_sys: {sSysVal.toFixed(4)}</span>
            <span>G-SRI: {gSriVal.toFixed(4)}</span>
            <span>Sensitivity: {thresholdSensitivity.toFixed(2)}x</span>
          </div>
        </div>
      </div>
    </section>
  );
};
