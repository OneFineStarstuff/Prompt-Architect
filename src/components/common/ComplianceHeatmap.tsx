import React, { useState, useMemo } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { CONTROL_DOMAINS } from '../../data/gienData';
import { StatusBadge } from './StatusBadge';
import { exportComplianceGapHeatmapPDF } from '../../utils/reportExporter';
import { Grid, ShieldCheck, AlertTriangle, CheckCircle2, Sliders, Info, Download } from 'lucide-react';

// Base calibration weights coupling global S_sys & G-SRI telemetry to individual Control Domains 01-10
const DOMAIN_RISK_WEIGHTS: Record<string, { sSysWeight: number; gSriWeight: number }> = {
  'CD-01': { sSysWeight: 0.78, gSriWeight: 0.82 },
  'CD-02': { sSysWeight: 1.08, gSriWeight: 1.05 },
  'CD-03': { sSysWeight: 0.65, gSriWeight: 0.72 },
  'CD-04': { sSysWeight: 1.32, gSriWeight: 1.24 }, // Elevates slightly while GIEN-ZTAI-02 remediates
  'CD-05': { sSysWeight: 1.18, gSriWeight: 1.15 },
  'CD-06': { sSysWeight: 0.88, gSriWeight: 0.94 },
  'CD-07': { sSysWeight: 1.14, gSriWeight: 1.09 },
  'CD-08': { sSysWeight: 0.92, gSriWeight: 0.96 },
  'CD-09': { sSysWeight: 1.26, gSriWeight: 1.18 },
  'CD-10': { sSysWeight: 0.72, gSriWeight: 0.79 }
};

interface MeshSectorDefinition {
  id: string;
  name: string;
  frameworks: string;
  baseAdherence: number;
  sSysWeight: number;
  gSriWeight: number;
  openFindings: number;
}

const GIEN_MESH_SECTORS: MeshSectorDefinition[] = [
  { id: 'SEC-FIN', name: 'Financial Clearing & HFT', frameworks: 'Basel IV / DORA / SR 11-7', baseAdherence: 98.4, sSysWeight: 1.24, gSriWeight: 1.18, openFindings: 0 },
  { id: 'SEC-MOE', name: 'Frontier Compute & StaR-MoE', frameworks: 'EU AI Act / NIST AI 600-1', baseAdherence: 96.9, sSysWeight: 1.36, gSriWeight: 1.29, openFindings: 1 },
  { id: 'SEC-HLT', name: 'Clinical & Biotech (ANSM)', frameworks: 'ANSM / ISO 42001 / GDPR', baseAdherence: 99.1, sSysWeight: 0.82, gSriWeight: 0.88, openFindings: 0 },
  { id: 'SEC-INF', name: 'Energy & Critical Grids', frameworks: 'NIS2 / CFE-1.0 / DORA', baseAdherence: 97.6, sSysWeight: 1.15, gSriWeight: 1.12, openFindings: 0 },
  { id: 'SEC-DEF', name: 'Sovereign RTEE Enclaves', frameworks: 'GIEN-ZTAI-02 / FIPS 204', baseAdherence: 95.8, sSysWeight: 1.42, gSriWeight: 1.31, openFindings: 1 },
  { id: 'SEC-CRD', name: 'Consumer & Credit Scoring', frameworks: 'FCRA / ECOA / FCA Duty', baseAdherence: 98.9, sSysWeight: 0.86, gSriWeight: 0.91, openFindings: 0 },
  { id: 'SEC-DAT', name: 'Cross-Border Data Mesh', frameworks: 'GDPR / SEC 17a-4 / MAS FEAT', baseAdherence: 99.3, sSysWeight: 0.79, gSriWeight: 0.84, openFindings: 0 },
  { id: 'SEC-AGT', name: 'Autonomous Agent Mesh', frameworks: 'EAIP v4 / Protocol SGR-028', baseAdherence: 97.2, sSysWeight: 1.28, gSriWeight: 1.22, openFindings: 0 }
];

type HeatmapViewMode = 'scores' | 'utilization';
type HeatmapScope = 'domains' | 'sectors';

interface ComplianceHeatmapProps {
  defaultScope?: HeatmapScope;
}

function getCellStyling(utilPct: number): {
  bg: string;
  text: string;
  tierLabel: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
} {
  if (utilPct >= 100) {
    return {
      bg: 'bg-rose-950/75 border-rose-600/80 hover:border-rose-400',
      text: 'text-rose-300',
      tierLabel: 'CRITICAL'
    };
  }
  if (utilPct >= 55) {
    return {
      bg: 'bg-amber-950/60 border-amber-700/70 hover:border-amber-400',
      text: 'text-amber-300',
      tierLabel: 'ELEVATED'
    };
  }
  if (utilPct >= 30) {
    return {
      bg: 'bg-cyan-950/50 border-cyan-800/70 hover:border-cyan-400',
      text: 'text-cyan-300',
      tierLabel: 'NOMINAL'
    };
  }
  return {
    bg: 'bg-emerald-950/55 border-emerald-800/70 hover:border-emerald-400',
    text: 'text-emerald-300',
    tierLabel: 'NOMINAL'
  };
}

export const ComplianceHeatmap: React.FC<ComplianceHeatmapProps> = ({ defaultScope = 'domains' }) => {
  const {
    liveRiskIndices,
    customIndexThresholds,
    thresholdSensitivity,
    setThresholdSensitivity,
    setSelectedDomainId
  } = useGovernance();

  const [scope, setScope] = useState<HeatmapScope>(defaultScope);
  const [viewMode, setViewMode] = useState<HeatmapViewMode>('scores');
  const [selectedDomainKey, setSelectedDomainKey] = useState<string>('CD-04');
  const [selectedSectorKey, setSelectedSectorKey] = useState<string>('SEC-MOE');
  const [pdfExportedName, setPdfExportedName] = useState<string | null>(null);

  const sSysIndex = liveRiskIndices.find((i) => i.id === 's_sys');
  const gSriIndex = liveRiskIndices.find((i) => i.id === 'g_sri');

  const sSysValue = sSysIndex?.currentValue ?? 0.0412;
  const gSriValue = gSriIndex?.currentValue ?? 0.0284;

  const sSysCeiling =
    (customIndexThresholds['s_sys'] ?? sSysIndex?.threshold ?? 0.15) * thresholdSensitivity;
  const gSriCeiling =
    (customIndexThresholds['g_sri'] ?? gSriIndex?.threshold ?? 0.12) * thresholdSensitivity;

  const matrixRows = useMemo(() => {
    return CONTROL_DOMAINS.map((domain) => {
      const weights = DOMAIN_RISK_WEIGHTS[domain.id] || { sSysWeight: 1.0, gSriWeight: 1.0 };
      const domainSSys = Number((sSysValue * weights.sSysWeight).toFixed(4));
      const domainGSri = Number((gSriValue * weights.gSriWeight).toFixed(4));

      const sSysUtil = (domainSSys / Math.max(0.0001, sSysCeiling)) * 100;
      const gSriUtil = (domainGSri / Math.max(0.0001, gSriCeiling)) * 100;
      const peakUtil = Math.max(sSysUtil, gSriUtil);

      // Dynamic compliance posture degrades smoothly if domain risk exceeds ceiling
      const overflowPenalty = peakUtil > 100 ? Math.min(25, (peakUtil - 100) * 0.18) : 0;
      const effectiveCompliance = Math.max(
        50,
        Number((domain.complianceScore - overflowPenalty).toFixed(1))
      );

      return {
        domain,
        domainSSys,
        domainGSri,
        sSysUtil,
        gSriUtil,
        effectiveCompliance,
        sSysCell: getCellStyling(sSysUtil),
        gSriCell: getCellStyling(gSriUtil)
      };
    });
  }, [sSysValue, gSriValue, sSysCeiling, gSriCeiling]);

  const sectorRows = useMemo(() => {
    return GIEN_MESH_SECTORS.map((sector) => {
      const sectorSSys = Number((sSysValue * sector.sSysWeight).toFixed(4));
      const sectorGSri = Number((gSriValue * sector.gSriWeight).toFixed(4));
      const sSysUtil = (sectorSSys / Math.max(0.0001, sSysCeiling)) * 100;
      const gSriUtil = (sectorGSri / Math.max(0.0001, gSriCeiling)) * 100;
      const peakUtil = Math.max(sSysUtil, gSriUtil);
      const overflowPenalty = peakUtil > 100 ? Math.min(25, (peakUtil - 100) * 0.18) : 0;
      const effectiveCompliance = Math.max(50, Number((sector.baseAdherence - overflowPenalty).toFixed(1)));
      return {
        sector,
        sectorSSys,
        sectorGSri,
        sSysUtil,
        gSriUtil,
        effectiveCompliance,
        sSysCell: getCellStyling(sSysUtil),
        gSriCell: getCellStyling(gSriUtil)
      };
    });
  }, [sSysValue, gSriValue, sSysCeiling, gSriCeiling]);

  const activeInspector =
    matrixRows.find((r) => r.domain.id === selectedDomainKey) || matrixRows[0];
  const activeSectorInspector =
    sectorRows.find((r) => r.sector.id === selectedSectorKey) || sectorRows[0];

  const handleExportHeatmapPdf = () => {
    const exportRows =
      scope === 'sectors'
        ? sectorRows.map((row) => ({
            id: row.sector.id,
            name: row.sector.name,
            subLabel: row.sector.frameworks,
            sSysValue: row.sectorSSys,
            sSysUtilPct: row.sSysUtil,
            gSriValue: row.sectorGSri,
            gSriUtilPct: row.gSriUtil,
            adherencePct: row.effectiveCompliance,
            openFindings: row.sector.openFindings,
            statusTier:
              row.sSysCell.tierLabel === 'CRITICAL' || row.gSriCell.tierLabel === 'CRITICAL'
                ? ('CRITICAL' as const)
                : row.sSysCell.tierLabel === 'ELEVATED' ||
                  row.gSriCell.tierLabel === 'ELEVATED' ||
                  row.sector.openFindings > 0
                ? ('ELEVATED' as const)
                : ('NOMINAL' as const),
          }))
        : matrixRows.map((row) => ({
            id: row.domain.id,
            name: row.domain.name,
            subLabel: row.domain.leadArchitect,
            sSysValue: row.domainSSys,
            sSysUtilPct: row.sSysUtil,
            gSriValue: row.domainGSri,
            gSriUtilPct: row.gSriUtil,
            adherencePct: row.effectiveCompliance,
            openFindings: row.domain.openFindingsCount,
            statusTier:
              row.sSysCell.tierLabel === 'CRITICAL' || row.gSriCell.tierLabel === 'CRITICAL'
                ? ('CRITICAL' as const)
                : row.sSysCell.tierLabel === 'ELEVATED' ||
                  row.gSriCell.tierLabel === 'ELEVATED' ||
                  row.domain.openFindingsCount > 0
                ? ('ELEVATED' as const)
                : ('NOMINAL' as const),
          }));

    const fileName = exportComplianceGapHeatmapPDF({
      scope,
      sSysCeiling,
      gSriCeiling,
      thresholdSensitivity,
      rows: exportRows,
    });
    setPdfExportedName(fileName);
  };

  return (
    <section className="rounded-xl bg-gray-900 border border-gray-800 p-5 space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Grid className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">
              {scope === 'sectors'
                ? 'GIEN Mesh Sector Regulatory Adherence Heatmap'
                : 'Compliance Heatmap — Control Domains 01–10 (S_sys & G-SRI)'}
            </h3>
          </div>
          <p className="text-xs text-gray-400">
            Real-time adherence and risk distribution mapping Systemic Coupling (<strong className="text-gray-200">S_sys</strong> ceiling {sSysCeiling.toFixed(4)}) and Global Systemic Risk Index (<strong className="text-gray-200">G-SRI</strong> ceiling {gSriCeiling.toFixed(4)}) across {scope === 'sectors' ? '8 GIEN operational mesh sectors' : 'GIEN CD-01 through CD-10'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scope Switcher: Sectors vs Control Domains */}
          <div className="flex items-center gap-1 bg-gray-950 border border-gray-800 rounded-lg p-1 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setScope('sectors')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                scope === 'sectors'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              GIEN Sectors (8)
            </button>
            <button
              type="button"
              onClick={() => setScope('domains')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                scope === 'domains'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Domains 01–10
            </button>
          </div>

          {/* Sensitivity Preset Switcher */}
          <div className="flex items-center gap-1 bg-gray-950 border border-gray-800 rounded-lg p-1 text-[11px] font-mono">
            <Sliders className="w-3.5 h-3.5 text-gray-400 ml-1.5 mr-1" />
            {[
              { label: '1.0x Normal', val: 1.0 },
              { label: '0.5x Strict', val: 0.5 },
              { label: '0.25x Emergency', val: 0.25 }
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setThresholdSensitivity(preset.val)}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  Math.abs(thresholdSensitivity - preset.val) < 0.01
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Metric View Switcher */}
          <div className="flex items-center gap-1 bg-gray-950 border border-gray-800 rounded-lg p-1 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setViewMode('scores')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                viewMode === 'scores'
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Raw Risk Scores
            </button>
            <button
              type="button"
              onClick={() => setViewMode('utilization')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                viewMode === 'utilization'
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Ceiling Util %
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportHeatmapPdf}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            title="Export ComplianceGapHeatmap as printable A4 PDF with automated summary statistics"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Gap Heatmap PDF</span>
          </button>
        </div>
      </div>

      {pdfExportedName && (
        <div className="px-3 py-2 rounded-lg bg-emerald-950/40 border border-emerald-800/70 text-[11px] font-mono text-emerald-300 flex items-center justify-between">
          <span>Exported printable PDF report with automated summary statistics: {pdfExportedName}</span>
          <button
            type="button"
            onClick={() => setPdfExportedName(null)}
            className="text-emerald-400 hover:text-emerald-200 underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Dynamic Color-Coded Grid: GIEN Mesh Sectors OR Control Domains 01-10 */}
      {scope === 'sectors' ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {sectorRows.map((row) => {
            const isSelected = selectedSectorKey === row.sector.id;
            const worstStatus =
              row.sSysCell.tierLabel === 'CRITICAL' || row.gSriCell.tierLabel === 'CRITICAL'
                ? 'CRITICAL'
                : row.sSysCell.tierLabel === 'ELEVATED' ||
                  row.gSriCell.tierLabel === 'ELEVATED' ||
                  row.sector.openFindings > 0
                ? 'ELEVATED'
                : 'NOMINAL';
            return (
              <button
                key={row.sector.id}
                type="button"
                onClick={() => setSelectedSectorKey(row.sector.id)}
                className={`text-left p-2.5 rounded-lg border transition-all flex flex-col gap-2 cursor-pointer ${
                  isSelected
                    ? 'ring-2 ring-cyan-400 border-cyan-400 bg-gray-950'
                    : 'bg-gray-950 border-gray-800 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-mono font-bold text-gray-100">{row.sector.id}</span>
                  <span
                    className={`text-[10px] font-mono font-bold tabular-nums ${
                      worstStatus === 'CRITICAL'
                        ? 'text-rose-300'
                        : worstStatus === 'ELEVATED'
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }`}
                  >
                    {row.effectiveCompliance}%
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-gray-200 line-clamp-2 leading-tight min-h-[28px]">
                  {row.sector.name}
                </div>
                <div className="text-[10px] font-mono text-gray-400 truncate">
                  {row.sector.frameworks}
                </div>
                <div className={`p-1.5 rounded border font-mono tabular-nums ${row.sSysCell.bg}`}>
                  <div className="flex items-center justify-between text-[9px] text-gray-400">
                    <span>S_sys</span>
                    <span>{row.sSysCell.tierLabel.slice(0, 4)}</span>
                  </div>
                  <div className={`text-xs font-bold mt-0.5 ${row.sSysCell.text}`}>
                    {viewMode === 'scores' ? row.sectorSSys.toFixed(4) : `${row.sSysUtil.toFixed(1)}%`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
        {matrixRows.map((row) => {
          const isSelected = selectedDomainKey === row.domain.id;
          const worstStatus =
            row.sSysCell.tierLabel === 'CRITICAL' || row.gSriCell.tierLabel === 'CRITICAL'
              ? 'CRITICAL'
              : row.sSysCell.tierLabel === 'ELEVATED' ||
                row.gSriCell.tierLabel === 'ELEVATED' ||
                row.domain.openFindingsCount > 0
              ? 'ELEVATED'
              : 'NOMINAL';

          return (
            <button
              key={row.domain.id}
              type="button"
              onClick={() => {
                setSelectedDomainKey(row.domain.id);
                setSelectedDomainId(row.domain.id);
              }}
              className={`text-left p-2.5 rounded-lg border transition-all flex flex-col gap-2 cursor-pointer ${
                isSelected
                  ? 'ring-2 ring-cyan-400 border-cyan-400 bg-gray-950'
                  : 'bg-gray-950 border-gray-800 hover:border-gray-600'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-mono font-bold text-gray-100">{row.domain.id}</span>
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                    worstStatus === 'CRITICAL'
                      ? 'bg-rose-950 text-rose-300 border border-rose-700'
                      : worstStatus === 'ELEVATED'
                      ? 'bg-amber-950 text-amber-300 border border-amber-700'
                      : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  }`}
                >
                  {row.effectiveCompliance}%
                </span>
              </div>

              <div className="text-[10px] text-gray-400 line-clamp-2 leading-tight min-h-[26px]">
                {row.domain.name}
              </div>

              {/* S_sys Cell */}
              <div
                className={`p-1.5 rounded border font-mono tabular-nums ${row.sSysCell.bg}`}
              >
                <div className="flex items-center justify-between text-[9px] text-gray-400">
                  <span>S_sys</span>
                  <span>{row.sSysCell.tierLabel.slice(0, 4)}</span>
                </div>
                <div className={`text-xs font-bold mt-0.5 ${row.sSysCell.text}`}>
                  {viewMode === 'scores'
                    ? row.domainSSys.toFixed(4)
                    : `${row.sSysUtil.toFixed(1)}%`}
                </div>
              </div>

              {/* G-SRI Cell */}
              <div
                className={`p-1.5 rounded border font-mono tabular-nums ${row.gSriCell.bg}`}
              >
                <div className="flex items-center justify-between text-[9px] text-gray-400">
                  <span>G-SRI</span>
                  <span>{row.gSriCell.tierLabel.slice(0, 4)}</span>
                </div>
                <div className={`text-xs font-bold mt-0.5 ${row.gSriCell.text}`}>
                  {viewMode === 'scores'
                    ? row.domainGSri.toFixed(4)
                    : `${row.gSriUtil.toFixed(1)}%`}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      )}

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-gray-400 border-t border-gray-800 pt-3">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-950 border border-emerald-700 inline-block" />
            <span>Nominal (&lt;30% ceiling)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-cyan-950 border border-cyan-700 inline-block" />
            <span>Guarded (30%–54%)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-950 border border-amber-600 inline-block" />
            <span>Elevated (55%–99%)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-950 border border-rose-500 inline-block" />
            <span>Critical Breach (≥100%)</span>
          </span>
        </div>
        <span className="flex items-center gap-1 text-gray-400">
          <Info className="w-3.5 h-3.5 text-cyan-400" />
          Click any domain cell to inspect OSCAL sub-controls &amp; lead architect.
        </span>
      </div>

      {/* Selected Sector or Control Domain Drill-Down Inspector */}
      {scope === 'sectors' && activeSectorInspector ? (
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 grid grid-cols-1 lg:grid-cols-3 gap-4 font-mono">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-300">{activeSectorInspector.sector.id}</span>
              <StatusBadge
                status={
                  activeSectorInspector.sSysCell.tierLabel === 'CRITICAL'
                    ? 'CRITICAL'
                    : activeSectorInspector.sector.openFindings > 0
                    ? 'WARNING'
                    : 'VERIFIED'
                }
                size="sm"
              />
            </div>
            <h4 className="text-sm font-sans font-bold text-gray-100">{activeSectorInspector.sector.name}</h4>
            <p className="text-xs text-gray-400">Mapped Regimes: {activeSectorInspector.sector.frameworks}</p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 tabular-nums">
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Sector S_sys</span>
              <span className={`text-sm font-bold mt-1 block ${activeSectorInspector.sSysCell.text}`}>
                {activeSectorInspector.sectorSSys.toFixed(4)}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Sector G-SRI</span>
              <span className={`text-sm font-bold mt-1 block ${activeSectorInspector.gSriCell.text}`}>
                {activeSectorInspector.sectorGSri.toFixed(4)}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Adherence</span>
              <span className="text-sm font-bold mt-1 block text-emerald-400">
                {activeSectorInspector.effectiveCompliance}%
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-900 border border-gray-800 text-xs">
            <span className="text-gray-300">Active Open Findings</span>
            <span className={`font-bold ${activeSectorInspector.sector.openFindings > 0 ? 'text-amber-300' : 'text-emerald-400'}`}>
              {activeSectorInspector.sector.openFindings} findings
            </span>
          </div>
        </div>
      ) : activeInspector && (
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono text-xs font-bold">
                {activeInspector.domain.id}
              </span>
              <StatusBadge
                status={
                  activeInspector.sSysCell.tierLabel === 'CRITICAL' ||
                  activeInspector.gSriCell.tierLabel === 'CRITICAL'
                    ? 'CRITICAL'
                    : activeInspector.domain.status
                }
                size="sm"
              />
            </div>
            <h4 className="text-sm font-bold text-gray-100">{activeInspector.domain.name}</h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              {activeInspector.domain.shortDescription}
            </p>
            <div className="text-[11px] font-mono text-gray-300 pt-1">
              Lead Architect:{' '}
              <span className="text-cyan-300">{activeInspector.domain.leadArchitect}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 font-mono tabular-nums self-start">
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Domain S_sys</span>
              <span className={`text-sm font-bold mt-1 block ${activeInspector.sSysCell.text}`}>
                {activeInspector.domainSSys.toFixed(4)}
              </span>
              <span className="text-[10px] text-gray-500">
                {activeInspector.sSysUtil.toFixed(1)}% of limit
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Domain G-SRI</span>
              <span className={`text-sm font-bold mt-1 block ${activeInspector.gSriCell.text}`}>
                {activeInspector.domainGSri.toFixed(4)}
              </span>
              <span className="text-[10px] text-gray-500">
                {activeInspector.gSriUtil.toFixed(1)}% of limit
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Compliance</span>
              <span className="text-sm font-bold mt-1 block text-emerald-400">
                {activeInspector.effectiveCompliance}%
              </span>
              <span className="text-[10px] text-gray-500">
                {activeInspector.domain.openFindingsCount} open findings
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-mono font-bold text-gray-300 uppercase flex items-center gap-1.5">
              {activeInspector.domain.openFindingsCount > 0 ? (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>Sub-Controls ({activeInspector.domain.subControls.length})</span>
            </div>
            <div className="space-y-1">
              {activeInspector.domain.subControls.map((sub) => (
                <div
                  key={sub.id}
                  className="px-2.5 py-1.5 rounded bg-gray-900 border border-gray-800 flex items-center justify-between gap-2 text-[11px]"
                >
                  <div className="truncate">
                    <span className="font-mono font-bold text-cyan-300 mr-1.5">{sub.id}</span>
                    <span className="text-gray-200">{sub.title}</span>
                  </div>
                  <span className="font-mono text-[10px] text-gray-400 shrink-0 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {sub.oscalControlId}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
