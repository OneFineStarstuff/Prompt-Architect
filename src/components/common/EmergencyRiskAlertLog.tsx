import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Download,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Plus
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

export interface EmergencyRiskAlert {
  id: string;
  timestampUTC: string;
  triggerMetric: string;
  observedValue: number;
  thresholdValue: number;
  unit: string;
  severity: 'CRITICAL' | 'HIGH' | 'ELEVATED' | 'CONTAINED';
  containmentAction: string;
  targetCluster: string;
  enclavePqcHash: string;
  status: 'CONTAINED' | 'MITIGATED' | 'ACTIVE';
}

const INITIAL_ALERTS: EmergencyRiskAlert[] = [
  {
    id: 'ERA-2026-11-001',
    timestampUTC: '2026-11-03 00:32:15 UTC',
    triggerMetric: 'Systemic Coupling (S_sys)',
    observedValue: 0.1685,
    thresholdValue: 0.1500,
    unit: 'coupling ratio',
    severity: 'CRITICAL',
    containmentAction: 'Automated eBPF sandbox isolation of Cluster 04 (Frankfurt); halted cross-node parameter sharing.',
    targetCluster: 'Cluster-04 (G-SIFI Inter-Bank Node)',
    enclavePqcHash: '0x8f3c1a90e21b7d54c8a1928374e6f102a9b3c4d5',
    status: 'CONTAINED'
  },
  {
    id: 'ERA-2026-11-002',
    timestampUTC: '2026-11-02 22:15:40 UTC',
    triggerMetric: 'Kernel Catastrophic Risk p(doom)',
    observedValue: 0.0542,
    thresholdValue: 0.0200,
    unit: 'probability kernel',
    severity: 'HIGH',
    containmentAction: 'Circuit breaker tripped: halted autonomous high-frequency broker loop #12; switched to cold-standby weights.',
    targetCluster: 'Cluster-02 (Algorithmic Trading Core)',
    enclavePqcHash: '0x3e1d90a4f5c6b7e8a91234567890abcdef123456',
    status: 'CONTAINED'
  },
  {
    id: 'ERA-2026-11-003',
    timestampUTC: '2026-11-02 18:40:12 UTC',
    triggerMetric: 'OSCAL Baseline Compliance Drift (Δ_OSCAL)',
    observedValue: 0.0612,
    thresholdValue: 0.0500,
    unit: 'drift delta',
    severity: 'HIGH',
    containmentAction: 'Triggered AMD SEV-SNP microcode hotpatch & rotated post-quantum attestation session keys.',
    targetCluster: 'Cluster-01 (Zurich Confidential TEE)',
    enclavePqcHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    status: 'CONTAINED'
  },
  {
    id: 'ERA-2026-11-004',
    timestampUTC: '2026-11-02 14:12:08 UTC',
    triggerMetric: 'RAG Hallucination Surge',
    observedValue: 1.45,
    thresholdValue: 0.80,
    unit: '% token divergence',
    severity: 'ELEVATED',
    containmentAction: 'Forced zero-speculation retrieval temperature clamp (0.0) and mandated dual vector verification.',
    targetCluster: 'Cluster-05 (Statutory RAG Pipeline)',
    enclavePqcHash: '0x4f8eb920c810d7a8b1c2e3f4a5b6c7d8e9f0a1b2',
    status: 'MITIGATED'
  },
  {
    id: 'ERA-2026-11-005',
    timestampUTC: '2026-11-01 09:25:30 UTC',
    triggerMetric: 'Contagion Risk Index (C-SRI)',
    observedValue: 0.428,
    thresholdValue: 0.380,
    unit: 'network index',
    severity: 'ELEVATED',
    containmentAction: 'Activated Basel IV Phase-2 dynamic liquidity buffer add-on across tier-1 member institutions.',
    targetCluster: 'Planetary Mesh Inter-Bank Bridge',
    enclavePqcHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d',
    status: 'MITIGATED'
  }
];

export const EmergencyRiskAlertLog: React.FC = () => {
  const { role, recordAuditEvent } = useGovernance();

  const [alerts, setAlerts] = useState<EmergencyRiskAlert[]>(INITIAL_ALERTS);
  const [selectedSeverity, setSelectedSeverity] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'ELEVATED'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((item) => {
      if (selectedSeverity !== 'ALL' && item.severity !== selectedSeverity) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.id.toLowerCase().includes(q) ||
          item.triggerMetric.toLowerCase().includes(q) ||
          item.containmentAction.toLowerCase().includes(q) ||
          item.targetCluster.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [alerts, selectedSeverity, searchQuery]);

  const handleExportCSV = () => {
    const headers = [
      'Event_ID',
      'Timestamp_UTC',
      'Trigger_Metric',
      'Observed_Value',
      'Threshold_Value',
      'Unit',
      'Severity',
      'Automated_Containment_Action',
      'Target_Cluster',
      'Enclave_PQC_Hash',
      'Status'
    ];

    const rows = filteredAlerts.map((a) => [
      `"${a.id}"`,
      `"${a.timestampUTC}"`,
      `"${a.triggerMetric}"`,
      a.observedValue,
      a.thresholdValue,
      `"${a.unit}"`,
      `"${a.severity}"`,
      `"${a.containmentAction.replace(/"/g, '""')}"`,
      `"${a.targetCluster}"`,
      `"${a.enclavePqcHash}"`,
      `"${a.status}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `GIEN-EMERGENCY-RISK-AUDIT-LOG-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportNotice('Exported immutable emergency containment CSV log.');
    setTimeout(() => setExportNotice(null), 3500);

    void recordAuditEvent({
      eventType: 'BRIEFING_ACCESS',
      severity: 'NOMINAL',
      targetResource: 'EmergencyRiskAlertLog (CSV)',
      actionSummary: `Exported ${filteredAlerts.length} emergency risk containment log entries to CSV format.`
    });
  };

  const handleSimulateNewContainmentDrill = () => {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const randHex = Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const newAlert: EmergencyRiskAlert = {
      id: `ERA-2026-11-${String(alerts.length + 1).padStart(3, '0')}`,
      timestampUTC: now,
      triggerMetric: 'Systemic Coupling (S_sys)',
      observedValue: +(0.152 + Math.random() * 0.02).toFixed(4),
      thresholdValue: 0.1500,
      unit: 'coupling ratio',
      severity: 'CRITICAL',
      containmentAction: 'Automated circuit-breaker quarantine triggered: isolated synthetic agent cluster in 4.2ms.',
      targetCluster: 'Cluster-03 (Synthetic Simulation Mesh)',
      enclavePqcHash: `0x${randHex}`,
      status: 'CONTAINED'
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setExportNotice('Simulated threshold breach drill contained & logged to WORM ledger.');
    setTimeout(() => setExportNotice(null), 3500);

    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'ELEVATED',
      targetResource: `Emergency Breach Drill (${newAlert.id})`,
      actionSummary: `Simulated S_sys threshold breach (${newAlert.observedValue}) and recorded automated containment action.`
    });
  };

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 space-y-4 font-mono">
      {/* HEADER & ACTION BUTTONS */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-rose-950 border border-rose-700 text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider flex items-center gap-2">
                <span>Emergency Risk Alert &amp; Containment Audit Trail</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-[10px] text-emerald-300">
                  100% Contained
                </span>
              </h3>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Chronological, immutable audit ledger of systemic risk threshold violations and automated deterministic containment actions.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {exportNotice && (
            <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs animate-in fade-in">
              ✓ {exportNotice}
            </span>
          )}

          <button
            type="button"
            onClick={handleSimulateNewContainmentDrill}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bold transition-colors cursor-pointer"
            title="Simulate a threshold breach and containment action"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Simulate Breach Drill</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors cursor-pointer shadow-md shadow-indigo-600/20"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Log (CSV)</span>
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-950 p-3 rounded-xl border border-gray-800 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-gray-500 uppercase mr-1">Severity:</span>
          {(['ALL', 'CRITICAL', 'HIGH', 'ELEVATED'] as const).map((sev) => {
            const isSelected = selectedSeverity === sev;
            return (
              <button
                key={sev}
                type="button"
                onClick={() => setSelectedSeverity(sev)}
                className={`px-2 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                  isSelected
                    ? sev === 'CRITICAL'
                      ? 'bg-rose-600 text-white font-bold'
                      : sev === 'HIGH'
                      ? 'bg-amber-600 text-white font-bold'
                      : 'bg-indigo-600 text-white font-bold'
                    : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200'
                }`}
              >
                {sev}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search breach metric or cluster..."
            className="pl-8 pr-3 py-1 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 w-52"
          />
        </div>
      </div>

      {/* AUDIT LOG TABLE */}
      <div className="overflow-x-auto rounded-xl border border-gray-800">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-gray-950 text-gray-400 border-b border-gray-800 text-[10px] uppercase">
            <tr>
              <th className="p-3">Event ID</th>
              <th className="p-3">Timestamp (UTC)</th>
              <th className="p-3">Trigger Metric</th>
              <th className="p-3">Observed vs Threshold</th>
              <th className="p-3">Automated Containment Action</th>
              <th className="p-3">Target Cluster</th>
              <th className="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/80 bg-gray-900/60">
            {filteredAlerts.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-gray-500 text-xs">
                  No emergency risk alert breaches match current criteria.
                </td>
              </tr>
            ) : (
              filteredAlerts.map((alt) => (
                <tr key={alt.id} className="hover:bg-gray-800/40">
                  <td className="p-3 font-bold text-gray-200">{alt.id}</td>
                  <td className="p-3 text-gray-400 text-[11px] whitespace-nowrap">{alt.timestampUTC}</td>
                  <td className="p-3 font-bold text-indigo-300">{alt.triggerMetric}</td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="font-bold text-rose-400">{alt.observedValue}</span>
                    <span className="text-gray-500 text-[10px]"> / &gt;{alt.thresholdValue}</span>
                  </td>
                  <td className="p-3 text-gray-300 text-[11px] font-sans max-w-sm leading-relaxed">
                    {alt.containmentAction}
                  </td>
                  <td className="p-3 text-cyan-300 text-[11px] whitespace-nowrap">{alt.targetCluster}</td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold ${
                        alt.status === 'CONTAINED'
                          ? 'bg-emerald-950 border-emerald-700 text-emerald-400'
                          : 'bg-amber-950 border-amber-700 text-amber-400'
                      }`}
                    >
                      {alt.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
