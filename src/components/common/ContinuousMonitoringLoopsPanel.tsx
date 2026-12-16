import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Database,
  FileCode2,
  Lock,
  Pause,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Zap,
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';

export interface MonitoringLoopDefinition {
  id: string;
  taskId: 'OS-TASK-01' | 'OS-TASK-02' | 'OS-TASK-03' | 'OS-TASK-04' | 'OS-TASK-05' | 'OS-TASK-06';
  name: string;
  domain: string;
  cadenceLabel: string;
  telemetrySource: string;
  configKey: string;
  purpose: string;
  postUpdateBehavior: string;
  remediationTrigger: string;
  remediationSteps: string[];
  icon: React.FC<{ className?: string }>;
}

interface LoopRuntimeState {
  status: 'ACTIVE' | 'PAUSED' | 'ALERTING';
  cycleCount: number;
  lastHeartbeatUTC: string;
  latencyMs: number;
  lastObservedMetric: string;
  driftWarning?: string;
}

const LOOP_DEFINITIONS: MonitoringLoopDefinition[] = [
  {
    id: 'loop-gsri-aggregator',
    taskId: 'OS-TASK-01',
    name: 'G-SRI / S_sys Telemetry Aggregator',
    domain: 'CD-02 · CD-08',
    cadenceLabel: '100 Hz Baseline / 10,000 Hz Elevated',
    telemetrySource: 'Socket.io telemetry_stream + GovernanceContext [SIMULATED]',
    configKey: 'GIEN_COMPUTE_REGIME / thresholdSettings',
    purpose:
      'Continuously polls normalized systemic risk vectors (S_sys, G-SRI, C-SRI, p(doom), Δ_drift) and compares readings against statutory regulatory ceilings.',
    postUpdateBehavior:
      'When computeMode switches to ELEVATED or thresholds tighten, sampling frequency scales immediately to 10,000 Hz and evaluates every cluster tick.',
    remediationTrigger:
      'Emits floating THRESHOLD ALERT toast, logs CRITICAL WORM audit record, and promotes circuit breaker readiness.',
    remediationSteps: [
      'Throttle StaR-MoE routing fan-out and clamp model temperature <= 0.15.',
      'Promote computeMode to ELEVATED (10,000 Hz full-trace telemetry).',
      'Dispatch ML-DSA-87 signed OSCAL v1.2.3 Assessment Results notice to Risk Quorum.',
    ],
    icon: Activity,
  },
  {
    id: 'loop-tee-attestation',
    taskId: 'OS-TASK-02',
    name: 'TEE / vTPM PCR_MATCH Attestation Verifier',
    domain: 'CD-04 · GIEN-ZTAI-02',
    cadenceLabel: 'Every 5s Enclave Quote Verification',
    telemetrySource: 'Firestore rtee_telemetry / AMD SEV-SNP / Intel TDX [SIMULATED]',
    configKey: 'PCR_MATCH=TRUE · v3.14.2-snp',
    purpose:
      'Validates hardware platform configuration register (PCR0–PCR11) quotes across 18,940 compute enclaves to verify constant-time microcode isolation.',
    postUpdateBehavior:
      'Enforces immediate quarantine of any pod failing PCR_MATCH=TRUE and activates speculative KV-cache disablement on unpatched GIEN-ZTAI-02 nodes (89% rollout).',
    remediationTrigger:
      'Sub-second enclave fencing (240 ms) + DORA Article 9 & NIS2 Article 21 supervisory escalation.',
    remediationSteps: [
      'Cordon Kubernetes node with PCR_MATCH=FALSE and revoke KMS weight decryption keys.',
      'Enforce constant-time speculative KV-cache disablement on GIEN-ZTAI-02 sockets.',
      'Emit DORA Art. 19 / NIS2 Art. 21 initial ICT telemetry snapshot to S3 WORM.',
    ],
    icon: Cpu,
  },
  {
    id: 'loop-worm-auditor',
    taskId: 'OS-TASK-03',
    name: 'pqc_worm_logger S3 Object Lock Auditor',
    domain: 'CD-05 · SEC 17a-4(f) · AU-9',
    cadenceLabel: 'Continuous Merkle-DAG Block Anchor',
    telemetrySource: 'AWS S3 Object Lock Compliance Mode + Local WORM Mirror',
    configKey: 'ML-DSA-87 (FIPS 204) + SLH-DSA (FIPS 205) · 7-Year Lock',
    purpose:
      'Verifies hash chaining, non-erasability flags, CBOM compliance (SC-12/SC-13), and dual PQC signatures (ML-DSA-87 + SLH-DSA) for every governance, prompt, and incident block.',
    postUpdateBehavior:
      'Any new prompt modification, override, or submission bundle is hashed with SHA-384 and chained into the append-only WORM ledger within one polling interval.',
    remediationTrigger:
      'Halts non-compliant release gates under EGRC-06 (fail-closed) if hash continuity or Object Lock headers degrade.',
    remediationSteps: [
      'Fail-close EGRC-06 release pipeline and halt model weight promotions.',
      'Verify S3 Object Lock Compliance-Mode headers and re-anchor last valid Merkle root.',
      'Trigger emergency FIPS 203/204 epoch key rotation ceremony if signer drift occurs.',
    ],
    icon: Lock,
  },
  {
    id: 'loop-opa-drift',
    taskId: 'OS-TASK-04',
    name: 'OPA-Rego Policy Drift Scanner',
    domain: 'CD-09 · PromptArchitect',
    cadenceLabel: 'Real-Time Template & Admission Hook',
    telemetrySource: 'useOpaPolicyDriftMonitor + OSCAL v1.2.3 Catalog',
    configKey: 'OPA v0.68+ · 1,203 Compiled Rego Rules',
    purpose:
      'Compares active PromptArchitect templates and Kubernetes admission policies against newly published OPA-Rego and OSCAL v1.2.3 control baselines.',
    postUpdateBehavior:
      'Highlights exact drifted clauses and offers one-click compliance remediation without invalidating pinned immutable prompt snapshots.',
    remediationTrigger:
      'Blocks promotion of drifted templates to production deployments and records POLICY_VIOLATION evidence.',
    remediationSteps: [
      'Block CI/CD & PromptArchitect promotion via OPA-Rego `deny` admission rule.',
      'Generate Δ_OSCAL diff highlighting unmet EU AI Act / NIST IR 8547 / DORA clauses.',
      'Route patched template through 3-question optimizer & compliance vector benchmark.',
    ],
    icon: FileCode2,
  },
  {
    id: 'loop-zkml-liveness',
    taskId: 'OS-TASK-05',
    name: 'zkML SnarkPack Liveness Prober',
    domain: 'CD-03 · Halo2-KZG',
    cadenceLabel: '1,024-Proof Recursive Batch Interval',
    telemetrySource: 'ZK Attestation Pipeline (SnarkPack Workers 01–08)',
    configKey: 'vkFMv3 Verification Key · 14.2 ms SLA',
    purpose:
      'Monitors zero-knowledge proof generation throughput, demographic parity witness satisfaction, and verifier liveness without exposing proprietary model weights.',
    postUpdateBehavior:
      'Automatically autoscales prover memory pods upon >90% worker saturation and anchors updated batch commitments to CD-05.',
    remediationTrigger:
      'Triggers EGRC-05 release hold if SnarkPack verification latency exceeds 25 ms or failure rate rises above 0.01%.',
    remediationSteps: [
      'Autoscale SnarkPack prover worker replica set and rebalance witness shards.',
      'Hold EGRC-05 verification release gate if batch latency > 25 ms.',
      'Verify vkFMv3 public verification key digest against immutable S3 WORM registry.',
    ],
    icon: ShieldCheck,
  },
  {
    id: 'loop-rag-watchdog',
    taskId: 'OS-TASK-06',
    name: 'RAG Attribution & Hallucination Watchdog',
    domain: 'CD-01 · CD-06',
    cadenceLabel: 'Per-Query Telemetry & 10s Rollup',
    telemetrySource: 'RAGHealthMonitor + Retrieval Context Pipeline',
    configKey: 'Groundedness >= 94% · p95 <= 180 ms',
    purpose:
      'Tracks retrieval chunk quality, citation attribution accuracy, and source latency across statutory grounding stores (EU AI Act, DORA, NIST AI RMF).',
    postUpdateBehavior:
      'Re-weights chunk retrieval thresholds automatically when groundedness dips below statutory floor and flags unattributed spans before output commit.',
    remediationTrigger:
      'Routes generation through strict deterministic fallback and raises PromptArchitect RAG health warning.',
    remediationSteps: [
      'Tighten semantic similarity cutoff (>= 0.82) and increase top-k citation verification.',
      'Route active queries to deterministic grounded fallback template.',
      'Flag stale statutory chunks in PromptArchitect Dependency Graph for re-indexing.',
    ],
    icon: Database,
  },
];

export const ContinuousMonitoringLoopsPanel: React.FC = () => {
  const {
    computeMode,
    liveRiskIndices,
    rteeNodesTelemetry,
    auditLogs,
    recordAuditEvent,
  } = useGovernance();

  const [isPollingActive, setIsPollingActive] = useState<boolean>(true);
  const [pollIntervalMs, setPollIntervalMs] = useState<number>(5000);
  const [expandedLoopId, setExpandedLoopId] = useState<string | null>('loop-tee-attestation');
  const [loopStates, setLoopStates] = useState<Record<string, LoopRuntimeState>>(() => {
    const nowUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    return {
      'loop-gsri-aggregator': {
        status: 'ACTIVE',
        cycleCount: 1420,
        lastHeartbeatUTC: nowUTC,
        latencyMs: 9.4,
        lastObservedMetric: 'S_sys 0.0412 · G-SRI 0.0284',
      },
      'loop-tee-attestation': {
        status: 'ALERTING',
        cycleCount: 892,
        lastHeartbeatUTC: nowUTC,
        latencyMs: 18.2,
        lastObservedMetric: 'GIEN-ZTAI-02 patch 89.0% (PCR_MATCH gated)',
        driftWarning: '2,084 sockets enforcing speculative KV-cache disablement until v3.14.2-snp saturation reaches 100%.',
      },
      'loop-worm-auditor': {
        status: 'ACTIVE',
        cycleCount: 641,
        lastHeartbeatUTC: nowUTC,
        latencyMs: 11.8,
        lastObservedMetric: 'Block #846,000 · Object Lock VERIFIED',
      },
      'loop-opa-drift': {
        status: 'ACTIVE',
        cycleCount: 418,
        lastHeartbeatUTC: nowUTC,
        latencyMs: 6.1,
        lastObservedMetric: '1,203 Rego rules · Δ_OSCAL 0.0042',
      },
      'loop-zkml-liveness': {
        status: 'ACTIVE',
        cycleCount: 512,
        lastHeartbeatUTC: nowUTC,
        latencyMs: 14.2,
        lastObservedMetric: '99.998% Halo2-KZG success · 1,024:1',
      },
      'loop-rag-watchdog': {
        status: 'ACTIVE',
        cycleCount: 309,
        lastHeartbeatUTC: nowUTC,
        latencyMs: 42.5,
        lastObservedMetric: 'Groundedness 97.4% · p95 112 ms',
      },
    };
  });

  const sSys = useMemo(
    () => liveRiskIndices.find((i) => i.id === 's_sys')?.currentValue ?? 0.0412,
    [liveRiskIndices]
  );
  const gSri = useMemo(
    () => liveRiskIndices.find((i) => i.id === 'g_sri')?.currentValue ?? 0.0284,
    [liveRiskIndices]
  );
  const deltaOscal = useMemo(
    () => liveRiskIndices.find((i) => i.id === 'delta_oscal')?.currentValue ?? 0.0042,
    [liveRiskIndices]
  );

  const pcrVerifiedNodes = useMemo(
    () => rteeNodesTelemetry.filter((n) => n.attestationStatus === 'VALID').length,
    [rteeNodesTelemetry]
  );

  useEffect(() => {
    if (!isPollingActive) return;

    const timer = window.setInterval(() => {
      const tickUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
      setLoopStates((prev) => {
        const next: Record<string, LoopRuntimeState> = {};
        for (const def of LOOP_DEFINITIONS) {
          const cur = prev[def.id];
          if (!cur) continue;
          if (cur.status === 'PAUSED') {
            next[def.id] = cur;
            continue;
          }

          const jitter = Number(((Math.random() - 0.5) * 2.4).toFixed(1));
          let metricSummary = cur.lastObservedMetric;
          if (def.id === 'loop-gsri-aggregator') {
            metricSummary = `S_sys ${sSys.toFixed(4)} · G-SRI ${gSri.toFixed(4)} (${computeMode})`;
          } else if (def.id === 'loop-tee-attestation') {
            metricSummary = `${pcrVerifiedNodes}/${rteeNodesTelemetry.length} enclaves PCR_MATCH=TRUE · Patch 89%`;
          } else if (def.id === 'loop-worm-auditor') {
            metricSummary = `${auditLogs.length} WORM events chained · S3 Lock ACTIVE`;
          } else if (def.id === 'loop-opa-drift') {
            metricSummary = `1,203 Rego rules · Δ_OSCAL ${deltaOscal.toFixed(4)}`;
          }

          next[def.id] = {
            ...cur,
            cycleCount: cur.cycleCount + 1,
            lastHeartbeatUTC: tickUTC,
            latencyMs: Math.max(2.5, Number((cur.latencyMs + jitter).toFixed(1))),
            lastObservedMetric: metricSummary,
          };
        }
        return next;
      });
    }, pollIntervalMs);

    return () => window.clearInterval(timer);
  }, [
    isPollingActive,
    pollIntervalMs,
    sSys,
    gSri,
    deltaOscal,
    computeMode,
    pcrVerifiedNodes,
    rteeNodesTelemetry.length,
    auditLogs.length,
  ]);

  const toggleSingleLoop = (loopId: string) => {
    setLoopStates((prev) => {
      const cur = prev[loopId];
      if (!cur) return prev;
      return {
        ...prev,
        [loopId]: {
          ...cur,
          status: cur.status === 'PAUSED' ? 'ACTIVE' : 'PAUSED',
        },
      };
    });
  };

  const triggerTestAnomaly = (def: MonitoringLoopDefinition) => {
    const tickUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    setLoopStates((prev) => ({
      ...prev,
      [def.id]: {
        ...prev[def.id],
        status: 'ALERTING',
        lastHeartbeatUTC: tickUTC,
        driftWarning: `Simulated drift detected on ${def.name}. ${def.remediationTrigger}`,
      },
    }));
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'ELEVATED',
      targetResource: `${def.name} (${def.domain})`,
      actionSummary: `Continuous watchdog anomaly test triggered on ${def.name}: ${def.remediationTrigger}`,
    });
  };

  const remediateLoop = (def: MonitoringLoopDefinition) => {
    const tickUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    setLoopStates((prev) => ({
      ...prev,
      [def.id]: {
        ...prev[def.id],
        status: 'ACTIVE',
        lastHeartbeatUTC: tickUTC,
        driftWarning: undefined,
      },
    }));
    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: 'NOMINAL',
      targetResource: `${def.name} (${def.domain})`,
      actionSummary: `Executed autonomous watchdog containment & re-verification on ${def.name}; posture restored to NOMINAL.`,
    });
  };

  const activeCount = Object.values(loopStates).filter((s) => s.status === 'ACTIVE').length;
  const alertingCount = Object.values(loopStates).filter((s) => s.status === 'ALERTING').length;
  const pausedCount = Object.values(loopStates).filter((s) => s.status === 'PAUSED').length;

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Header & Global Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h2 className="text-sm font-bold text-gray-100 font-mono uppercase tracking-wider flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 text-cyan-400 ${isPollingActive ? 'animate-spin' : ''}`} />
            <span>Omni-Sentinel 6-Loop Monitoring &amp; Alerting Runbook (OS-TASK-01 to OS-TASK-06)</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-3xl">
            Live supervisory runbook of continuously looping telemetry aggregators, hardware enclave PCR verifiers, WORM auditors, OPA-Rego drift scanners, and zkML / RAG watchdogs. <span className="text-amber-300 font-mono">[SIMULATED TELEMETRY PLACEHOLDERS]</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-[11px] font-mono text-gray-300 tabular-nums">
            <span className="text-emerald-400 font-bold">{activeCount} Active</span>
            <span className="text-gray-600">/</span>
            <span className={alertingCount > 0 ? 'text-amber-400 font-bold' : 'text-gray-400'}>
              {alertingCount} Alerting
            </span>
            <span className="text-gray-600">/</span>
            <span className="text-gray-400">{pausedCount} Paused</span>
          </div>

          <select
            aria-label="Polling Cadence"
            value={pollIntervalMs}
            onChange={(e) => setPollIntervalMs(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 tabular-nums"
          >
            <option value={2000}>Tick: 2.0s (Fast)</option>
            <option value={5000}>Tick: 5.0s (Standard)</option>
            <option value={10000}>Tick: 10.0s (Low Overhead)</option>
          </select>

          <button
            type="button"
            onClick={() => setIsPollingActive((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              isPollingActive
                ? 'bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-700'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {isPollingActive ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause All Loops</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Resume All Loops</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Monitoring Loop Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LOOP_DEFINITIONS.map((def) => {
          const state = loopStates[def.id];
          const Icon = def.icon;
          const isExpanded = expandedLoopId === def.id;

          return (
            <div
              key={def.id}
              className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-cyan-400 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-gray-100 truncate">
                        <span className="font-mono text-cyan-400 mr-1.5">{def.taskId}</span>
                        {def.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-gray-400 mt-0.5">
                        <span className="text-indigo-300 font-semibold">{def.domain}</span>
                        <span>·</span>
                        <span>{def.cadenceLabel}</span>
                      </div>
                    </div>
                  </div>
                  <StatusBadge
                    status={
                      state.status === 'ACTIVE'
                        ? 'VERIFIED'
                        : state.status === 'ALERTING'
                        ? 'WARNING'
                        : 'IDLE'
                    }
                    size="sm"
                  />
                </div>

                {/* Live Telemetry Snapshot Row */}
                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-gray-900 border border-gray-800 text-[11px] font-mono tabular-nums">
                  <div>
                    <span className="text-[10px] text-gray-500 block">Cycles</span>
                    <span className="text-gray-100 font-bold">{state.cycleCount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block">Loop Latency</span>
                    <span className="text-cyan-300 font-bold">{state.latencyMs.toFixed(1)} ms</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block">Last Tick</span>
                    <span className="text-gray-300">{state.lastHeartbeatUTC.split(' ')[1]} UTC</span>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-emerald-300 bg-gray-900/70 px-2.5 py-1.5 rounded border border-gray-800/80 truncate">
                  {state.lastObservedMetric}
                </div>

                {state.driftWarning && (
                  <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-800/60 text-[11px] text-amber-200 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{state.driftWarning}</span>
                  </div>
                )}

                {isExpanded && (
                  <div className="space-y-2 pt-2 border-t border-gray-800 text-[11px] leading-relaxed text-gray-300">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-gray-400 block">
                        Purpose &amp; Supervisory Scope
                      </span>
                      <p>{def.purpose}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[10px]">
                      <div className="p-2 rounded bg-gray-900 border border-gray-800">
                        <span className="text-gray-500 block">Telemetry Source:</span>
                        <span className="text-cyan-300">{def.telemetrySource}</span>
                      </div>
                      <div className="p-2 rounded bg-gray-900 border border-gray-800">
                        <span className="text-gray-500 block">Config / Policy Key:</span>
                        <span className="text-indigo-300">{def.configKey}</span>
                      </div>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-gray-400 block">
                        Expected Behavior After Updates
                      </span>
                      <p className="text-gray-300">{def.postUpdateBehavior}</p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-gray-400 block">
                        Trigger &amp; Automated Action
                      </span>
                      <p className="text-amber-300 font-mono text-[10px]">{def.remediationTrigger}</p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-gray-400 block mb-1">
                        Operator Remediation Runbook ({def.taskId})
                      </span>
                      <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-emerald-300/90 font-sans">
                        {def.remediationSteps.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Footer */}
              <div className="pt-2.5 border-t border-gray-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => setExpandedLoopId(isExpanded ? null : def.id)}
                  className="text-indigo-400 hover:text-indigo-300 cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Sliders className="w-3 h-3" />
                  <span>{isExpanded ? 'Hide Spec' : 'Loop Spec & Post-Update Rules'}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleSingleLoop(def.id)}
                    className="px-2 py-1 rounded bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {state.status === 'PAUSED' ? 'Resume' : 'Pause'}
                  </button>
                  {state.status === 'ALERTING' ? (
                    <button
                      type="button"
                      onClick={() => remediateLoop(def)}
                      className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verify &amp; Clear</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => triggerTestAnomaly(def)}
                      className="px-2 py-1 rounded bg-gray-900 hover:bg-amber-950/60 border border-gray-700 hover:border-amber-700 text-amber-300 cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <Zap className="w-3 h-3" />
                      <span>Test Trigger</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
