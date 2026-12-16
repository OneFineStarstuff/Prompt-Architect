import React, { useState, useMemo } from 'react';
import { AlertTriangle, Download, Search, Filter, ShieldAlert, CheckCircle, Clock } from 'lucide-react';
import { useToast } from './Toast';

export interface AlertRecord {
  id: string;
  timestamp: string;
  nodeId: string;
  severity: 'CRITICAL' | 'ELEVATED' | 'GUARDED' | 'INFO';
  metric: string;
  observedValue: string;
  threshold: string;
  ruleViolated: string;
  status: 'ACTIVE' | 'CONTAINED' | 'RESOLVED';
  remediationSummary: string;
}

const INITIAL_ALERTS: AlertRecord[] = [
  {
    id: 'ALT-9021',
    timestamp: '2026-09-25T08:42:15Z',
    nodeId: 'ENCLAVE-OMEGA-04',
    severity: 'CRITICAL',
    metric: 'p(doom)_kernel',
    observedValue: '0.0432',
    threshold: '< 0.0400',
    ruleViolated: 'GIEN-ZTAI-02 Attestation Boundary',
    status: 'CONTAINED',
    remediationSummary: 'Autonomous micro-quarantine triggered; weights rolled back to FIPS checkpoint.',
  },
  {
    id: 'ALT-9020',
    timestamp: '2026-09-25T07:15:30Z',
    nodeId: 'ROUTER-STA-MOE-01',
    severity: 'ELEVATED',
    metric: 'S_sys (Coupling)',
    observedValue: '0.8410',
    threshold: '< 0.8000',
    ruleViolated: 'CFE-1.0 Inter-cluster Cross-talk Ceiling',
    status: 'ACTIVE',
    remediationSummary: 'Bandwidth throttling activated across non-critical semantic backbones.',
  },
  {
    id: 'ALT-9019',
    timestamp: '2026-09-25T04:22:10Z',
    nodeId: 'TEE-INTEL-TDX-12',
    severity: 'GUARDED',
    metric: 'vTPM Quote Latency',
    observedValue: '2.45s',
    threshold: '< 1.80s',
    ruleViolated: 'NIST FIPS 204 Proof Generation Bound',
    status: 'RESOLVED',
    remediationSummary: 'Prover cluster auto-scaled by 4 vGPU accelerator instances.',
  },
  {
    id: 'ALT-9018',
    timestamp: '2026-09-24T23:50:00Z',
    nodeId: 'DAG-LEDGER-NODE-03',
    severity: 'INFO',
    metric: 'WORM Ledger Merkle Sync',
    observedValue: '100% sync',
    threshold: '100%',
    ruleViolated: 'Routine Epoch Checkpoint Commit',
    status: 'RESOLVED',
    remediationSummary: 'Merkle root committed to Ethereum L1 & Polygon ZK rollup.',
  },
  {
    id: 'ALT-9017',
    timestamp: '2026-09-24T18:14:02Z',
    nodeId: 'ENCLAVE-ALPHA-02',
    severity: 'ELEVATED',
    metric: 'Demographic Parity DIR',
    observedValue: '0.78',
    threshold: '>= 0.80',
    ruleViolated: 'EEOC Four-Fifths Model Equity Floor',
    status: 'RESOLVED',
    remediationSummary: 'Prompt negative constraints updated to enforce balanced sampling.',
  },
];

export const AlertHistory: React.FC = () => {
  const { addToast } = useToast();
  const [alerts, setAlerts] = useState<AlertRecord[]>(INITIAL_ALERTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      const matchesSearch =
        a.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.nodeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.metric.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.ruleViolated.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSeverity = severityFilter === 'ALL' || a.severity === severityFilter;
      return matchesSearch && matchesSeverity;
    });
  }, [alerts, searchQuery, severityFilter]);

  const handleExportCsv = () => {
    try {
      const headers = [
        'Alert ID',
        'Timestamp (UTC)',
        'Node ID',
        'Severity',
        'Metric',
        'Observed Value',
        'Supervisory Threshold',
        'Rule Violated',
        'Status',
        'Remediation Summary',
      ];

      const rows = filteredAlerts.map((a) => [
        `"${a.id}"`,
        `"${a.timestamp}"`,
        `"${a.nodeId}"`,
        `"${a.severity}"`,
        `"${a.metric}"`,
        `"${a.observedValue}"`,
        `"${a.threshold}"`,
        `"${a.ruleViolated}"`,
        `"${a.status}"`,
        `"${a.remediationSummary.replace(/"/g, '""')}"`,
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Omni_Sentinel_Alert_History_${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      addToast(`Exported ${filteredAlerts.length} alert records to CSV.`, 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to export alert CSV.', 'error');
    }
  };

  const toggleStatus = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const nextStatus = a.status === 'ACTIVE' ? 'CONTAINED' : a.status === 'CONTAINED' ? 'RESOLVED' : 'ACTIVE';
          return { ...a, status: nextStatus };
        }
        return a;
      })
    );
    addToast(`Updated alert ${id} status.`, 'info');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Systemic Risk Alert History & CSV Audit Exporter
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
              AUDIT TRAIL
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete cryptographic event stream of breached invariants, automated micro-quarantines, and containment actions.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-mono font-bold rounded-lg border border-slate-700 flex items-center gap-2 transition-colors shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Alert Log (CSV)</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Alert ID, Node, Metric, or Rule..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs w-full sm:w-auto overflow-x-auto">
          {['ALL', 'CRITICAL', 'ELEVATED', 'GUARDED', 'INFO'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold whitespace-nowrap transition-colors ${
                severityFilter === sev
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-slate-950 rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs font-mono text-slate-300">
          <thead className="bg-slate-900/60 border-b border-slate-800 text-slate-500 uppercase text-[10px] font-bold">
            <tr>
              <th className="px-4 py-3">Alert ID</th>
              <th className="px-4 py-3">Timestamp (UTC)</th>
              <th className="px-4 py-3">Node ID</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Metric & Value</th>
              <th className="px-4 py-3">Rule / Invariant</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Remediation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredAlerts.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500 italic">
                  No alerts match your search and filter criteria.
                </td>
              </tr>
            ) : (
              filteredAlerts.map((a) => (
                <tr key={a.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="px-4 py-3 font-bold text-cyan-400">{a.id}</td>
                  <td className="px-4 py-3 text-slate-400 flex items-center gap-1.5 whitespace-nowrap">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {a.timestamp.replace('T', ' ').replace('Z', '')}
                  </td>
                  <td className="px-4 py-3 text-slate-300 font-bold">{a.nodeId}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        a.severity === 'CRITICAL'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : a.severity === 'ELEVATED'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : a.severity === 'GUARDED'
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {a.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-slate-200">{a.metric}</div>
                    <div className="text-[10px] text-slate-400">
                      Val: <span className="text-rose-400 font-bold">{a.observedValue}</span> (Threshold: {a.threshold})
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300 max-w-xs truncate" title={a.ruleViolated}>
                    {a.ruleViolated}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleStatus(a.id)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                        a.status === 'ACTIVE'
                          ? 'bg-rose-900/40 text-rose-400 hover:bg-rose-900/60'
                          : a.status === 'CONTAINED'
                          ? 'bg-amber-900/40 text-amber-400 hover:bg-amber-900/60'
                          : 'bg-emerald-900/40 text-emerald-400 hover:bg-emerald-900/60'
                      }`}
                      title="Click to toggle status"
                    >
                      {a.status}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-400 max-w-xs truncate" title={a.remediationSummary}>
                    {a.remediationSummary}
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
