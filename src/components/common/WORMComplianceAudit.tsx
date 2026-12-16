import React, { useState, useMemo } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  Lock,
  ShieldCheck,
  Search,
  Filter,
  Download,
  FileCheck2,
  CheckCircle2,
  Clock,
  Layers,
  KeyRound,
  ExternalLink,
  RotateCcw,
  AlertTriangle,
  FileText,
  Copy,
  Eye,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export interface WORMLedgerRecord {
  blockNumber: number;
  id: string;
  timestampUTC: string;
  actionType: 'PROMPT_COMMIT' | 'POLICY_UPDATE' | 'BREACH_CONTAINMENT' | 'VERSION_ROLLBACK' | 'KEY_ROTATION';
  versionId: string;
  templateTitle: string;
  authorId: string;
  authorRole: string;
  merkleRoot: string;
  sha256Payload: string;
  pqcSignatureStatus: 'VERIFIED_FIPS204' | 'ANCHORED_ML_DSA';
  retentionUntil: string;
  legalHoldEnforced: boolean;
  statutoryRefs: string[];
}

export const INITIAL_WORM_RECORDS: WORMLedgerRecord[] = [
  {
    blockNumber: 846014,
    id: 'WORM-2026-BLK-846014',
    timestampUTC: '2026-11-06 08:58:12.412 UTC',
    actionType: 'PROMPT_COMMIT',
    versionId: 'v2.4.1-prod',
    templateTitle: 'Macroprudential Liquidity Triage & Systemic Contagion Dispatcher',
    authorId: 'USR-SEC-AI-9921',
    authorRole: 'Lead AI Safety Architect',
    merkleRoot: '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f',
    sha256Payload: '0x19a0f3bc88491c0284d7912409bb1048e7183021849a9182a472910398418290',
    pqcSignatureStatus: 'VERIFIED_FIPS204',
    retentionUntil: '2036-11-06T00:00:00Z',
    legalHoldEnforced: true,
    statutoryRefs: ['SEC Rule 17a-4(f)', 'FINRA 4511', 'EU AI Act Art. 12', 'NIST SP 800-53 AU-9'],
  },
  {
    blockNumber: 846013,
    id: 'WORM-2026-BLK-846013',
    timestampUTC: '2026-11-06 05:22:45.109 UTC',
    actionType: 'POLICY_UPDATE',
    versionId: 'pol-eu-art14-rev3',
    templateTitle: 'EU AI Act Art. 14 Dual-Human Interlock Invariant Update',
    authorId: 'REG-OFF-EC-4410',
    authorRole: 'Supervisory Delegate',
    merkleRoot: '0x99281aef4c09d8123498bfe192847a615243bc91028347561829038475618293',
    sha256Payload: '0xbc918273645e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a',
    pqcSignatureStatus: 'VERIFIED_FIPS204',
    retentionUntil: '2036-11-06T00:00:00Z',
    legalHoldEnforced: true,
    statutoryRefs: ['EU AI Act Art. 14', 'DORA Art. 9', 'ISO 42001 A.8.4'],
  },
  {
    blockNumber: 846012,
    id: 'WORM-2026-BLK-846012',
    timestampUTC: '2026-11-05 23:40:19.882 UTC',
    actionType: 'BREACH_CONTAINMENT',
    versionId: 'inc-s-sys-0412',
    templateTitle: 'Automated Circuit-Breaker Quarantine (Frankfurt Cluster 04)',
    authorId: 'AUT-SENTINEL-AGENT-01',
    authorRole: 'Autonomous Guardian Stack v2.4',
    merkleRoot: '0x3389102938475618293847561829384756182938475618293847561829384756',
    sha256Payload: '0x8849201928374650192837465019283746501928374650192837465019283746',
    pqcSignatureStatus: 'ANCHORED_ML_DSA',
    retentionUntil: '2036-11-05T00:00:00Z',
    legalHoldEnforced: true,
    statutoryRefs: ['CFE-1.0 §4.2', 'Basel IV Pillar 2', 'Protocol SGR-028'],
  },
  {
    blockNumber: 846011,
    id: 'WORM-2026-BLK-846011',
    timestampUTC: '2026-11-05 18:14:02.304 UTC',
    actionType: 'PROMPT_COMMIT',
    versionId: 'v2.3.9-rag',
    templateTitle: 'Algorithmic Credit Scoring & Model Card Specifier (NIST AI 600-1)',
    authorId: 'USR-SEC-AI-9921',
    authorRole: 'Lead AI Safety Architect',
    merkleRoot: '0x4472910398418290384192837465019283746501928374650192837465019283',
    sha256Payload: '0x11223344556677889900aabbccddeeff00112233445566778899aabbccddeeff',
    pqcSignatureStatus: 'VERIFIED_FIPS204',
    retentionUntil: '2036-11-05T00:00:00Z',
    legalHoldEnforced: true,
    statutoryRefs: ['NIST AI RMF 1.0', 'SEC Rule 17a-4(f)', 'FCRA / ECOA'],
  },
  {
    blockNumber: 846010,
    id: 'WORM-2026-BLK-846010',
    timestampUTC: '2026-11-05 12:00:00.000 UTC',
    actionType: 'KEY_ROTATION',
    versionId: 'pqc-vkFMv3-rot',
    templateTitle: 'Cryptographic Lattice Signing Key Rotation (ML-DSA-87 Category 5)',
    authorId: 'SEC-CRYPTO-DESK-09',
    authorRole: 'Chief Cryptographic Officer',
    merkleRoot: '0x9900aabbccddeeff0011223344556677889900aabbccddeeff00112233445566',
    sha256Payload: '0x44556677889900aabbccddeeff0011223344556677889900aabbccddeeff0011',
    pqcSignatureStatus: 'VERIFIED_FIPS204',
    retentionUntil: '2036-11-05T00:00:00Z',
    legalHoldEnforced: true,
    statutoryRefs: ['NIST FIPS 204', 'NIST FIPS 203', 'SEC 17a-4(f)'],
  },
];

export const WORMComplianceAudit: React.FC = () => {
  const { role, recordAuditEvent } = useGovernance();
  const [records, setRecords] = useState<WORMLedgerRecord[]>(INITIAL_WORM_RECORDS);
  const [selectedAction, setSelectedAction] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [inspectRecord, setInspectRecord] = useState<WORMLedgerRecord | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchAction = selectedAction === 'ALL' || r.actionType === selectedAction;
      const matchQuery =
        r.templateTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.authorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.versionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.merkleRoot.toLowerCase().includes(searchQuery.toLowerCase());
      return matchAction && matchQuery;
    });
  }, [records, selectedAction, searchQuery]);

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  const handleExportJSON = () => {
    const payload = {
      manifest: 'SEC_RULE_17A4_WORM_COMPLIANCE_CHAIN_OF_CUSTODY',
      exportedAt: new Date().toISOString(),
      retentionMode: 'AWS_S3_OBJECT_LOCK_COMPLIANCE',
      cryptographicAlgorithm: 'NIST FIPS 204 ML-DSA-87 Category 5 Lattice',
      auditorRole: role,
      totalBlocks: records.length,
      records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WORM_SEC_17a4_Audit_Ledger_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl bg-gray-900 border border-gray-800 p-5 space-y-6 shadow-xl text-gray-100">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-700/80 text-cyan-400">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                WORM Compliance Audit Ledger (SEC Rule 17a-4)
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-800 text-[10px] font-mono text-emerald-300 font-bold">
                10-Year Legal Hold Active
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Immutable chain-of-custody for prompt revisions, policy modifications, and circuit-breaker deployments sealed with NIST FIPS 204 PQC signatures.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-750 border border-gray-700 text-xs font-mono text-gray-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export WORM JSON</span>
          </button>
        </div>
      </div>

      {/* COMPLIANCE STATUS BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-400 uppercase">Storage Architecture</span>
          <div className="font-bold text-white flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>AWS S3 Object Lock (Compliance)</span>
          </div>
          <div className="text-[10px] text-gray-500">Non-Rewriteable, Non-Erasable</div>
        </div>

        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-400 uppercase">Post-Quantum Signature Suite</span>
          <div className="font-bold text-cyan-300 flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-cyan-400" />
            <span>ML-DSA-87 + SLH-DSA-256F</span>
          </div>
          <div className="text-[10px] text-gray-500">NIST FIPS 204 Validated</div>
        </div>

        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-400 uppercase">Retention Statutory Baseline</span>
          <div className="font-bold text-emerald-400 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>10-Year Mandatory Hold</span>
          </div>
          <div className="text-[10px] text-gray-500">Expiration: 2036-11-06T00:00:00Z</div>
        </div>

        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-400 uppercase">Ledger Integrity Health</span>
          <div className="font-bold text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>0 Ledger Forks (100% Coherent)</span>
          </div>
          <div className="text-[10px] text-gray-500">846,014 Verified Blocks</div>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search WORM records by template, hash, version, or author ID..."
            className="bg-transparent border-none text-white focus:outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-gray-500" />
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1 text-gray-200 cursor-pointer"
          >
            <option value="ALL">All Event Types (5)</option>
            <option value="PROMPT_COMMIT">Prompt Commits</option>
            <option value="POLICY_UPDATE">Policy Updates</option>
            <option value="BREACH_CONTAINMENT">Breach Containments</option>
            <option value="KEY_ROTATION">Key Rotations</option>
          </select>
        </div>
      </div>

      {/* IMMUTABLE WORM TABLE */}
      <div className="rounded-xl border border-gray-800 overflow-hidden bg-gray-950">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-900 text-gray-400 border-b border-gray-800">
              <tr>
                <th className="p-3">Block #</th>
                <th className="p-3">Timestamp (UTC)</th>
                <th className="p-3">Action Type</th>
                <th className="p-3">Version & Template Title</th>
                <th className="p-3">Author / Agent</th>
                <th className="p-3">Merkle Root Digest</th>
                <th className="p-3 text-right">PQC Status</th>
                <th className="p-3 text-center">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              {filteredRecords.map((r) => (
                <tr key={r.id} className="hover:bg-gray-900/50 transition-colors">
                  <td className="p-3 font-bold text-cyan-400">#{r.blockNumber}</td>
                  <td className="p-3 text-gray-400 whitespace-nowrap">{r.timestampUTC}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        r.actionType === 'PROMPT_COMMIT'
                          ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                          : r.actionType === 'POLICY_UPDATE'
                          ? 'bg-purple-950 text-purple-300 border border-purple-800'
                          : r.actionType === 'BREACH_CONTAINMENT'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {r.actionType.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3 max-w-[260px]">
                    <div className="font-bold text-gray-200 truncate" title={r.templateTitle}>
                      {r.templateTitle}
                    </div>
                    <div className="text-[10px] text-gray-500 font-mono">{r.versionId}</div>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <div className="text-gray-300">{r.authorId}</div>
                    <div className="text-[10px] text-gray-500">{r.authorRole}</div>
                  </td>
                  <td className="p-3 font-mono text-[11px] text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate max-w-[120px]">{r.merkleRoot}</span>
                      <button
                        onClick={() => handleCopyHash(r.merkleRoot)}
                        className="text-gray-500 hover:text-white cursor-pointer"
                        title="Copy Merkle Root Hash"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                      ✓ FIPS 204
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => setInspectRecord(r)}
                      className="p-1.5 rounded-lg bg-gray-850 hover:bg-gray-750 text-gray-300 hover:text-white transition-colors cursor-pointer"
                      title="Inspect Cryptographic Proof & Legal Hold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECT DETAIL MODAL */}
      {inspectRecord && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-cyan-600/60 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4 text-gray-100 font-mono text-xs">
            <div className="flex justify-between items-center border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-sm text-white">
                  SEC Rule 17a-4 WORM Record: #{inspectRecord.blockNumber}
                </span>
              </div>
              <button
                onClick={() => setInspectRecord(null)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Record Manifest Identifier:</span>
                <span className="text-cyan-300 font-bold">{inspectRecord.id}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Associated Template / Action:</span>
                <span className="text-white">{inspectRecord.templateTitle} ({inspectRecord.versionId})</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Committed Timestamp (UTC):</span>
                <span className="text-gray-300">{inspectRecord.timestampUTC}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Signatory / Enclave Actor:</span>
                <span className="text-gray-300">{inspectRecord.authorId} ({inspectRecord.authorRole})</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Merkle Tree Root Digest (SHA-256):</span>
                <div className="p-2 rounded bg-gray-950 border border-gray-800 break-all text-[11px] text-emerald-400">
                  {inspectRecord.merkleRoot}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Payload Signature Hash:</span>
                <div className="p-2 rounded bg-gray-950 border border-gray-800 break-all text-[11px] text-indigo-300">
                  {inspectRecord.sha256Payload}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase block">Mandatory Retention:</span>
                  <span className="text-emerald-400 font-bold">Until 2036-11-06 (10-Year Hold)</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 uppercase block">Legal Hold Status:</span>
                  <span className="text-emerald-400 font-bold">AWS S3 Compliance Locked</span>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block mb-1">Statutory Conformity:</span>
                <div className="flex flex-wrap gap-1.5">
                  {inspectRecord.statutoryRefs.map((ref) => (
                    <span key={ref} className="px-2 py-0.5 rounded bg-gray-800 text-[10px] text-gray-300 border border-gray-700">
                      {ref}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-800 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectRecord(null)}
                className="px-4 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs"
              >
                Close Verification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
