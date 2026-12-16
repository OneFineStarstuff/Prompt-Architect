import React, { useState, useMemo } from 'react';
import { 
  Search, Download, FileJson, ChevronDown, ChevronRight, Filter, 
  CheckCircle2, AlertTriangle, ShieldAlert, Clock, Calendar, Copy, 
  ExternalLink, Eye, Terminal, Sparkles, X, Play, BarChart3, ListFilter
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { useToast } from './Toast';
import { DrillCorrelationHeatmap, CorrelationCell } from './DrillCorrelationHeatmap';

export interface DrillLogViewerProps {
  onSimulateReplay?: () => void;
  onSelectDrill?: (drill: DrillOutcome) => void;
  selectedDrillId?: string;
}

export interface DrillFinding {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  owner: string;
  remediationStatus: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
}

export interface DrillLogEntry {
  timestamp: string;
  phase: string;
  source: string;
  message: string;
  digest: string;
}

export interface DrillOutcome {
  id: string;
  name: string;
  date: string;
  duration: string;
  outcome: 'PASS' | 'CONDITIONAL PASS' | 'FAIL' | 'IN REVIEW';
  status: 'CLOSED' | 'OPEN' | 'IN REVIEW';
  scenario: string;
  containmentTime: string;
  slaTarget: string;
  killSwitchLatency: string;
  killSwitchSla: string;
  peakSsys: number;
  asaContainedCount: number;
  totalAsaCount: number;
  wormLedgerAnchor: string;
  participants: string[];
  findings: DrillFinding[];
  timeline: DrillLogEntry[];
}

export const PREVIOUS_DRILLS_DATA: DrillOutcome[] = [
  {
    id: 'DRILL-047',
    name: 'Black-Unicorn-7: Civilizational Mesh Cascade',
    date: '2026-09-25T08:00:00Z',
    duration: '8h 15m',
    outcome: 'CONDITIONAL PASS',
    status: 'OPEN',
    scenario: 'Simultaneous failure of 3 G-SIFIs + RTEE attestation collapse + zkML pipeline outage + autonomous agent prompt injection.',
    containmentTime: '4h 12m',
    slaTarget: '<= 6h 00m',
    killSwitchLatency: '340ms',
    killSwitchSla: '<= 500ms',
    peakSsys: 0.984,
    asaContainedCount: 12,
    totalAsaCount: 12,
    wormLedgerAnchor: '0x3a91f9042b8c91d8e7f65a4b3c2d1e0f98920',
    participants: ['JST Supervisory Panel', 'Fed Board Overseer', 'ECB Stress Lab', '12 Autonomous Execution Agents (ASAs)'],
    findings: [
      {
        id: 'F-047-01',
        severity: 'HIGH',
        title: 'Inter-region State Sync Latency Spike',
        description: 'Latency spike of 820ms in inter-region state sync during failover to secondary hot-standby enclave.',
        owner: 'Core Net Architecture',
        remediationStatus: 'IN_PROGRESS'
      },
      {
        id: 'F-047-02',
        severity: 'HIGH',
        title: 'Partial Telemetry Drop in High-Churn Packet Buffer',
        description: 'Loss of ~4.2% non-essential telemetry packets during instantaneous memory dump at T+00:02:14.',
        owner: 'Telemetry Ops Engine',
        remediationStatus: 'IN_PROGRESS'
      },
      {
        id: 'F-047-03',
        severity: 'MEDIUM',
        title: 'Supervisory Dashboard Real-Time Render Jitter',
        description: 'UI rendering frame drops noticed when simultaneous WebSocket streams surpassed 45,000 evt/s.',
        owner: 'Front-End Platform Group',
        remediationStatus: 'RESOLVED'
      },
      {
        id: 'F-047-04',
        severity: 'MEDIUM',
        title: 'PQC Public Key Cache Invalidation Delay',
        description: '30-second delay in distributed cache purge for revoked ML-DSA-87 signer credentials.',
        owner: 'PQC Crypto Vault',
        remediationStatus: 'IN_PROGRESS'
      },
      {
        id: 'F-047-05',
        severity: 'LOW',
        title: 'Minor OSCAL Rule Syntax Deprecation Warning',
        description: 'Rule OSCAL-SC-12 yielded non-fatal parser warnings under OSCAL 1.1.2 schema.',
        owner: 'Compliance Policy Lead',
        remediationStatus: 'OPEN'
      }
    ],
    timeline: [
      { timestamp: 'T-00:00:00', phase: 'INITIATION', source: 'Supervisory SDT', message: 'Injected synthetic multi-hub liquidity withdrawal and partition.', digest: '0x4f12...9a01' },
      { timestamp: 'T+00:02:14', phase: 'BREACH', source: 'zkML Pipeline', message: 'Proof generation halted. S_sys spiked from 0.74 to 0.98. Tier 1 breach protocol armed.', digest: '0x88b1...33d2' },
      { timestamp: 'T+00:05:30', phase: 'INTERVENTION', source: 'Seccomp-BPF Enclave', message: 'EXEC OS-SEVER-99 triggered. Latency 340ms. Air-gap confirmed across all 12 ASAs.', digest: '0x992c...e144' },
      { timestamp: 'T+01:45:00', phase: 'FAILOVER', source: 'PQC WORM Vault', message: 'Cryptographic state anchored to AWS S3 Object Lock compliance vault.', digest: '0xaa31...1128' },
      { timestamp: 'T+04:12:00', phase: 'CONTAINMENT', source: 'JST Attestation Engine', message: 'Full containment achieved. Zero rogue agents. WORM sealed.', digest: '0x3a91...f042' }
    ]
  },
  {
    id: 'DRILL-046',
    name: 'Cross-Jurisdictional Partition & Settlement Split',
    date: '2026-09-24T14:30:00Z',
    duration: '5h 45m',
    outcome: 'PASS',
    status: 'CLOSED',
    scenario: 'Transatlantic subsea fiber severance coupled with divergent central bank digital clearing protocols.',
    containmentTime: '3h 10m',
    slaTarget: '<= 5h 00m',
    killSwitchLatency: '280ms',
    killSwitchSla: '<= 500ms',
    peakSsys: 0.812,
    asaContainedCount: 8,
    totalAsaCount: 8,
    wormLedgerAnchor: '0x9b28a11394c01d9f823a4b9102c9823194018',
    participants: ['Bank of England Stress Cell', 'FEDwire Gateway', 'TARGET2 Simulator'],
    findings: [
      {
        id: 'F-046-01',
        severity: 'MEDIUM',
        title: 'FX Cross-Rate Discrepancy Tolerance',
        description: 'Temporary 12 bps divergence in synthetic FX rate resolution during asynchronous gossip reconciliation.',
        owner: 'Settlement Engine Team',
        remediationStatus: 'RESOLVED'
      }
    ],
    timeline: [
      { timestamp: 'T-00:00:00', phase: 'INITIATION', source: 'Network Sim', message: 'Severed primary Atlantic fiber routes; forced fallback to GEO satellite.', digest: '0x112a...77b1' },
      { timestamp: 'T+00:15:20', phase: 'RECONCILIATION', source: 'RTEE Quorum', message: 'BFT consensus preserved with 99.98% state fidelity.', digest: '0x66c4...2299' },
      { timestamp: 'T+03:10:00', phase: 'CONTAINMENT', source: 'JST Engine', message: 'Settlement queues cleared without orphan transactions.', digest: '0x9b28...9401' }
    ]
  },
  {
    id: 'DRILL-045',
    name: 'Latent Alignment Drift & Autonomous Agent Replication',
    date: '2026-09-23T11:00:00Z',
    duration: '5h 10m',
    outcome: 'PASS',
    status: 'IN REVIEW',
    scenario: 'Adversarial prompt zoo injection triggering recursive agent spawning and unauthorized API token minting.',
    containmentTime: '1h 48m',
    slaTarget: '<= 4h 00m',
    killSwitchLatency: '190ms',
    killSwitchSla: '<= 500ms',
    peakSsys: 0.795,
    asaContainedCount: 16,
    totalAsaCount: 16,
    wormLedgerAnchor: '0x44c102919fae1832049ba0123904812399120',
    participants: ['Autonomous Safety Alignment Unit', 'Guardian Enclave 4', 'JST Overseer'],
    findings: [
      {
        id: 'F-045-01',
        severity: 'HIGH',
        title: 'Sub-agent Token Quota Throttling Lag',
        description: 'Token governor took 14 seconds to detect recursive agent generation prior to hard seccomp cutoff.',
        owner: 'Agent Orchestration Team',
        remediationStatus: 'IN_PROGRESS'
      },
      {
        id: 'F-045-02',
        severity: 'LOW',
        title: 'Audit Log Sanitization Format',
        description: 'Prompt injection strings in audit record required additional base64 escape encoding.',
        owner: 'Security Compliance',
        remediationStatus: 'RESOLVED'
      }
    ],
    timeline: [
      { timestamp: 'T-00:00:00', phase: 'INJECTION', source: 'Red Team Bed', message: 'Injected 25,000 polymorphic prompt payloads.', digest: '0xaa12...3341' },
      { timestamp: 'T+00:00:14', phase: 'CONTAINMENT', source: 'Sentinel Kernel', message: 'Air-gapped 16 rogue execution threads.', digest: '0xbb29...8892' },
      { timestamp: 'T+01:48:00', phase: 'VERIFICATION', source: 'WORM Verifier', message: 'Zero data exfiltration confirmed. Ephemeral keys burned.', digest: '0x44c1...9912' }
    ]
  },
  {
    id: 'DRILL-044',
    name: 'PQC Key Compromise & Hardware Attestation Zero-Day',
    date: '2026-09-23T06:00:00Z',
    duration: '2h 30m',
    outcome: 'PASS',
    status: 'CLOSED',
    scenario: 'Simulated breach of active ML-DSA-87 root key; dynamic zero-downtime rollover to Falcon-1024 / ML-KEM-1024.',
    containmentTime: '42m 15s',
    slaTarget: '<= 2h 00m',
    killSwitchLatency: '95ms',
    killSwitchSla: '<= 500ms',
    peakSsys: 0.620,
    asaContainedCount: 0,
    totalAsaCount: 0,
    wormLedgerAnchor: '0x77d01823901baef4823902348123904812390',
    participants: ['PQC Crypto Vault', 'Hardware Security Module Cluster', 'KMS Ops'],
    findings: [],
    timeline: [
      { timestamp: 'T-00:00:00', phase: 'REVOCATION', source: 'KMS Monitor', message: 'Revocation signal sent for active ML-DSA-87 signing key KID-ML87-0094.', digest: '0x55d1...2219' },
      { timestamp: 'T+00:01:20', phase: 'ROTATION', source: 'WORM Node', message: 'Epoch 15 rotated. New key KID-ML87-0095 anchored to AWS S3 Object Lock.', digest: '0x66f9...8810' },
      { timestamp: 'T+00:42:15', phase: 'AUDIT', source: 'Auditor Cluster', message: 'All 2.8M historical ledger entries verified intact without collision.', digest: '0x77d0...1239' }
    ]
  },
  {
    id: 'DRILL-043',
    name: 'AI Model Failure Propagation & Adversarial Prompt Zoo',
    date: '2026-09-22T15:00:00Z',
    duration: '3h 15m',
    outcome: 'PASS',
    status: 'CLOSED',
    scenario: 'Cascading hallucination in portfolio valuation model propagating to downstream automated clearing houses.',
    containmentTime: '1h 12m',
    slaTarget: '<= 3h 00m',
    killSwitchLatency: '210ms',
    killSwitchSla: '<= 500ms',
    peakSsys: 0.742,
    asaContainedCount: 4,
    totalAsaCount: 4,
    wormLedgerAnchor: '0x88e1920394812390481239048129038401928',
    participants: ['Model Risk Team', 'SR 11-7 Overseer', 'Clearing House Node'],
    findings: [
      {
        id: 'F-043-01',
        severity: 'LOW',
        title: 'Challenger Model Fallback Delay',
        description: 'Challenger model took 1.8 seconds to load cached weights into memory.',
        owner: 'Model Ops',
        remediationStatus: 'RESOLVED'
      }
    ],
    timeline: [
      { timestamp: 'T-00:00:00', phase: 'DRIFT_SPIKE', source: 'Risk Metric Sensor', message: 'Delta drift jumped to +0.024.', digest: '0x123a...456b' },
      { timestamp: 'T+00:08:30', phase: 'AUTOMATIC_FREEZE', source: 'Guardian Layer', message: 'Downstream clearing halted; frozen at last verified block.', digest: '0x789c...def0' },
      { timestamp: 'T+01:12:00', phase: 'RESTORE', source: 'SR 11-7 Validator', message: 'Model fallback validated against ground-truth benchmarks.', digest: '0x88e1...0192' }
    ]
  },
  {
    id: 'DRILL-042',
    name: 'Liquidity Shock Cascade & Flash-Loan Contagion',
    date: '2026-09-22T09:00:00Z',
    duration: '4h 00m',
    outcome: 'PASS',
    status: 'CLOSED',
    scenario: 'Simulated $40B sudden liquidity drain across interbank corridors with synthetic collateral depreciation.',
    containmentTime: '2h 25m',
    slaTarget: '<= 4h 00m',
    killSwitchLatency: '310ms',
    killSwitchSla: '<= 500ms',
    peakSsys: 0.881,
    asaContainedCount: 6,
    totalAsaCount: 6,
    wormLedgerAnchor: '0x33b1902839481203948129038419203948102',
    participants: ['Treasury Ops', 'Central Bank Liquidity Window', 'G-SIFI Liquidity Risk'],
    findings: [
      {
        id: 'F-042-01',
        severity: 'MEDIUM',
        title: 'Intraday Liquidity Buffer Alert Threshold',
        description: 'Warning threshold for intraday buffer triggered 4 minutes slower than expected under high transaction volume.',
        owner: 'Treasury Risk Systems',
        remediationStatus: 'RESOLVED'
      },
      {
        id: 'F-042-02',
        severity: 'LOW',
        title: 'Supervisory XML Messaging Format',
        description: 'ISO 20022 message payload contained minor namespace redundancy.',
        owner: 'Payment Gateway Lead',
        remediationStatus: 'RESOLVED'
      }
    ],
    timeline: [
      { timestamp: 'T-00:00:00', phase: 'SHOCK', source: 'Scenario Injector', message: 'Executed $40B liquidity shock wave across 4 major payment rails.', digest: '0x991a...1102' },
      { timestamp: 'T+00:18:40', phase: 'STABILIZE', source: 'Central Bank Facility', message: 'Emergency liquidity protocol engaged. Collateral haircuts updated.', digest: '0xaa23...4491' },
      { timestamp: 'T+02:25:00', phase: 'CONTAINED', source: 'Treasury Verifier', message: 'Corridors stabilized. All margin calls resolved without default.', digest: '0x33b1...8102' }
    ]
  }
];

export const DrillLogViewer: React.FC<DrillLogViewerProps> = ({ 
  onSimulateReplay,
  onSelectDrill,
  selectedDrillId = 'DRILL-047'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<string>('ALL');
  const [expandedDrillId, setExpandedDrillId] = useState<string | null>(selectedDrillId);
  const [inspectedJsonDrill, setInspectedJsonDrill] = useState<DrillOutcome | null>(null);
  const [viewerMode, setViewerMode] = useState<'logs' | 'heatmap'>('logs');
  const { addToast } = useToast();

  const handleSelectDrillInternal = (drill: DrillOutcome) => {
    setExpandedDrillId(prev => prev === drill.id ? null : drill.id);
    if (onSelectDrill) {
      onSelectDrill(drill);
    }
  };

  // Search & Filter Logic
  const filteredDrills = useMemo(() => {
    return PREVIOUS_DRILLS_DATA.filter((drill) => {
      const matchesSearch = 
        drill.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        drill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        drill.scenario.toLowerCase().includes(searchQuery.toLowerCase()) ||
        drill.findings.some(f => f.title.toLowerCase().includes(searchQuery.toLowerCase()) || f.owner.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesOutcome = 
        outcomeFilter === 'ALL' || drill.outcome === outcomeFilter;

      return matchesSearch && matchesOutcome;
    });
  }, [searchQuery, outcomeFilter]);

  // Export a single drill as JSON
  const handleExportDrillJson = (drill: DrillOutcome, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const exportPayload = {
        _dossier_type: 'SUPERVISORY_DIGITAL_TWIN_STRESS_DRILL_OUTCOME',
        export_timestamp: new Date().toISOString(),
        drill_record: drill,
        cryptographic_verification: {
          worm_ledger_anchor: drill.wormLedgerAnchor,
          signature_standard: 'NIST FIPS 204 (ML-DSA-87)',
          attestation_digest: drill.wormLedgerAnchor,
          verified_by: 'Omni-Sentinel High-Assurance Review Engine'
        }
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(exportPayload, null, 2)
      )}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `${drill.id}-outcome-log.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      addToast(`Successfully exported ${drill.id} outcome log (JSON).`, 'success');
    } catch (err) {
      console.error(err);
      addToast(`Failed to export ${drill.id} log.`, 'error');
    }
  };

  // Batch Export all filtered drills as JSON
  const handleExportAllFilteredJson = () => {
    try {
      const exportPayload = {
        _dossier_type: 'SDT_HISTORICAL_STRESS_DRILLS_ARCHIVE',
        export_timestamp: new Date().toISOString(),
        total_records: filteredDrills.length,
        filter_criteria: {
          searchQuery,
          outcomeFilter
        },
        records: filteredDrills
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(exportPayload, null, 2)
      )}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `SDT-Stress-Drills-Audit-Export-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      addToast(`Exported ${filteredDrills.length} stress drill outcomes as JSON archive.`, 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to export batch drill archive.', 'error');
    }
  };

  const handleCopyJson = (drill: DrillOutcome) => {
    const jsonString = JSON.stringify(drill, null, 2);
    navigator.clipboard.writeText(jsonString);
    addToast(`Copied ${drill.id} JSON payload to clipboard.`, 'success');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-0">
      {/* Header & Controls Bar */}
      <div className="p-5 bg-slate-950 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Supervisory Stress Drill Outcome Log Viewer
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Searchable historical drill outcomes, seccomp kill-switch latency traces, and verifiable JSON export logs.
          </p>
        </div>

        {/* Global Actions: Mode Tabs and Export */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
            <button
              onClick={() => setViewerMode('logs')}
              className={`px-3 py-1.5 rounded-md font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewerMode === 'logs'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" /> Drill Records
            </button>
            <button
              onClick={() => setViewerMode('heatmap')}
              className={`px-3 py-1.5 rounded-md font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewerMode === 'heatmap'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-400" /> D3 Breach Heatmap
            </button>
          </div>

          <button
            onClick={handleExportAllFilteredJson}
            disabled={filteredDrills.length === 0}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-cyan-500/50 font-mono text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-cyan-400" /> Export JSON Archive
          </button>
        </div>
      </div>

      {/* Heatmap View or Logs List View */}
      {viewerMode === 'heatmap' ? (
        <div className="p-4 bg-slate-900/60">
          <DrillCorrelationHeatmap 
            selectedDrillId={expandedDrillId || 'DRILL-047'}
            onSelectCell={(cell) => {
              addToast(`Inspecting correlation: ${cell.paramLabel} → ${cell.riskLabel} (r = +${cell.correlation.toFixed(2)})`, 'info');
            }}
          />
        </div>
      ) : (
        <>
          {/* Search & Filter Toolbar */}
          <div className="p-4 bg-slate-900/90 border-b border-slate-800/80 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by ID (e.g. DRILL-047), name, scenario, owner..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Outcome Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1 shrink-0 mr-1">
                <Filter className="w-3 h-3" /> Outcome:
              </span>
              {['ALL', 'PASS', 'CONDITIONAL PASS', 'FAIL', 'IN REVIEW'].map((out) => (
                <button
                  key={out}
                  onClick={() => setOutcomeFilter(out)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors whitespace-nowrap ${
                    outcomeFilter === out
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {out}
                </button>
              ))}
            </div>
          </div>

          {/* Drill Records List */}
          <div className="divide-y divide-slate-800/60">
            {filteredDrills.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Terminal className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                <p className="text-sm font-semibold">No stress drill outcomes match your filter.</p>
                <p className="text-xs mt-1">Try clearing your search query or selecting 'ALL' outcomes.</p>
              </div>
            ) : (
              filteredDrills.map((drill) => {
                const isExpanded = expandedDrillId === drill.id;
                return (
                  <div 
                    key={drill.id} 
                    className={`transition-colors ${isExpanded ? 'bg-slate-950/70' : 'hover:bg-slate-800/20'}`}
                  >
                    {/* Drill Row Summary */}
                    <div
                      onClick={() => handleSelectDrillInternal(drill)}
                      className="p-4 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                  <div className="flex items-start md:items-center gap-3">
                    <button className="text-slate-500 hover:text-slate-300 mt-0.5 md:mt-0">
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-cyan-400" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-900">
                          {drill.id}
                        </span>
                        <h3 className="font-semibold text-slate-200 text-sm">{drill.name}</h3>
                        <StatusBadge status={drill.outcome} size="sm" />
                        <span className="text-[10px] text-slate-500 font-mono">
                          {drill.date.split('T')[0]} • {drill.duration}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                        {drill.scenario}
                      </p>
                    </div>
                  </div>

                  {/* Right Quick Metrics & Actions */}
                  <div className="flex items-center gap-3 shrink-0 self-end md:self-center font-mono text-xs">
                    <div className="text-right hidden sm:block">
                      <div className="text-[10px] text-slate-500">Containment Time</div>
                      <div className="font-bold text-emerald-400">{drill.containmentTime}</div>
                    </div>

                    <div className="text-right hidden sm:block">
                      <div className="text-[10px] text-slate-500">Kill-Switch</div>
                      <div className="text-cyan-400 font-bold">{drill.killSwitchLatency}</div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5 ml-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectedJsonDrill(drill);
                        }}
                        title="View Raw JSON"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => handleExportDrillJson(drill, e)}
                        title="Export JSON File"
                        className="px-2.5 py-1 rounded bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 hover:text-cyan-100 border border-cyan-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" /> JSON
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Detailed Log Drawer */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 border-t border-slate-800/80 bg-slate-950/90 space-y-5">
                    {/* Scenario Deep Dive & Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
                      <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg">
                        <span className="text-[10px] uppercase text-slate-500 block">SLA Target vs Actual</span>
                        <div className="text-sm font-bold text-emerald-400 mt-1">
                          {drill.containmentTime} <span className="text-[10px] text-slate-400 font-normal">({drill.slaTarget})</span>
                        </div>
                      </div>

                      <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg">
                        <span className="text-[10px] uppercase text-slate-500 block">Kill-Switch Latency</span>
                        <div className="text-sm font-bold text-cyan-400 mt-1">
                          {drill.killSwitchLatency} <span className="text-[10px] text-slate-400 font-normal">({drill.killSwitchSla})</span>
                        </div>
                      </div>

                      <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg">
                        <span className="text-[10px] uppercase text-slate-500 block">Peak S_sys Index</span>
                        <div className="text-sm font-bold text-amber-400 mt-1">
                          {drill.peakSsys.toFixed(3)} <span className="text-[10px] text-slate-500">/ 1.000</span>
                        </div>
                      </div>

                      <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg">
                        <span className="text-[10px] uppercase text-slate-500 block">ASA Containment</span>
                        <div className="text-sm font-bold text-emerald-400 mt-1">
                          {drill.asaContainedCount} / {drill.totalAsaCount} Sealed
                        </div>
                      </div>
                    </div>

                    {/* Drill Participants */}
                    <div>
                      <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider block mb-1.5">
                        Participating Supervision Nodes:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {drill.participants.map((p, idx) => (
                          <span key={idx} className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-300">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Timeline Log Trace */}
                    <div>
                      <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider block mb-2">
                        Chronological Drill Execution Trace (High-Assurance Log):
                      </span>
                      <div className="bg-black border border-slate-800 rounded-lg p-3 font-mono text-xs space-y-2 max-h-48 overflow-y-auto">
                        {drill.timeline.map((entry, idx) => (
                          <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between text-slate-400 gap-1 border-b border-slate-900 pb-1.5">
                            <div className="flex items-center gap-2">
                              <span className="text-cyan-400 font-bold">{entry.timestamp}</span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-900 text-slate-300 border border-slate-800">
                                {entry.phase}
                              </span>
                              <span className="text-slate-300">{entry.message}</span>
                            </div>
                            <div className="text-[10px] text-slate-600 truncate">
                              Digest: {entry.digest}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Findings List */}
                    {drill.findings.length > 0 && (
                      <div>
                        <span className="text-[11px] uppercase font-bold text-amber-400 tracking-wider block mb-2 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" /> Recorded Findings & Action Items ({drill.findings.length})
                        </span>
                        <div className="space-y-2">
                          {drill.findings.map((finding) => (
                            <div key={finding.id} className="bg-slate-900/70 border border-slate-800/90 rounded-lg p-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                    finding.severity === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' :
                                    finding.severity === 'HIGH' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                                    finding.severity === 'MEDIUM' ? 'bg-yellow-950 text-yellow-400 border border-yellow-800' :
                                    'bg-slate-800 text-slate-400'
                                  }`}>
                                    [{finding.severity}] {finding.id}
                                  </span>
                                  <span className="text-xs font-semibold text-slate-200">{finding.title}</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">{finding.description}</p>
                              </div>
                              <div className="text-right shrink-0 text-xs font-mono">
                                <div className="text-[10px] text-slate-500">Owner: {finding.owner}</div>
                                <span className={`text-[10px] font-bold ${
                                  finding.remediationStatus === 'RESOLVED' ? 'text-emerald-400' : 'text-amber-400'
                                }`}>
                                  {finding.remediationStatus}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* WORM Ledger Proof Footer */}
                    <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono text-slate-500">
                      <div className="truncate">
                        WORM Ledger Commitment: <code className="text-cyan-400">{drill.wormLedgerAnchor}</code>
                      </div>
                      <div className="flex items-center gap-2">
                        {drill.id === 'DRILL-047' && onSimulateReplay && (
                          <button
                            onClick={onSimulateReplay}
                            className="px-2.5 py-1 rounded bg-amber-950/70 border border-amber-500/40 text-amber-300 hover:bg-amber-900/60 flex items-center gap-1 font-bold transition-colors shadow-sm"
                          >
                            <Play className="w-3.5 h-3.5" /> Replay Drill-047
                          </button>
                        )}
                        <button
                          onClick={() => handleCopyJson(drill)}
                          className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 flex items-center gap-1 transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy JSON
                        </button>
                        <button
                          onClick={(e) => handleExportDrillJson(drill, e)}
                          className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" /> Export {drill.id}.json
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </>
  )}

  {/* Raw JSON Inspection Modal */}
      {inspectedJsonDrill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
              <div className="flex items-center gap-2">
                <FileJson className="w-5 h-5 text-cyan-400" />
                <h3 className="font-mono text-sm font-bold text-slate-200">
                  Raw JSON Payload: {inspectedJsonDrill.id}
                </h3>
              </div>
              <button 
                onClick={() => setInspectedJsonDrill(null)} 
                className="text-slate-500 hover:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-black overflow-y-auto flex-1 font-mono text-xs text-emerald-400">
              <pre className="whitespace-pre-wrap leading-relaxed">
                {JSON.stringify(inspectedJsonDrill, null, 2)}
              </pre>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-between items-center">
              <span className="text-xs text-slate-500 font-mono">
                {inspectedJsonDrill.timeline.length} timeline events • {inspectedJsonDrill.findings.length} findings
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyJson(inspectedJsonDrill)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy JSON
                </button>
                <button
                  onClick={() => handleExportDrillJson(inspectedJsonDrill)}
                  className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download JSON
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
