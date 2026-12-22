import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RISK_CONSTELLATION_NODES,
  AGENT_DRIFT_DATA
} from '../data/gienData';
import { useGovernance } from '../contexts/GovernanceContext';
import { RiskIndexItem } from '../types/gien';
import { StatusBadge } from '../components/common/StatusBadge';
import { SparklineChart } from '../components/common/SparklineChart';
import { RadarChart } from '../components/common/RadarChart';
import { RiskConstellation } from '../components/common/RiskConstellation';
import { D3RechartsTelemetryPanel } from '../components/common/D3RechartsTelemetryPanel';
import { D3RadialCorrelationHeatmap } from '../components/common/D3RadialCorrelationHeatmap';
import { RiskThresholdConfigPanel } from '../components/common/RiskThresholdConfigPanel';
import { ContinuousMonitoringLoopsPanel } from '../components/common/ContinuousMonitoringLoopsPanel';
import { DetailDrawer } from '../components/common/DetailDrawer';
import {
  DEFAULT_GSRI_INCIDENTS,
  exportGsriIncidentReportCSV,
  exportGsriIncidentReportJSON,
} from '../utils/systemicRiskCsvExporter';
import {
  RegulatoryTermTooltip,
  AutoHighlightRegulatoryTerms
} from '../components/common/RegulatoryTermTooltip';
import {
  Activity,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Info,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Bot,
  Download,
  FileSpreadsheet,
  FileJson,
  Code,
  ArrowRight,
  FlaskConical,
  PackageCheck,
} from 'lucide-react';

export const RiskIndicesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    liveRiskIndices,
    overallGovernancePosture,
    role,
    computeMode,
    promptArchitectTelemetry,
  } = useGovernance();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'systemic' | 'existential' | 'agent'>('all');
  const [activeDrawerIndex, setActiveDrawerIndex] = useState<RiskIndexItem | null>(null);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [incidentSeverityFilter, setIncidentSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  const [incidentExportNotice, setIncidentExportNotice] = useState<string | null>(null);

  const filteredIndices = liveRiskIndices.filter((idx) => {
    if (selectedCategory === 'systemic') {
      return ['s_sys', 'g_sri', 'c_sri', 'ccr_i', 'cgr_i'].includes(idx.id);
    }
    if (selectedCategory === 'existential') {
      return ['p_doom', 'p_doom_kernel', 'p_sri', 'g_sri_vii'].includes(idx.id);
    }
    if (selectedCategory === 'agent') {
      return ['a_sri', 'delta_drift', 'delta_oscal'].includes(idx.id);
    }
    return true;
  });

  const toggleExpand = (id: string) => {
    setExpandedCardId(expandedCardId === id ? null : id);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-indigo-400" />
            <span>Systemic Risk Telemetry & Algorithmic Indices</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Real-time multi-dimensional risk monitoring covering cross-agent coupling, catastrophic bounds, and embedding drift.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-900 rounded-lg border border-gray-800 text-xs font-mono">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              selectedCategory === 'all'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            All Indices (12)
          </button>
          <button
            onClick={() => setSelectedCategory('systemic')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              selectedCategory === 'systemic'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Macro Systemic
          </button>
          <button
            onClick={() => setSelectedCategory('existential')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              selectedCategory === 'existential'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Existential / Kernel
          </button>
          <button
            onClick={() => setSelectedCategory('agent')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              selectedCategory === 'agent'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Agent & Drift
          </button>
        </div>
      </div>

      {/* PROMPT ARCHITECT LIVE TELEMETRY & COUPLING BRIDGE */}
      <section className="p-4 rounded-xl bg-gray-900 border border-indigo-800/60 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Code className="w-4 h-4 text-cyan-400" />
            <div>
              <h2 className="text-xs font-bold text-gray-100 uppercase tracking-wider font-mono">
                PromptArchitect Live Safety &amp; Drift Coupling
              </h2>
              <p className="text-[11px] text-gray-400">
                Active template <span className="text-cyan-300 font-mono">{promptArchitectTelemetry.activeTemplateName}</span> (branch{' '}
                <span className="text-emerald-300 font-mono">{promptArchitectTelemetry.branch}</span>) · Updated {promptArchitectTelemetry.lastUpdatedUTC}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <button
              type="button"
              onClick={() => navigate('/prompt-architect?tab=sandbox')}
              className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-amber-300 border border-gray-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Open Sandbox</span>
              <ArrowRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/prompt-architect?tab=validation')}
              className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-cyan-300 border border-gray-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Prompt Validation</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/submission-packages')}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <PackageCheck className="w-3.5 h-3.5" />
              <span>Submission Packages</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs font-mono tabular-nums">
          <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
            <span className="text-[10px] text-gray-400 uppercase block">Prompt Safety</span>
            <span
              className={`text-lg font-bold ${
                promptArchitectTelemetry.safetyScore >= 85
                  ? 'text-emerald-400'
                  : promptArchitectTelemetry.safetyScore >= 70
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {promptArchitectTelemetry.safetyScore}/100
            </span>
          </div>
          <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
            <span className="text-[10px] text-gray-400 uppercase block">OPA Policy Gate</span>
            <span className="text-lg font-bold text-cyan-300">
              {promptArchitectTelemetry.opaPassPct}%
            </span>
          </div>
          <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
            <span className="text-[10px] text-gray-400 uppercase block">Prompt S_sys Coupling</span>
            <span
              className={`text-lg font-bold ${
                promptArchitectTelemetry.predictedSSys <= 0.06 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {promptArchitectTelemetry.predictedSSys.toFixed(4)}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
            <span className="text-[10px] text-gray-400 uppercase block">Sandbox Runs</span>
            <span className="text-lg font-bold text-gray-100">
              {promptArchitectTelemetry.sandboxRunCount}
            </span>
            <span className="text-[10px] text-gray-400 block truncate">
              {promptArchitectTelemetry.lastSandboxMode === 'idle'
                ? 'Ready for live check'
                : `${promptArchitectTelemetry.lastSandboxModel} (${promptArchitectTelemetry.lastSandboxMode})`}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
            <span className="text-[10px] text-gray-400 uppercase block">Versions / OSCAL</span>
            <span className="text-lg font-bold text-indigo-300">
              {promptArchitectTelemetry.versionCount}v / {promptArchitectTelemetry.oscalExportCount} exp
            </span>
          </div>
        </div>
      </section>

      {/* CUSTOM SAFETY THRESHOLD CONFIGURATION PANEL */}
      <RiskThresholdConfigPanel defaultExpanded={true} />

      {/* CONTINUOUS MONITORING & ALERTING LOOPS WATCHDOG */}
      <ContinuousMonitoringLoopsPanel />

      {/* AGGREGATE RISK DASHBOARD: RADAR & CONSTELLATION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Normalized Radar / Spider Chart */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-gray-900/90 border border-gray-800 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
                Multi-Axis Systemic Radar
              </h3>
              <p className="text-[11px] text-gray-400">
                Indices normalized to statutory regulatory ceilings (1.0 = Threshold).
              </p>
            </div>
            <StatusBadge status={overallGovernancePosture} size="sm" />
          </div>

          <RadarChart indices={liveRiskIndices} size={320} />
        </div>

        {/* Right: Risk Constellation Node Graph */}
        <div className="lg:col-span-7">
          <RiskConstellation
            nodes={RISK_CONSTELLATION_NODES}
            onSelectNode={(nodeId) => {
              const match = liveRiskIndices.find((i) => i.id === nodeId);
              if (match) setActiveDrawerIndex(match);
            }}
          />
        </div>
      </section>

      {/* D3.js Powered Real-Time Radial Correlation Heat Map */}
      <D3RadialCorrelationHeatmap
        onSelectIndex={(item) => setActiveDrawerIndex(item)}
      />

      {/* D3.js & Recharts Multi-Index Historical Trajectory */}
      <D3RechartsTelemetryPanel />

      {/* ALL INDICES CARD GRID */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Active Systemic Telemetry Channels ({filteredIndices.length})
          </h2>
          <span className="text-xs font-mono text-gray-400">Sampling Rate: 100 Hz (BASELINE)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredIndices.map((item) => {
            const isExpanded = expandedCardId === item.id;
            const isWarning = item.status === 'ELEVATED';
            const isCritical = item.status === 'CRITICAL';

            let valueColor = 'text-emerald-400';
            let strokeColor = '#10B981';
            if (isWarning) {
              valueColor = 'text-amber-400';
              strokeColor = '#F59E0B';
            }
            if (isCritical) {
              valueColor = 'text-rose-400';
              strokeColor = '#EF4444';
            }

            return (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="font-mono text-base font-bold text-gray-100 mr-2">
                        <RegulatoryTermTooltip term={item.symbol}>
                          {item.symbol}
                        </RegulatoryTermTooltip>
                      </span>
                      <span className="text-xs text-gray-400 font-medium">{item.name}</span>
                    </div>
                    <StatusBadge status={item.status} size="sm" />
                  </div>

                  <div className="flex items-baseline justify-between gap-2 my-2">
                    <div className="flex items-baseline gap-1">
                      <span className={`text-2xl font-bold font-mono tracking-tight tabular-nums ${valueColor}`}>
                        {item.currentValue < 0.0001
                          ? item.currentValue.toExponential(3)
                          : item.currentValue}
                      </span>
                      {item.unit && <span className="text-xs font-mono text-gray-400">{item.unit}</span>}
                    </div>

                    <SparklineChart
                      data={item.history24h}
                      width={100}
                      height={30}
                      color={strokeColor}
                      threshold={item.threshold}
                    />
                  </div>

                  <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-3">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-gray-400">
                    <span>Threshold: {item.thresholdLabel}</span>
                    <span>Peak 24h: {item.peak24h < 0.0001 ? item.peak24h.toExponential(2) : item.peak24h}</span>
                  </div>

                  {/* Inline Expanded View */}
                  {isExpanded && (
                    <div className="pt-2 text-xs font-mono text-gray-300 space-y-2 border-t border-gray-800/60 animate-in fade-in">
                      <div>
                        <span className="text-gray-400 block text-[10px]">Methodology:</span>
                        <p className="text-[11px] leading-relaxed text-gray-300">{item.calculationMethodology}</p>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px]">Contributing Drivers:</span>
                        <ul className="list-disc list-inside text-[11px] text-gray-400 space-y-0.5">
                          {item.contributingFactors.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px]">Statutory References:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.regulatoryMappings.map((m, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded bg-gray-800 text-[10px] text-indigo-300 border border-gray-700">
                              <RegulatoryTermTooltip term={m}>{m}</RegulatoryTermTooltip>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => toggleExpand(item.id)}
                      className="text-[11px] font-mono text-gray-400 hover:text-gray-200 flex items-center gap-1"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3 h-3" /> Hide Breakdown
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3 h-3" /> Quick Breakdown
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setActiveDrawerIndex(item)}
                      className="text-[11px] font-mono text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      Full Dossier →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AUTONOMOUS SUPERVISORY AGENT DRIFT PANEL */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Bot className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-gray-100 font-mono uppercase tracking-wide">
                Autonomous Supervisory Agent Fleet Telemetry (18,940 Total Enclaves)
              </h3>
              <p className="text-xs text-gray-400">
                Continuous Wasserstein-1 semantic drift monitoring and intervention records.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono text-xs font-bold">
            100% CONTAINED
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3">Agent ID</th>
                <th className="py-2.5 px-3">Supervisory Role</th>
                <th className="py-2.5 px-3">Hardware Cluster</th>
                <th className="py-2.5 px-3 text-right">Drift (Δ_drift)</th>
                <th className="py-2.5 px-3 text-center">Containment</th>
                <th className="py-2.5 px-3">Last Attestation</th>
                <th className="py-2.5 px-3 text-right">Interventions (24h)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {AGENT_DRIFT_DATA.map((agent) => (
                <tr key={agent.agentId} className="hover:bg-gray-850/60 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-gray-100">{agent.agentId}</td>
                  <td className="py-2.5 px-3 text-gray-300">{agent.role}</td>
                  <td className="py-2.5 px-3 text-gray-400">{agent.cluster}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">
                    <span
                      className={
                        agent.driftScore > 0.04
                          ? 'text-amber-400 font-bold'
                          : 'text-emerald-400'
                      }
                    >
                      {(agent.driftScore * 100).toFixed(2)}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800">
                      {agent.containmentStatus}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-gray-400">{agent.lastAttestationUTC}</td>
                  <td className="py-2.5 px-3 text-right text-gray-400 tabular-nums">
                    {agent.interventions24h}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* G-SRI INCIDENT REPORT LEDGER & CSV/JSON EXPORT */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>G-SRI Systemic Incident Reports &amp; Regulatory Export</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Immutable G-SRI &amp; S_sys incident log with PCR_MATCH attestation state and machine-readable CSV / JSON export.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={incidentSeverityFilter}
              onChange={(e) => setIncidentSeverityFilter(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>

            <button
              type="button"
              onClick={() => {
                const filtered =
                  incidentSeverityFilter === 'ALL'
                    ? DEFAULT_GSRI_INCIDENTS
                    : DEFAULT_GSRI_INCIDENTS.filter((i) => i.severity === incidentSeverityFilter);
                const fileName = exportGsriIncidentReportCSV({
                  incidents: filtered,
                  role,
                  computeMode,
                });
                setIncidentExportNotice(`Exported G-SRI Incident Report CSV: ${fileName}`);
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Incidents CSV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const filtered =
                  incidentSeverityFilter === 'ALL'
                    ? DEFAULT_GSRI_INCIDENTS
                    : DEFAULT_GSRI_INCIDENTS.filter((i) => i.severity === incidentSeverityFilter);
                const fileName = exportGsriIncidentReportJSON({
                  incidents: filtered,
                  role,
                  computeMode,
                });
                setIncidentExportNotice(`Exported G-SRI Incident Report JSON: ${fileName}`);
              }}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>Export Incidents JSON</span>
            </button>
          </div>
        </div>

        {incidentExportNotice && (
          <div className="px-3 py-2 rounded-lg bg-emerald-950/40 border border-emerald-800/70 text-xs font-mono text-emerald-300 flex items-center justify-between">
            <span>{incidentExportNotice}</span>
            <button
              type="button"
              onClick={() => setIncidentExportNotice(null)}
              className="underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="overflow-x-auto border border-gray-800 rounded-lg">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-950 border-b border-gray-800 text-gray-400">
              <tr>
                <th className="py-2.5 px-3">Incident ID</th>
                <th className="py-2.5 px-3">Severity</th>
                <th className="py-2.5 px-3">Node / Domain</th>
                <th className="py-2.5 px-3 text-right">G-SRI</th>
                <th className="py-2.5 px-3 text-right">S_sys</th>
                <th className="py-2.5 px-3">TEE Attestation</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/70 bg-gray-950/40 text-gray-300">
              {(incidentSeverityFilter === 'ALL'
                ? DEFAULT_GSRI_INCIDENTS
                : DEFAULT_GSRI_INCIDENTS.filter((i) => i.severity === incidentSeverityFilter)
              ).map((inc) => (
                <tr key={inc.incidentId} className="hover:bg-gray-900/60">
                  <td className="py-2.5 px-3 font-bold text-cyan-300 whitespace-nowrap">
                    <div>{inc.incidentId}</div>
                    <div className="text-[10px] text-gray-500 font-normal">{inc.timestampUTC}</div>
                  </td>
                  <td className="py-2.5 px-3 font-bold whitespace-nowrap">
                    <span
                      className={
                        inc.severity === 'CRITICAL'
                          ? 'text-rose-400'
                          : inc.severity === 'HIGH'
                          ? 'text-amber-400'
                          : inc.severity === 'MEDIUM'
                          ? 'text-cyan-300'
                          : 'text-emerald-400'
                      }
                    >
                      {inc.severity}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-sans">
                    <div className="font-semibold text-gray-100">{inc.affectedNodeOrDomain}</div>
                    <div className="text-[11px] text-gray-400">{inc.summary}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums text-amber-300 font-bold">
                    {inc.gSriAtDetection.toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums text-cyan-300 font-bold">
                    {inc.sSysAtDetection.toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-[11px]">
                    <span
                      className={
                        inc.pcrMatchState === 'PCR_MATCH=TRUE'
                          ? 'text-emerald-400'
                          : 'text-amber-300'
                      }
                    >
                      {inc.pcrMatchState}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <StatusBadge
                      status={inc.remediationStatus === 'REMEDIATED' ? 'VERIFIED' : 'WARNING'}
                      size="sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* DETAIL DRAWER FOR SELECTED RISK INDEX */}
      <DetailDrawer
        isOpen={activeDrawerIndex !== null}
        onClose={() => setActiveDrawerIndex(null)}
        title={activeDrawerIndex?.name || ''}
        subtitle={`Mathematical Symbol: ${activeDrawerIndex?.symbol} · Status: ${activeDrawerIndex?.status}`}
        badge={
          activeDrawerIndex && (
            <StatusBadge status={activeDrawerIndex.status} size="sm" />
          )
        }
      >
        {activeDrawerIndex && (
          <div className="space-y-6 text-xs font-sans text-gray-200">
            {/* Top stats bar */}
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-gray-950 border border-gray-800 font-mono">
              <div>
                <span className="text-gray-400 block text-[10px]">Current Recorded Value:</span>
                <span className="text-xl font-bold text-emerald-400">
                  {activeDrawerIndex.currentValue < 0.0001
                    ? activeDrawerIndex.currentValue.toExponential(4)
                    : activeDrawerIndex.currentValue}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Statutory Warning Threshold:</span>
                <span className="text-sm font-semibold text-gray-200 mt-1 block">
                  {activeDrawerIndex.thresholdLabel}
                </span>
              </div>
            </div>

            {/* Sparkline History */}
            <div>
              <span className="text-gray-400 block text-xs font-mono uppercase mb-2">
                24-Hour Evaluation Trend History
              </span>
              <div className="p-4 rounded-lg bg-gray-950 border border-gray-800">
                <SparklineChart
                  data={activeDrawerIndex.history24h}
                  width={420}
                  height={60}
                  color="#10B981"
                  threshold={activeDrawerIndex.threshold}
                />
              </div>
            </div>

            {/* Mathematical Calculation Methodology */}
            <div className="space-y-1.5">
              <span className="text-gray-400 block text-xs font-mono uppercase">
                Mathematical Calculation Methodology
              </span>
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 font-mono text-xs text-gray-300 leading-relaxed">
                {activeDrawerIndex.calculationMethodology}
              </div>
            </div>

            {/* Contributing Macro Factors */}
            <div className="space-y-1.5">
              <span className="text-gray-400 block text-xs font-mono uppercase">
                Contributing Real-Time Drivers
              </span>
              <ul className="p-3 rounded-lg bg-gray-950 border border-gray-800 list-disc list-inside space-y-1 text-gray-300">
                {activeDrawerIndex.contributingFactors.map((factor, i) => (
                  <li key={i}>{factor}</li>
                ))}
              </ul>
            </div>

            {/* Autonomous Remediation Triggers */}
            <div className="space-y-1.5">
              <span className="text-gray-400 block text-xs font-mono uppercase">
                Autonomous Supervisory Remediation Triggers
              </span>
              <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-900/40 text-amber-200 leading-relaxed font-mono">
                {activeDrawerIndex.remediationTriggers}
              </div>
            </div>

            {/* Regulatory Mappings */}
            <div className="space-y-2">
              <span className="text-gray-400 block text-xs font-mono uppercase">
                Referencing Regulatory & Treaty Frameworks
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeDrawerIndex.regulatoryMappings.map((framework, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md bg-indigo-950/80 text-indigo-300 border border-indigo-800 font-mono text-xs"
                  >
                    {framework}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
