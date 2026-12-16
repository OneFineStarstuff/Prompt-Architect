import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  AlertTriangle,
  Activity,
  CheckCircle2,
  RefreshCw,
  Pause,
  Play,
  Zap,
  Radio,
  ChevronDown,
  ChevronUp,
  X,
  ExternalLink,
  ShieldAlert,
  Flame,
  Clock
} from 'lucide-react';

export interface MeshAlert {
  id: string;
  severity: 'CRITICAL' | 'WARN' | 'INFO';
  metric: 'S_sys' | 'Delta_drift' | 'RTEE_ATTESTATION' | 'STAR_MOE' | 'SNARKPACK' | 'P_DOOM';
  title: string;
  detail: string;
  metricValue: string;
  threshold: string;
  timestamp: Date;
  acknowledged: boolean;
  affectedNode: string;
  recommendedAction: string;
}

const INITIAL_ALERTS: MeshAlert[] = [
  {
    id: 'alt-1',
    severity: 'CRITICAL',
    metric: 'S_sys',
    title: 'S_sys Eigen-Centrality Contagion Spike',
    detail: 'Eigen-centrality crossed baseline threshold following cross-G-SIFI synthetic credit derivative rebalancing.',
    metricValue: '0.1245',
    threshold: '0.1100',
    timestamp: new Date(Date.now() - 14 * 1000),
    acknowledged: false,
    affectedNode: 'G-SIFI-Cluster-Alpha (EU-West)',
    recommendedAction: 'Engage Digital Twin Panel 13 containment circuit-breaker and clamp inter-bank synthetic routing weights.'
  },
  {
    id: 'alt-2',
    severity: 'WARN',
    metric: 'Delta_drift',
    title: 'Wasserstein-1 Semantic Drift Elevated',
    detail: 'Contrastive embedding drift Δ_drift elevated to 4.18% over the rolling 15-minute supervisory window.',
    metricValue: '4.18%',
    threshold: '5.00%',
    timestamp: new Date(Date.now() - 48 * 1000),
    acknowledged: false,
    affectedNode: 'Foundation-Model-Enclave-09',
    recommendedAction: 'Deploy automated contrastive steering vectors to damp embedding drift before 5.00% ceiling trip.'
  },
  {
    id: 'alt-3',
    severity: 'WARN',
    metric: 'RTEE_ATTESTATION',
    title: 'RTEE Silicon Attestation Jitter',
    detail: 'vTPM PCR measurement quote latency exceeded 40ms SLA on Frankfurt confidential compute node.',
    metricValue: '42.8 ms',
    threshold: '30.0 ms',
    timestamp: new Date(Date.now() - 120 * 1000),
    acknowledged: false,
    affectedNode: 'AMD-SEV-SNP-Node-419 (FRA)',
    recommendedAction: 'Perform hardware nonce re-challenge and verify post-quantum WORM signature validity.'
  },
  {
    id: 'alt-4',
    severity: 'INFO',
    metric: 'SNARKPACK',
    title: 'SnarkPack Batch #846,001 Finalized',
    detail: 'Recursive proof aggregation batch of 1,024 Groth16 inferences successfully anchored with ML-DSA-87 signature.',
    metricValue: '1,024 : 1',
    threshold: 'Nominal',
    timestamp: new Date(Date.now() - 210 * 1000),
    acknowledged: true,
    affectedNode: 'zkML-SnarkPack-Prover-Pool',
    recommendedAction: 'No intervention required. WORM Merkle root committed at block height #846,001.'
  }
];

interface SidebarAlertsSectionProps {
  isCollapsed: boolean;
}

export const SidebarAlertsSection: React.FC<SidebarAlertsSectionProps> = ({ isCollapsed }) => {
  const [alerts, setAlerts] = useState<MeshAlert[]>(INITIAL_ALERTS);
  const [isPollingActive, setIsPollingActive] = useState<boolean>(true);
  const [pollingIntervalMs, setPollingIntervalMs] = useState<number>(4000);
  const [packetCount, setPacketCount] = useState<number>(1842);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Just now');
  const [selectedAlertForModal, setSelectedAlertForModal] = useState<MeshAlert | null>(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState<boolean>(false);
  const [isExpandedAccordion, setIsExpandedAccordion] = useState<boolean>(true);

  // Unacknowledged count
  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;
  const criticalCount = alerts.filter((a) => !a.acknowledged && a.severity === 'CRITICAL').length;

  // Real-time polling stream simulation
  useEffect(() => {
    if (!isPollingActive) return;

    const timer = setInterval(() => {
      setPacketCount((prev) => prev + 1);
      setLastSyncTime(new Date().toLocaleTimeString());

      // Occasional subtle metric variation or random incoming telemetry
      setAlerts((current) => {
        // Update timestamps formatting in real-time
        return current.map((a) => a);
      });
    }, pollingIntervalMs);

    return () => clearInterval(timer);
  }, [isPollingActive, pollingIntervalMs]);

  // Handle single acknowledge
  const handleAcknowledge = (alertId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
    );
  };

  // Handle acknowledge all
  const handleAcknowledgeAll = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setAlerts((prev) => prev.map((a) => ({ ...a, acknowledged: true })));
  };

  // Trigger a simulated systemic spike
  const handleSimulateSpike = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const newSpike: MeshAlert = {
      id: `alt-${Date.now()}`,
      severity: 'CRITICAL',
      metric: 'S_sys',
      title: 'Real-Time Contagion Wave Detected',
      detail: 'Inter-agent arbitration divergence detected on StaR-MoE Layer 31. S_sys surged to 0.1380.',
      metricValue: '0.1380',
      threshold: '0.1100',
      timestamp: new Date(),
      acknowledged: false,
      affectedNode: `Node-Mesh-${Math.floor(Math.random() * 900 + 100)}`,
      recommendedAction: 'Execute emergency contrastive dampening and isolate high-centrality credit channels.'
    };
    setAlerts((prev) => [newSpike, ...prev]);
    setPacketCount((p) => p + 1);
  };

  // Render relative time
  const getRelativeTime = (date: Date): string => {
    const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
    if (seconds < 60) return `${seconds}s ago`;
    const mins = Math.floor(seconds / 60);
    return `${mins}m ago`;
  };

  // IF SIDEBAR IS COLLAPSED: Render compact trigger button with red counter badge
  if (isCollapsed) {
    return (
      <div className="relative py-2 px-1 border-t border-gray-800 flex justify-center">
        <button
          onClick={() => setIsFlyoutOpen(!isFlyoutOpen)}
          className={`relative w-10 h-10 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
            criticalCount > 0
              ? 'bg-rose-950/80 border border-rose-700/80 text-rose-300 shadow-md shadow-rose-950/50'
              : unacknowledgedCount > 0
              ? 'bg-amber-950/80 border border-amber-700/80 text-amber-300'
              : 'bg-gray-800/80 border border-gray-700 text-gray-300 hover:text-white'
          }`}
          title={`Mesh Alerts (${unacknowledgedCount} unacknowledged)`}
        >
          <Bell className="w-4 h-4" />
          {unacknowledgedCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-mono font-bold text-[9px] flex items-center justify-center shadow-xs animate-pulse">
              {unacknowledgedCount}
            </span>
          )}
        </button>

        {/* Collapsed Flyout Popover */}
        {isFlyoutOpen && (
          <div className="fixed left-20 bottom-16 w-80 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-3 z-50 font-mono text-xs space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2">
              <div className="flex items-center gap-1.5 font-bold text-gray-100">
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>Live Mesh Alerts ({unacknowledgedCount})</span>
              </div>
              <button
                onClick={() => setIsFlyoutOpen(false)}
                className="p-1 rounded text-gray-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {alerts.slice(0, 5).map((a) => (
                <div
                  key={a.id}
                  onClick={() => {
                    setSelectedAlertForModal(a);
                    setIsFlyoutOpen(false);
                  }}
                  className={`p-2 rounded-lg border cursor-pointer transition-all ${
                    a.severity === 'CRITICAL'
                      ? 'bg-rose-950/30 border-rose-800/60 hover:border-rose-600'
                      : a.severity === 'WARN'
                      ? 'bg-amber-950/30 border-amber-800/60 hover:border-amber-600'
                      : 'bg-gray-950 border-gray-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span
                      className={`font-bold ${
                        a.severity === 'CRITICAL'
                          ? 'text-rose-400'
                          : a.severity === 'WARN'
                          ? 'text-amber-400'
                          : 'text-cyan-400'
                      }`}
                    >
                      {a.severity}
                    </span>
                    <span className="text-gray-400">{getRelativeTime(a.timestamp)}</span>
                  </div>
                  <div className="font-bold text-gray-200 truncate mt-0.5">{a.title}</div>
                  <div className="text-[10px] text-gray-400 truncate">
                    {a.metric}: {a.metricValue} (Ceiling: {a.threshold})
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-gray-800 text-[10px]">
              <button
                onClick={handleSimulateSpike}
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <Zap className="w-3 h-3" />
                <span>Simulate Spike</span>
              </button>
              <button
                onClick={handleAcknowledgeAll}
                className="text-gray-400 hover:text-white"
              >
                Ack All
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // EXPANDED SIDEBAR VIEW
  return (
    <div className="py-2.5 px-3 border-t border-gray-800 bg-gray-900/90 font-mono text-xs">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setIsExpandedAccordion(!isExpandedAccordion)}
          className="flex items-center gap-1.5 text-gray-300 hover:text-white font-bold text-[11px] uppercase tracking-wider cursor-pointer"
        >
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                criticalCount > 0 ? 'bg-rose-400' : 'bg-emerald-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                criticalCount > 0 ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
            />
          </span>
          <span>Mesh Alerts</span>
          {unacknowledgedCount > 0 && (
            <span
              className={`px-1.5 py-0.2 rounded-full font-bold text-[10px] ${
                criticalCount > 0
                  ? 'bg-rose-950 text-rose-300 border border-rose-800'
                  : 'bg-amber-950 text-amber-300 border border-amber-800'
              }`}
            >
              {unacknowledgedCount}
            </span>
          )}
          {isExpandedAccordion ? (
            <ChevronUp className="w-3 h-3 text-gray-400" />
          ) : (
            <ChevronDown className="w-3 h-3 text-gray-400" />
          )}
        </button>

        {/* Polling Toggles & Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsPollingActive(!isPollingActive)}
            className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-cyan-300 transition-colors"
            title={isPollingActive ? 'Pause real-time polling' : 'Resume real-time polling'}
          >
            {isPollingActive ? <Pause className="w-3 h-3 text-emerald-400" /> : <Play className="w-3 h-3" />}
          </button>
          <button
            onClick={handleSimulateSpike}
            className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-rose-400 transition-colors"
            title="Inject simulated systemic contagion spike"
          >
            <Zap className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Accordion Content */}
      {isExpandedAccordion && (
        <div className="space-y-2">
          {/* Stream Telemetry Status Strip */}
          <div className="flex items-center justify-between text-[10px] text-gray-400 px-1">
            <span className="flex items-center gap-1">
              <Radio className="w-2.5 h-2.5 text-emerald-400" />
              <span>WS MESH: 4s</span>
            </span>
            <span>Packet #{packetCount}</span>
            {unacknowledgedCount > 0 && (
              <button
                onClick={handleAcknowledgeAll}
                className="text-cyan-400 hover:underline cursor-pointer"
              >
                Ack All
              </button>
            )}
          </div>

          {/* Alerts Scroll List */}
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {alerts.length === 0 ? (
              <div className="text-center py-3 text-[11px] text-gray-400">
                All mesh nodes nominal. Zero active alerts.
              </div>
            ) : (
              alerts.map((alert) => {
                const isCritical = alert.severity === 'CRITICAL';
                const isWarn = alert.severity === 'WARN';

                return (
                  <div
                    key={alert.id}
                    onClick={() => setSelectedAlertForModal(alert)}
                    className={`p-2 rounded-lg border transition-all cursor-pointer ${
                      alert.acknowledged
                        ? 'bg-gray-950/60 border-gray-800/60 opacity-60'
                        : isCritical
                        ? 'bg-rose-950/40 border-rose-800/80 hover:border-rose-600 shadow-xs'
                        : isWarn
                        ? 'bg-amber-950/30 border-amber-800/70 hover:border-amber-600'
                        : 'bg-gray-950 border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`px-1 rounded text-[9px] font-bold ${
                            isCritical
                              ? 'bg-rose-900/80 text-rose-200'
                              : isWarn
                              ? 'bg-amber-900/80 text-amber-200'
                              : 'bg-cyan-900/80 text-cyan-200'
                          }`}
                        >
                          {alert.severity}
                        </span>
                        <span className="font-bold text-gray-200 text-[11px] truncate">
                          {alert.metric}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 text-[10px] text-gray-400">
                        <span>{getRelativeTime(alert.timestamp)}</span>
                        {!alert.acknowledged && (
                          <button
                            type="button"
                            onClick={(e) => handleAcknowledge(alert.id, e)}
                            className="p-0.5 rounded hover:bg-gray-800 text-gray-400 hover:text-emerald-400 cursor-pointer"
                            title="Acknowledge alert"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-[10px] text-gray-300 font-sans mt-0.5 line-clamp-1">
                      {alert.title}
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mt-1">
                      <span className="text-cyan-300">
                        val: <strong>{alert.metricValue}</strong>
                      </span>
                      <span>thr: {alert.threshold}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* DETAIL MODAL FOR CLICKED ALERT */}
      {selectedAlertForModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl overflow-hidden font-mono text-xs">
            {/* Modal Header */}
            <div
              className={`p-4 border-b flex items-center justify-between ${
                selectedAlertForModal.severity === 'CRITICAL'
                  ? 'bg-rose-950/40 border-rose-900/60'
                  : 'bg-gray-950 border-gray-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className={`w-5 h-5 ${
                    selectedAlertForModal.severity === 'CRITICAL'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                  }`}
                />
                <div>
                  <h4 className="font-bold text-gray-100 uppercase tracking-wider text-xs">
                    {selectedAlertForModal.title}
                  </h4>
                  <span className="text-[10px] text-gray-400">
                    ID: {selectedAlertForModal.id} · {selectedAlertForModal.metric}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedAlertForModal(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-3">
              <div className="p-3 rounded-xl bg-gray-950 border border-gray-800 space-y-1.5">
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">
                  Diagnostic Telemetry Trace
                </div>
                <p className="text-gray-200 text-xs leading-relaxed font-sans">
                  {selectedAlertForModal.detail}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-lg bg-gray-950 border border-gray-800">
                  <span className="text-gray-400 block text-[10px]">Current Reading</span>
                  <span className="text-rose-400 font-bold text-sm">
                    {selectedAlertForModal.metricValue}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-gray-950 border border-gray-800">
                  <span className="text-gray-400 block text-[10px]">Statutory Ceiling</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    {selectedAlertForModal.threshold}
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1">
                <span className="text-gray-400 block text-[10px]">Affected Mesh Node</span>
                <span className="text-cyan-300 font-bold">
                  {selectedAlertForModal.affectedNode}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-700/50 space-y-1">
                <div className="text-[10px] font-bold text-indigo-300 uppercase flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Automated Mitigation Runbook</span>
                </div>
                <p className="text-gray-300 text-xs leading-relaxed font-sans">
                  {selectedAlertForModal.recommendedAction}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-gray-800 bg-gray-950 flex items-center justify-between">
              <button
                onClick={() => {
                  handleAcknowledge(selectedAlertForModal.id);
                  setSelectedAlertForModal(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
              >
                Acknowledge Alert
              </button>

              <button
                onClick={() => setSelectedAlertForModal(null)}
                className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
