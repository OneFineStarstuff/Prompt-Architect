import React, { useState } from 'react';
import {
  useGovernance,
  AuditEventType
} from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import { exportRegulatorDossierPDF } from '../../utils/dossierPdfExporter';
import {
  Database,
  ShieldCheck,
  Search,
  Plus,
  CheckCircle2,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  RefreshCw,
  Download,
  FileSpreadsheet,
  FileText,
  Lock,
  Filter
} from 'lucide-react';

export const FirestoreAuditLogPanel: React.FC = () => {
  const {
    role,
    currentUser,
    signInWithGoogle,
    signOutUser,
    auditLogs,
    supervisoryNotes,
    liveRiskIndices,
    recordAuditEvent,
    acknowledgeAuditLog,
    syncLocalAuditLogsToFirestore
  } = useGovernance();

  const [eventFilter, setEventFilter] = useState<'ALL' | AuditEventType>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newEventType, setNewEventType] = useState<AuditEventType>('USER_INTERVENTION');
  const [newSeverity, setNewSeverity] = useState<'NOMINAL' | 'ELEVATED' | 'CRITICAL'>('NOMINAL');
  const [newTarget, setNewTarget] = useState<string>('CD-04 / GIEN-ZTAI-02');
  const [newSummary, setNewSummary] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const filteredLogs = auditLogs.filter((entry) => {
    if (eventFilter !== 'ALL' && entry.eventType !== eventFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        entry.targetResource.toLowerCase().includes(q) ||
        entry.actionSummary.toLowerCase().includes(q) ||
        entry.pqcSignatureHash.toLowerCase().includes(q) ||
        entry.actorRole.toLowerCase().includes(q) ||
        entry.eventType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreateManualAuditLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTarget.trim() || !newSummary.trim()) return;

    const entry = await recordAuditEvent({
      eventType: newEventType,
      severity: newSeverity,
      targetResource: newTarget.trim().slice(0, 200),
      actionSummary: newSummary.trim().slice(0, 2000)
    });

    setNewSummary('');
    setShowAddForm(false);
    setStatusNotice(
      `Anchored audit entry ${entry.id} (${
        entry.persistedInFirestore ? 'Cloud Firestore + WORM' : 'Local WORM Buffer'
      })`
    );
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleSyncToFirestore = async () => {
    setIsSyncing(true);
    try {
      const count = await syncLocalAuditLogsToFirestore();
      setStatusNotice(`Synchronized ${count} audit log record(s) to Cloud Firestore.`);
      setTimeout(() => setStatusNotice(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      setStatusNotice('Authenticated with Google — Cloud Firestore WORM Audit Sync Active');
      setTimeout(() => setStatusNotice(null), 4000);
    } catch (err: any) {
      setStatusNotice(
        `Auth notice: ${err?.message || 'Popup closed or restricted in preview environment'}`
      );
      setTimeout(() => setStatusNotice(null), 4000);
    }
  };

  const handleExportAuditCSV = () => {
    const escapeCsvField = (value: unknown): string => {
      const str = value === null || value === undefined ? '' : String(value);
      const cleaned = str.replace(/\r?\n|\r/g, ' ');
      return `"${cleaned.replace(/"/g, '""')}"`;
    };

    const headers = [
      'Record_ID',
      'Timestamp_UTC',
      'Event_Type',
      'Actor_Role',
      'Severity',
      'Target_Resource',
      'Audit_Action_Summary',
      'PQC_ML_DSA_65_Signature_Hash',
      'Ratified_Sealed',
      'Persisted_In_Firestore',
      'User_Partition_ID',
      'Regulatory_Schema_Version'
    ];

    const sourceRecords = filteredLogs.length > 0 ? filteredLogs : auditLogs;

    const csvRows = [
      headers.join(','),
      ...sourceRecords.map((entry) =>
        [
          escapeCsvField(entry.id),
          escapeCsvField(entry.timestampUTC),
          escapeCsvField(entry.eventType),
          escapeCsvField(entry.actorRole.toUpperCase()),
          escapeCsvField(entry.severity),
          escapeCsvField(entry.targetResource),
          escapeCsvField(entry.actionSummary),
          escapeCsvField(entry.pqcSignatureHash),
          escapeCsvField(entry.acknowledged ? 'SEALED' : 'PENDING_COUNTERSIGN'),
          escapeCsvField(entry.persistedInFirestore ? 'CLOUD_FIRESTORE_SYNCED' : 'LOCAL_WORM_MIRROR'),
          escapeCsvField(entry.userId),
          escapeCsvField('GIEN-FIRESTORE-WORM-AUDIT-CSV-v2.0')
        ].join(',')
      )
    ];

    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gien-firestore-audit-log-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    setStatusNotice(
      `Exported ${sourceRecords.length} Firestore audit record(s) to CSV for offline regulatory submission.`
    );
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleExportAuditPDF = () => {
    const sourceRecords = filteredLogs.length > 0 ? filteredLogs : auditLogs;
    const file = exportRegulatorDossierPDF({
      view: 'compliance',
      role,
      liveIndices: liveRiskIndices,
      auditLogs: sourceRecords,
      supervisoryNotes
    });
    setStatusNotice(
      `Exported Compliance Matrix & ${sourceRecords.length} Audit Log record(s) to ${file} (<title>, <abstract>, <content>).`
    );
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleExportAuditJSON = () => {
    const payload = {
      schema: 'GIEN-FIRESTORE-WORM-AUDIT-LOG-v2.0',
      databaseId: 'ai-studio-47fcd9c6-becb-458d-a16a-17e69631c9ac',
      exportedAtUTC: new Date().toISOString(),
      totalEntries: auditLogs.length,
      entries: auditLogs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gien-firestore-audit-log-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const eventBadgeStyles: Record<AuditEventType, string> = {
    USER_INTERVENTION: 'bg-amber-950/80 text-amber-300 border-amber-800/70',
    COMPLIANCE_MODIFICATION: 'bg-indigo-950/80 text-indigo-300 border-indigo-800/70',
    BRIEFING_ACCESS: 'bg-cyan-950/80 text-cyan-300 border-cyan-800/70',
    POLICY_DIFF_RATIFICATION: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/70'
  };

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Top Header & Firestore Connection Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800/70">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-100 font-mono uppercase tracking-wider">
                Persistent Firestore WORM Supervisory Audit Log
              </h3>
              {currentUser && currentUser.emailVerified ? (
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 text-[10px] font-mono font-bold flex items-center gap-1">
                  <Cloud className="w-3 h-3" /> FIRESTORE LIVE SYNC
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-[10px] font-mono font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" /> WORM BUFFER + FIRESTORE READY
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Immutable-grade audit trail recording all user interventions, compliance modifications, policy diff ratifications, and briefing accesses for GIEN treaty readiness.
            </p>
          </div>
        </div>

        {/* Right Controls: Google Auth, Sync, Log Entry, Export */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {currentUser ? (
            <>
              <button
                onClick={handleSyncToFirestore}
                disabled={isSyncing}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 transition-colors cursor-pointer"
                title="Sync local WORM buffer records to Cloud Firestore"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Sync Firestore</span>
              </button>
              <button
                onClick={() => void signOutUser()}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 transition-colors cursor-pointer"
                title={`Signed in as ${currentUser.email || currentUser.uid}`}
              >
                <LogOut className="w-3.5 h-3.5 text-rose-400" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              onClick={handleGoogleSignIn}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-700 text-indigo-200 font-bold transition-colors cursor-pointer"
              title="Authenticate with Google to persist audit logs directly to your Cloud Firestore partition"
            >
              <LogIn className="w-3.5 h-3.5 text-indigo-400" />
              <span>Connect Firestore Auth</span>
            </button>
          )}

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Audit Event</span>
          </button>

          <button
            onClick={handleExportAuditPDF}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-700 text-indigo-200 font-bold transition-colors cursor-pointer"
            title="Export Compliance Matrix and Firestore Audit Logs to formatted PDF with <title>, <abstract>, and <content> headers"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export PDF ({filteredLogs.length})</span>
          </button>

          <button
            onClick={handleExportAuditCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 font-bold transition-colors cursor-pointer"
            title="Export Firestore audit log data into RFC-4180 CSV format for offline regulatory submission"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV ({filteredLogs.length})</span>
          </button>

          <button
            onClick={handleExportAuditJSON}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 transition-colors cursor-pointer"
            title="Export audit trail as JSON"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>JSON ({auditLogs.length})</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="p-2.5 rounded-lg bg-emerald-950/70 border border-emerald-800 text-xs font-mono text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Manual Audit Event Recording Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateManualAuditLog}
          className="p-4 rounded-xl bg-gray-950 border border-indigo-700/60 space-y-3 animate-in fade-in"
        >
          <div className="flex items-center justify-between text-xs font-mono text-indigo-300 border-b border-gray-800 pb-2">
            <span className="font-bold uppercase">
              Commit New Supervisory Audit Record (Schema: GienAuditLogEntry)
            </span>
            <span>Active Role: {role.toUpperCase()}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
            <div>
              <label className="block text-[10px] uppercase text-gray-400 mb-1">
                Event Category
              </label>
              <select
                value={newEventType}
                onChange={(e) => setNewEventType(e.target.value as AuditEventType)}
                className="w-full px-2.5 py-1.5 rounded bg-gray-900 border border-gray-800 text-gray-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="USER_INTERVENTION">USER_INTERVENTION</option>
                <option value="COMPLIANCE_MODIFICATION">COMPLIANCE_MODIFICATION</option>
                <option value="BRIEFING_ACCESS">BRIEFING_ACCESS</option>
                <option value="POLICY_DIFF_RATIFICATION">POLICY_DIFF_RATIFICATION</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 mb-1">
                Severity Classification
              </label>
              <select
                value={newSeverity}
                onChange={(e) =>
                  setNewSeverity(e.target.value as 'NOMINAL' | 'ELEVATED' | 'CRITICAL')
                }
                className="w-full px-2.5 py-1.5 rounded bg-gray-900 border border-gray-800 text-gray-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="NOMINAL">NOMINAL</option>
                <option value="ELEVATED">ELEVATED</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 mb-1">
                Target Resource / Control (max 200 chars)
              </label>
              <input
                type="text"
                maxLength={200}
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                placeholder="e.g., CD-04 / SGR-028 / CI-014"
                className="w-full px-2.5 py-1.5 rounded bg-gray-900 border border-gray-800 text-gray-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">
              Audit Action Summary & Evidence Description (max 2000 chars)
            </label>
            <textarea
              rows={2}
              maxLength={2000}
              value={newSummary}
              onChange={(e) => setNewSummary(e.target.value)}
              placeholder="Describe the supervisory intervention, compliance modification, or briefing audit action..."
              className="w-full p-2.5 rounded bg-gray-900 border border-gray-800 text-xs text-gray-100 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded bg-gray-800 text-gray-300 text-xs font-mono cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold cursor-pointer"
            >
              Sign & Write to Firestore Audit Log
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-gray-950 p-1 rounded-lg border border-gray-800 text-[11px] font-mono">
          <Filter className="w-3.5 h-3.5 text-gray-400 ml-1.5 mr-0.5" />
          {(
            [
              { id: 'ALL', label: `All (${auditLogs.length})` },
              { id: 'USER_INTERVENTION', label: 'Interventions' },
              { id: 'COMPLIANCE_MODIFICATION', label: 'Compliance Mods' },
              { id: 'BRIEFING_ACCESS', label: 'Briefing Access' },
              { id: 'POLICY_DIFF_RATIFICATION', label: 'Policy Diffs' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setEventFilter(tab.id)}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                eventFilter === tab.id
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px] flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by target, role, or PQC hash..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-950">
        <table className="w-full text-left text-xs font-mono border-collapse">
          <thead>
            <tr className="border-b border-gray-800 bg-gray-900/80 text-gray-400 text-[10px] uppercase tracking-wider">
              <th className="py-2.5 px-3">Timestamp (UTC)</th>
              <th className="py-2.5 px-3">Event Type</th>
              <th className="py-2.5 px-3">Role</th>
              <th className="py-2.5 px-3">Target Resource</th>
              <th className="py-2.5 px-3">Audit Action Summary</th>
              <th className="py-2.5 px-3">PQC ML-DSA-65 Seal</th>
              <th className="py-2.5 px-3 text-right">Ratification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60 text-gray-200">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-gray-900/50 transition-colors">
                <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-gray-400">
                  {log.timestampUTC}
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap">
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                      eventBadgeStyles[log.eventType]
                    }`}
                  >
                    {log.eventType}
                  </span>
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap uppercase text-[11px] text-indigo-300 font-bold">
                  {log.actorRole}
                </td>
                <td className="py-2.5 px-3 font-semibold text-gray-100 max-w-[180px] truncate" title={log.targetResource}>
                  {log.targetResource}
                </td>
                <td className="py-2.5 px-3 text-[11px] text-gray-300 font-sans max-w-md leading-snug">
                  {log.actionSummary}
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap text-[10px] text-emerald-400">
                  <div className="flex items-center gap-1" title={log.pqcSignatureHash}>
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{log.pqcSignatureHash.slice(0, 12)}...</span>
                    {log.persistedInFirestore ? (
                      <span title="Persisted in Cloud Firestore">
                        <Cloud className="w-3 h-3 text-cyan-400 ml-1" />
                      </span>
                    ) : (
                      <span title="Stored in local WORM mirror">
                        <CloudOff className="w-3 h-3 text-gray-500 ml-1" />
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap text-right">
                  {log.acknowledged ? (
                    <span className="px-2 py-0.5 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                      SEALED ✓
                    </span>
                  ) : (
                    <button
                      onClick={() => void acknowledgeAuditLog(log.id)}
                      className="px-2.5 py-1 rounded bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700 text-[10px] font-bold transition-colors cursor-pointer"
                      title="Counter-sign and terminal-lock this audit record"
                    >
                      Counter-Sign
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
