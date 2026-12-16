import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useGovernance,
  RTEE_SAFETY_THRESHOLDS
} from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import {
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Clock,
  Activity,
  Cloud,
  CloudOff,
  Zap,
  RotateCcw,
  X,
  RefreshCw,
  ArrowRight
} from 'lucide-react';

export const RteeFirestoreAttestationMonitor: React.FC = () => {
  const {
    currentUser,
    signInWithGoogle,
    rteeNodesTelemetry,
    rteeAlerts,
    dismissRteeAlert,
    triggerRteeLatencyAnomaly,
    triggerVtpmCoherenceDrop,
    restoreRteeNodesToNominal,
    syncRteeNodesToFirestore
  } = useGovernance();

  const [isSyncing, setIsSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const criticalNodesCount = rteeNodesTelemetry.filter(
    (n) => n.attestationStatus === 'CRITICAL'
  ).length;

  const handleSyncFirestore = async () => {
    setIsSyncing(true);
    try {
      const count = await syncRteeNodesToFirestore();
      setStatusMessage(
        `Synced ${count} RTEE/vTPM telemetry documents to Cloud Firestore listener.`
      );
      setTimeout(() => setStatusMessage(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <section
      className={`p-5 rounded-xl border transition-all space-y-4 ${
        criticalNodesCount > 0
          ? 'bg-rose-950/25 border-rose-700/80 shadow-lg shadow-rose-950/30'
          : 'bg-gray-900 border-gray-800'
      }`}
    >
      {/* Top Bar: Listener Status + Thresholds + Interactive Breach Simulators */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-start gap-3">
          <div
            className={`p-2.5 rounded-lg border mt-0.5 ${
              criticalNodesCount > 0
                ? 'bg-rose-950 text-rose-400 border-rose-700 animate-pulse'
                : 'bg-emerald-950/90 text-emerald-400 border-emerald-800/70'
            }`}
          >
            {criticalNodesCount > 0 ? (
              <ShieldAlert className="w-5 h-5" />
            ) : (
              <ShieldCheck className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-mono uppercase tracking-wider font-bold text-gray-100">
                Firestore Real-Time RTEE Attestation Latency & vTPM Coherence Watchdog
              </h3>
              <StatusBadge
                status={criticalNodesCount > 0 ? 'CRITICAL' : 'COHERENT'}
                size="sm"
              />
              {currentUser && currentUser.emailVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-700/70 text-emerald-300 text-[10px] font-mono">
                  <Cloud className="w-3 h-3" /> Firestore onSnapshot Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-950 border border-gray-800 text-gray-400 text-[10px] font-mono">
                  <CloudOff className="w-3 h-3" /> Local Real-Time Mirror (Sign in for Cloud Listener)
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Continuous listener on <code className="text-indigo-300">/users/&#123;uid&#125;/rtee_telemetry</code> enforcing GIEN safety bounds:{' '}
              <strong className="text-cyan-300">
                Attestation Latency ≤ {RTEE_SAFETY_THRESHOLDS.maxAttestationLatencyMs.toFixed(1)} ms
              </strong>{' '}
              and{' '}
              <strong className="text-emerald-300">
                vTPM Coherence ≥ {RTEE_SAFETY_THRESHOLDS.minVtpmCoherencePct.toFixed(1)}%
              </strong>.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {statusMessage && (
            <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 text-[11px] font-mono">
              ✓ {statusMessage}
            </span>
          )}

          <button
            onClick={() => void triggerRteeLatencyAnomaly('RTEE-INTELTDX-001')}
            className="px-3 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900/80 text-amber-300 border border-amber-700/70 text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Write an attestation latency breach (>25.0 ms) to trigger the Firestore listener alert"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Test Latency Breach (&gt;25ms)</span>
          </button>

          <button
            onClick={() => void triggerVtpmCoherenceDrop('RTEE-VTPM-SEV-089')}
            className="px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900/80 text-rose-300 border border-rose-700/70 text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Write a vTPM PCR coherence drop (<99.0%) to trigger the Firestore listener alert"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Test vTPM Coherence Drop (&lt;99%)</span>
          </button>

          {criticalNodesCount > 0 && (
            <button
              onClick={() => void restoreRteeNodesToNominal()}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Re-Attest &amp; Restore Quorum</span>
            </button>
          )}

          {currentUser && currentUser.emailVerified ? (
            <button
              onClick={() => void handleSyncFirestore()}
              disabled={isSyncing}
              className="px-2.5 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 text-gray-300 border border-gray-800 text-xs font-mono flex items-center gap-1 cursor-pointer"
              title="Push current RTEE node states to Cloud Firestore"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Sync Nodes</span>
            </button>
          ) : (
            <button
              onClick={() => void signInWithGoogle()}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 text-xs font-mono cursor-pointer"
            >
              Connect Cloud Listener
            </button>
          )}
        </div>
      </div>

      {/* Active Visual Alerts Triggered by RTEE Attestation Latency or vTPM Coherence Breaches */}
      {rteeAlerts.length > 0 && (
        <div className="space-y-2">
          {rteeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-600/80 flex flex-wrap items-start justify-between gap-3 animate-in fade-in duration-200"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 flex-wrap font-mono">
                    <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">
                      {alert.metricType === 'ATTESTATION_LATENCY'
                        ? 'RTEE ATTESTATION LATENCY BREACH'
                        : 'vTPM COHERENCE SAFETY DROP'}
                    </span>
                    <span className="font-bold text-rose-200">{alert.nodeId}</span>
                    <span className="text-gray-400">({alert.platform})</span>
                    <span className="text-gray-400">· {alert.timestampUTC}</span>
                  </div>
                  <p className="text-gray-200 font-mono text-[11px]">
                    Recorded Value:{' '}
                    <strong className="text-rose-300">
                      {alert.recordedValue}
                      {alert.unit}
                    </strong>{' '}
                    | Predefined Safety Level:{' '}
                    <strong className="text-emerald-300">
                      {alert.metricType === 'ATTESTATION_LATENCY' ? '≤ ' : '≥ '}
                      {alert.safetyThreshold}
                      {alert.unit}
                    </strong>
                  </p>
                  <p className="text-[11px] text-amber-200 font-mono">
                    Autonomous Protocol: {alert.remediationAction}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to="/cryptographic-integrity"
                  className="px-2.5 py-1 rounded bg-gray-900 hover:bg-gray-800 text-cyan-300 border border-gray-700 text-[11px] font-mono inline-flex items-center gap-1"
                >
                  <span>Inspect Enclave</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
                <button
                  onClick={() => dismissRteeAlert(alert.id)}
                  className="p-1 rounded hover:bg-rose-900/60 text-rose-300 cursor-pointer"
                  title="Dismiss visual alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5-Column Live RTEE & vTPM Node Attestation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {rteeNodesTelemetry.map((node) => {
          const isLatencyBreached =
            node.attestationLatencyMs > RTEE_SAFETY_THRESHOLDS.maxAttestationLatencyMs;
          const isCoherenceBreached =
            node.vtpmCoherencePct < RTEE_SAFETY_THRESHOLDS.minVtpmCoherencePct;
          const isBreached = isLatencyBreached || isCoherenceBreached;

          return (
            <div
              key={node.nodeId}
              className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                isBreached
                  ? 'bg-rose-950/40 border-rose-600 shadow-md shadow-rose-950/40'
                  : 'bg-gray-950 border-gray-800 hover:border-gray-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 truncate">
                  <Cpu
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isBreached ? 'text-rose-400 animate-pulse' : 'text-cyan-400'
                    }`}
                  />
                  <span className="font-mono text-xs font-bold text-gray-100 truncate">
                    {node.nodeId}
                  </span>
                </div>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${
                    isBreached
                      ? 'bg-rose-950 text-rose-300 border-rose-700'
                      : 'bg-emerald-950 text-emerald-400 border-emerald-800/70'
                  }`}
                >
                  {node.attestationStatus}
                </span>
              </div>

              <div className="text-[10px] text-gray-400 truncate" title={node.platform}>
                {node.platform}
              </div>

              {/* Attestation Latency Metric */}
              <div className="p-2 rounded-lg bg-gray-900/90 border border-gray-800/80 font-mono text-[10px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Quote Latency:</span>
                  <span
                    className={`font-bold ${
                      isLatencyBreached ? 'text-rose-400' : 'text-cyan-300'
                    }`}
                  >
                    {node.attestationLatencyMs.toFixed(1)} ms
                  </span>
                </div>
                <div className="flex items-center justify-between text-[9px] text-gray-500">
                  <span>Ceiling: ≤ 25.0 ms</span>
                  <button
                    onClick={() => void triggerRteeLatencyAnomaly(node.nodeId)}
                    className="text-amber-400 hover:underline cursor-pointer"
                  >
                    Spike
                  </button>
                </div>
              </div>

              {/* vTPM Coherence Metric */}
              <div className="p-2 rounded-lg bg-gray-900/90 border border-gray-800/80 font-mono text-[10px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">vTPM Coherence:</span>
                  <span
                    className={`font-bold ${
                      isCoherenceBreached ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {node.vtpmCoherencePct.toFixed(2)}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-[9px] text-gray-500">
                  <span>Floor: ≥ 99.0%</span>
                  <button
                    onClick={() => void triggerVtpmCoherenceDrop(node.nodeId)}
                    className="text-rose-400 hover:underline cursor-pointer"
                  >
                    Drop
                  </button>
                </div>
              </div>

              <div className="pt-1 border-t border-gray-800/80 flex items-center justify-between text-[9px] font-mono text-gray-400">
                <span className="truncate max-w-[130px]" title={node.pcrDigest}>
                  {node.pcrDigest}
                </span>
                <span className="text-indigo-300">{node.nodeType}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
