import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Search,
  Download,
  Lock,
  CheckCircle2,
  AlertTriangle,
  FileJson,
  ChevronDown,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import {
  usePersonas,
  computeWormAuditDigest,
  GENESIS_WORM_HASH,
} from '../../contexts/PersonaContext';
import { GovernanceAuditEntry } from '../../types';
import { useToast } from './Toast';

type AuditFilterGroup =
  | 'ALL'
  | 'DEPLOYMENTS_OSCAL'
  | 'MODIFICATIONS'
  | 'DEPLOYMENTS'
  | 'JURISDICTIONS'
  | 'VERSIONS_VOICE'
  | 'DRIFT';

interface ChainVerificationState {
  status: 'IDLE' | 'VERIFIED' | 'TAMPERED';
  verifiedCount: number;
  totalCount: number;
  failedRecordId?: string;
  checkedAtUtc?: string;
}

export const GovernanceAuditLog: React.FC = () => {
  const { governanceAuditLog } = usePersonas();
  const { addToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState<AuditFilterGroup>('ALL');
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>('ALL');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [perRowVerified, setPerRowVerified] = useState<Record<string, 'VERIFIED' | 'TAMPERED'>>({});
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationState, setVerificationState] = useState<ChainVerificationState>({
    status: 'IDLE',
    verifiedCount: 0,
    totalCount: governanceAuditLog.length,
  });

  const allJurisdictions = useMemo(() => {
    const set = new Set<string>();
    governanceAuditLog.forEach((entry) => {
      entry.jurisdictions.forEach((j) => set.add(j));
    });
    return Array.from(set).sort();
  }, [governanceAuditLog]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return governanceAuditLog.filter((entry) => {
      if (filterGroup === 'DEPLOYMENTS_OSCAL') {
        const fmt = String(entry.metadata?.format || '').toUpperCase();
        const isOscalOrDeployment =
          entry.eventType === 'REGULATORY_DEPLOYMENT' ||
          entry.eventType === 'VERSION_COMMITTED' ||
          entry.eventType === 'VERSION_RESTORED' ||
          entry.eventType === 'BRANCH_MERGED' ||
          fmt.includes('OSCAL') ||
          Boolean(entry.metadata?.commitHash);
        if (!isOscalOrDeployment) return false;
      } else if (filterGroup === 'MODIFICATIONS') {
        if (!['TEMPLATE_CREATED', 'TEMPLATE_MODIFIED', 'TEMPLATE_DELETED'].includes(entry.eventType)) {
          return false;
        }
      } else if (filterGroup === 'DEPLOYMENTS') {
        if (entry.eventType !== 'REGULATORY_DEPLOYMENT') return false;
      } else if (filterGroup === 'JURISDICTIONS') {
        if (entry.eventType !== 'JURISDICTION_TAGGED') return false;
      } else if (filterGroup === 'VERSIONS_VOICE') {
        if (!['VERSION_COMMITTED', 'VERSION_RESTORED', 'BRANCH_MERGED', 'VOICE_REVIEW_ATTACHED'].includes(entry.eventType)) {
          return false;
        }
      } else if (filterGroup === 'DRIFT') {
        if (entry.eventType !== 'POLICY_DRIFT_DETECTED') return false;
      }

      if (jurisdictionFilter !== 'ALL' && !entry.jurisdictions.includes(jurisdictionFilter)) {
        return false;
      }

      if (!q) return true;
      const metadataStr = entry.metadata ? JSON.stringify(entry.metadata).toLowerCase() : '';
      return (
        entry.recordId.toLowerCase().includes(q) ||
        entry.targetName.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.eventType.toLowerCase().includes(q) ||
        entry.payloadSha256.toLowerCase().includes(q) ||
        metadataStr.includes(q) ||
        entry.jurisdictions.some((j) => j.toLowerCase().includes(q))
      );
    });
  }, [governanceAuditLog, filterGroup, jurisdictionFilter, searchQuery]);

  const counts = useMemo(() => {
    return {
      total: governanceAuditLog.length,
      modifications: governanceAuditLog.filter((e) =>
        ['TEMPLATE_CREATED', 'TEMPLATE_MODIFIED', 'TEMPLATE_DELETED'].includes(e.eventType)
      ).length,
      restorations: governanceAuditLog.filter((e) => e.eventType === 'VERSION_RESTORED').length,
      deployments: governanceAuditLog.filter((e) => e.eventType === 'REGULATORY_DEPLOYMENT').length,
      oscalExports: governanceAuditLog.filter(
        (e) =>
          String(e.metadata?.format || '').toUpperCase().includes('OSCAL') ||
          e.targetName.toUpperCase().includes('OSCAL')
      ).length,
      versionsAndDeployments: governanceAuditLog.filter(
        (e) =>
          e.eventType === 'REGULATORY_DEPLOYMENT' ||
          e.eventType === 'VERSION_COMMITTED' ||
          e.eventType === 'VERSION_RESTORED' ||
          e.eventType === 'BRANCH_MERGED' ||
          String(e.metadata?.format || '').toUpperCase().includes('OSCAL')
      ).length,
      jurisdictions: governanceAuditLog.filter((e) => e.eventType === 'JURISDICTION_TAGGED').length,
    };
  }, [governanceAuditLog]);

  const handleVerifySingleRecord = async (entry: GovernanceAuditEntry) => {
    const recomputed = await computeWormAuditDigest({
      sequence: entry.sequence,
      recordId: entry.recordId,
      timestampUTC: entry.timestampUTC,
      retentionExpiresUTC: entry.retentionExpiresUTC,
      eventType: entry.eventType,
      actor: entry.actor,
      targetId: entry.targetId,
      targetName: entry.targetName,
      jurisdictions: entry.jurisdictions,
      summary: entry.summary,
      previousRecordHash: entry.previousRecordHash,
    });
    const ok = recomputed === entry.payloadSha256;
    setPerRowVerified((prev) => ({ ...prev, [entry.id]: ok ? 'VERIFIED' : 'TAMPERED' }));
    addToast(
      ok
        ? `Record ${entry.recordId} SHA-256 digest verified (${recomputed.slice(0, 12)}...).`
        : `Record ${entry.recordId} failed SHA-256 verification!`,
      ok ? 'success' : 'error'
    );
  };

  const handleVerifyHashChain = async () => {
    setIsVerifying(true);
    try {
      const ascending = [...governanceAuditLog].sort((a, b) => a.sequence - b.sequence);
      let expectedPrevHash = GENESIS_WORM_HASH;
      let verified = 0;

      for (const entry of ascending) {
        if (entry.previousRecordHash !== expectedPrevHash) {
          setVerificationState({
            status: 'TAMPERED',
            verifiedCount: verified,
            totalCount: ascending.length,
            failedRecordId: entry.recordId,
            checkedAtUtc: new Date().toISOString(),
          });
          addToast(`Hash chain break detected at ${entry.recordId}!`, 'error');
          return;
        }

        const recomputed = await computeWormAuditDigest({
          sequence: entry.sequence,
          recordId: entry.recordId,
          timestampUTC: entry.timestampUTC,
          retentionExpiresUTC: entry.retentionExpiresUTC,
          eventType: entry.eventType,
          actor: entry.actor,
          targetId: entry.targetId,
          targetName: entry.targetName,
          jurisdictions: entry.jurisdictions,
          summary: entry.summary,
          previousRecordHash: entry.previousRecordHash,
        });

        if (recomputed !== entry.payloadSha256) {
          setVerificationState({
            status: 'TAMPERED',
            verifiedCount: verified,
            totalCount: ascending.length,
            failedRecordId: entry.recordId,
            checkedAtUtc: new Date().toISOString(),
          });
          addToast(`SHA-256 payload mismatch at ${entry.recordId}!`, 'error');
          return;
        }

        expectedPrevHash = entry.payloadSha256;
        verified += 1;
      }

      setVerificationState({
        status: 'VERIFIED',
        verifiedCount: verified,
        totalCount: ascending.length,
        checkedAtUtc: new Date().toISOString(),
      });
      addToast(
        `SEC Rule 17a-4(f) SHA-256 hash chain verified intact across all ${verified} WORM records.`,
        'success'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleExportSec17a4Json = () => {
    const manifest = {
      schema: 'SEC-Rule-17a-4f-WORM-Prompt-Governance-Ledger-v1',
      regulation: '17 CFR § 240.17a-4(f) & (b) — 7-Year Non-Rewriteable Non-Erasable Storage',
      exportedAtUTC: new Date().toISOString(),
      totalRecords: governanceAuditLog.length,
      genesisHash: GENESIS_WORM_HASH,
      latestSealHash: governanceAuditLog[0]?.payloadSha256 || GENESIS_WORM_HASH,
      records: governanceAuditLog,
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sec-17a4-prompt-audit-ledger-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported SEC Rule 17a-4(f) WORM audit archive (JSON).', 'success');
  };

  const handleExportCsv = () => {
    const headers = [
      'Sequence',
      'Record_ID',
      'Timestamp_UTC',
      'Retention_Expires_UTC',
      'Event_Type',
      'Actor',
      'Target_ID',
      'Target_Name',
      'Jurisdictions',
      'Previous_Record_Hash',
      'Payload_SHA256',
      'WORM_Status',
      'Legal_Hold',
      'Summary',
    ];
    const rows = filteredEntries.map((e: GovernanceAuditEntry) =>
      [
        e.sequence,
        e.recordId,
        e.timestampUTC,
        e.retentionExpiresUTC,
        e.eventType,
        `"${e.actor.replace(/"/g, '""')}"`,
        `"${e.targetId}"`,
        `"${e.targetName.replace(/"/g, '""')}"`,
        `"${e.jurisdictions.join(';')}"`,
        e.previousRecordHash,
        e.payloadSha256,
        e.wormStatus,
        e.legalHold,
        `"${e.summary.replace(/"/g, '""')}"`,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sec-17a4-audit-trail-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported filtered SEC Rule 17a-4 audit log as CSV.', 'success');
  };

  const formatEventTone = (eventType: GovernanceAuditEntry['eventType']) => {
    switch (eventType) {
      case 'REGULATORY_DEPLOYMENT':
        return 'text-emerald-300 bg-emerald-950/70 border-emerald-800';
      case 'JURISDICTION_TAGGED':
        return 'text-cyan-300 bg-cyan-950/70 border-cyan-800';
      case 'TEMPLATE_DELETED':
      case 'POLICY_DRIFT_DETECTED':
        return 'text-rose-300 bg-rose-950/70 border-rose-800';
      case 'BRANCH_MERGED':
      case 'VERSION_COMMITTED':
        return 'text-indigo-300 bg-indigo-950/70 border-indigo-800';
      case 'VERSION_RESTORED':
        return 'text-fuchsia-300 bg-fuchsia-950/70 border-fuchsia-800';
      case 'VOICE_REVIEW_ATTACHED':
        return 'text-amber-300 bg-amber-950/70 border-amber-800';
      default:
        return 'text-slate-200 bg-slate-800 border-slate-700';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>SEC Rule 17a-4(f) WORM Governance Audit Log</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Append-only, SHA-256 hash-chained ledger capturing every prompt template edit, jurisdiction assignment, version commit, voice review, and regulatory deployment with 7-year non-erasable retention.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => void handleVerifyHashChain()}
            disabled={isVerifying || governanceAuditLog.length === 0}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-mono font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
            <span>{isVerifying ? 'Verifying Chain...' : 'Verify SHA-256 Chain'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportSec17a4Json}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export 17a-4 JSON</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Strip + Chain Integrity Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
          <div className="text-[10px] font-mono uppercase text-slate-500">WORM Records Sealed</div>
          <div className="text-lg font-mono font-bold text-slate-100 tabular-nums mt-0.5">
            {counts.total}
          </div>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
          <div className="text-[10px] font-mono uppercase text-slate-500">Deployments &amp; OSCAL Exports</div>
          <div className="text-lg font-mono font-bold text-emerald-300 tabular-nums mt-0.5">
            {counts.deployments} <span className="text-xs text-cyan-400 font-normal">({counts.oscalExports} OSCAL)</span>
          </div>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
          <div className="text-[10px] font-mono uppercase text-slate-500">Template Mutations</div>
          <div className="text-lg font-mono font-bold text-cyan-300 tabular-nums mt-0.5">
            {counts.modifications}
          </div>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
          <div className="text-[10px] font-mono uppercase text-slate-500">Retention Mandate</div>
          <div className="text-sm font-mono font-bold text-slate-200 mt-1">17 CFR 240.17a-4(f)</div>
        </div>
        <div
          className={`border rounded-lg p-3 ${
            verificationState.status === 'TAMPERED'
              ? 'bg-rose-950/40 border-rose-700'
              : verificationState.status === 'VERIFIED'
              ? 'bg-emerald-950/40 border-emerald-700'
              : 'bg-slate-950 border-slate-800'
          }`}
        >
          <div className="text-[10px] font-mono uppercase text-slate-400">Integrity Status</div>
          <div className="text-xs font-mono font-bold mt-1 flex items-center gap-1.5">
            {verificationState.status === 'VERIFIED' ? (
              <span className="text-emerald-300 flex items-center gap-1 tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" />
                CHAIN INTACT ({verificationState.verifiedCount}/{verificationState.totalCount})
              </span>
            ) : verificationState.status === 'TAMPERED' ? (
              <span className="text-rose-300 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                MISMATCH ({verificationState.failedRecordId})
              </span>
            ) : (
              <span className="text-slate-300 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                WORM LOCKED (UNEDITABLE)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3">
        <div className="flex items-center gap-1 flex-wrap font-mono text-xs">
          {(
            [
              { id: 'ALL', label: 'All Events' },
              { id: 'DEPLOYMENTS_OSCAL', label: `Deployments & OSCAL (${counts.versionsAndDeployments})` },
              { id: 'MODIFICATIONS', label: 'Template Changes' },
              { id: 'DEPLOYMENTS', label: 'OSCAL & Deployments Only' },
              { id: 'JURISDICTIONS', label: 'Jurisdictions' },
              { id: 'VERSIONS_VOICE', label: `Restores & Versions (${counts.restorations})` },
              { id: 'DRIFT', label: 'Policy Drift' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilterGroup(item.id)}
              className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterGroup === item.id
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={jurisdictionFilter}
            onChange={(e) => setJurisdictionFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-cyan-300 outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Jurisdictions</option>
            {allJurisdictions.map((jur) => (
              <option key={jur} value={jur}>
                {jur}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search record, hash, actor..."
              className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-emerald-500 w-56"
            />
          </div>
        </div>
      </div>

      {/* WORM Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400">
                <th className="py-2.5 px-3">Record ID</th>
                <th className="py-2.5 px-3">Timestamp (UTC)</th>
                <th className="py-2.5 px-3">Retention Expiry</th>
                <th className="py-2.5 px-3">Event Type</th>
                <th className="py-2.5 px-3">Template / Artifact</th>
                <th className="py-2.5 px-3">Jurisdictions</th>
                <th className="py-2.5 px-3">Actor</th>
                <th className="py-2.5 px-3">SHA-256 Chain Proof</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-mono">
                    No SEC Rule 17a-4 audit records match the active filter criteria.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => {
                  const isExpanded = expandedRowId === entry.id;
                  return (
                    <React.Fragment key={entry.id}>
                      <tr
                        onClick={() => setExpandedRowId(isExpanded ? null : entry.id)}
                        className="hover:bg-slate-900/60 transition-colors cursor-pointer"
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-200 whitespace-nowrap tabular-nums">
                          <div className="flex items-center gap-1.5">
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                            )}
                            <span>{entry.recordId}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-300 whitespace-nowrap tabular-nums">
                          {entry.timestampUTC.replace('T', ' ').slice(0, 19)}Z
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                          {entry.retentionExpiresUTC.slice(0, 10)} (+7Y)
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded border text-[10px] font-mono font-semibold ${formatEventTone(
                              entry.eventType
                            )}`}
                          >
                            {entry.eventType}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-200 max-w-[260px]" title={entry.summary}>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold truncate">{entry.targetName}</span>
                            {String(entry.metadata?.format || '').toUpperCase().includes('OSCAL') && (
                              <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/80 text-[9px] font-mono shrink-0">
                                OSCAL
                              </span>
                            )}
                            {entry.metadata?.commitHash && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/80 text-[9px] font-mono shrink-0">
                                #{String(entry.metadata.commitHash)}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{entry.summary}</div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-cyan-300 whitespace-nowrap">
                          {entry.jurisdictions.join(' · ')}
                        </td>
                        <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">{entry.actor}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-emerald-400 whitespace-nowrap tabular-nums">
                          {entry.payloadSha256.slice(0, 14)}...
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-900/50">
                          <td colSpan={8} className="p-4 border-t border-slate-800/70">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-mono">
                              <div className="space-y-1.5">
                                <div className="text-slate-400">
                                  Summary: <span className="text-slate-200 font-sans">{entry.summary}</span>
                                </div>
                                <div className="text-slate-400">
                                  WORM Lock Status:{' '}
                                  <span className="text-emerald-300 font-bold">{entry.wormStatus}</span> · Legal Hold:{' '}
                                  <span className="text-amber-300 font-bold">{entry.legalHold ? 'ENFORCED' : 'NONE'}</span>
                                </div>
                                <div className="text-slate-400">
                                  Target ID: <span className="text-slate-300">{entry.targetId}</span>
                                </div>
                                {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                                  <div className="pt-1.5 flex flex-wrap gap-1.5">
                                    {Object.entries(entry.metadata).map(([k, v]) => (
                                      <span
                                        key={k}
                                        className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-cyan-300 break-all"
                                      >
                                        <span className="text-slate-500">{k}:</span> {String(v)}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="space-y-2 break-all">
                                <div className="text-slate-400">
                                  Prev SHA-256: <span className="text-slate-300">{entry.previousRecordHash}</span>
                                </div>
                                <div className="text-slate-400">
                                  Record SHA-256: <span className="text-emerald-300">{entry.payloadSha256}</span>
                                </div>
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      void handleVerifySingleRecord(entry);
                                    }}
                                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-950 text-emerald-300 border border-slate-700 hover:border-emerald-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                                  >
                                    <RefreshCw className="w-3 h-3" />
                                    <span>Verify Record Hash</span>
                                  </button>
                                  {perRowVerified[entry.id] === 'VERIFIED' && (
                                    <span className="text-emerald-400 font-bold flex items-center gap-1 text-[10px]">
                                      <CheckCircle2 className="w-3 h-3" /> SHA-256 Digest Verified
                                    </span>
                                  )}
                                  {perRowVerified[entry.id] === 'TAMPERED' && (
                                    <span className="text-rose-400 font-bold flex items-center gap-1 text-[10px]">
                                      <AlertTriangle className="w-3 h-3" /> Digest Mismatch
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
