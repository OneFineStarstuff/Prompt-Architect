import React, { useState, useMemo } from 'react';
import {
  FileCheck2,
  Lock,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ArrowUpDown,
  ShieldCheck,
  Download,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  X
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

export interface WormComplianceEvent {
  id: string;
  blockHeight: number;
  timestampUTC: string;
  eventType: 'COMPLIANCE_EVALUATION' | 'POLICY_SCAN' | 'SILICON_ATTESTATION' | 'SECURITY_HOTPATCH' | 'MODEL_VALIDATION' | 'CIRCUIT_BREAKER_TRIP';
  actorRole: string;
  targetControl: string;
  statutoryRef: string;
  summary: string;
  merkleLeafHash: string;
  pqcSignatureDigest: string;
  wormStatus: 'WORM_VERIFIED' | 'PQC_SEALED' | 'SEC_17a4_LOCKED';
}

const INITIAL_WORM_EVENTS: WormComplianceEvent[] = [
  {
    id: 'WORM-EVT-846124',
    blockHeight: 846124,
    timestampUTC: '2026-11-03 00:46:12 UTC',
    eventType: 'COMPLIANCE_EVALUATION',
    actorRole: 'SUPERVISORY_AUDITOR',
    targetControl: 'CD-01 (Algorithmic Governance)',
    statutoryRef: 'EU AI Act Art. 14 / ISO 42001 Sec 8',
    summary: 'Dual-key human oversight quorum evaluated; approved automated portfolio rebalancing thresholds.',
    merkleLeafHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d',
    pqcSignatureDigest: 'ML-DSA-87 / 0x9b4a1f88c3e07d21a94bc72e11893f00',
    wormStatus: 'WORM_VERIFIED'
  },
  {
    id: 'WORM-EVT-846123',
    blockHeight: 846123,
    timestampUTC: '2026-11-03 00:44:20 UTC',
    eventType: 'SILICON_ATTESTATION',
    actorRole: 'GOVERNANCE_ENGINEER',
    targetControl: 'CD-04 (Confidential Compute)',
    statutoryRef: 'EU DORA Art. 9 & NIS2 Directive',
    summary: 'Verified remote vTPM measurements across 18,940 AMD SEV-SNP enclaves; hotpatch GIEN-ZTAI-02 active.',
    merkleLeafHash: '0x4f8eb920c810d7a8b1c2e3f4a5b6c7d8e9f0a1b2',
    pqcSignatureDigest: 'SLH-DSA-SHAKE / 0x3d2e1c4b5a6f7e8d9c0b1a2e3f4d5c6b',
    wormStatus: 'SEC_17a4_LOCKED'
  },
  {
    id: 'WORM-EVT-846122',
    blockHeight: 846122,
    timestampUTC: '2026-11-03 00:41:05 UTC',
    eventType: 'MODEL_VALIDATION',
    actorRole: 'VALIDATION_BOARD',
    targetControl: 'CD-02 (Model Risk Management)',
    statutoryRef: 'Fed SR 11-7 / SR 26-2',
    summary: 'Completed adversarial perturbation drill against StaR-MoE routing matrix under simulated liquidity crunch.',
    merkleLeafHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    pqcSignatureDigest: 'ML-DSA-87 / 0x7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f',
    wormStatus: 'WORM_VERIFIED'
  },
  {
    id: 'WORM-EVT-846121',
    blockHeight: 846121,
    timestampUTC: '2026-11-03 00:35:48 UTC',
    eventType: 'POLICY_SCAN',
    actorRole: 'SYSTEM_DAEMON',
    targetControl: 'CD-08 (Cryptographic Auditability)',
    statutoryRef: 'SEC Rule 17a-4 / FINRA Rule 4511',
    summary: 'Automated OSCAL 1.1.2 compliance scan verified 542 of 549 rules compliant across all member nodes.',
    merkleLeafHash: '0x3e1d90a4f5c6b7e8a91234567890abcdef123456',
    pqcSignatureDigest: 'ML-DSA-87 / 0x1f2e3d4c5b6a7f8e9d0c1b2a3f4e5d6c',
    wormStatus: 'SEC_17a4_LOCKED'
  },
  {
    id: 'WORM-EVT-846120',
    blockHeight: 846120,
    timestampUTC: '2026-11-03 00:30:10 UTC',
    eventType: 'CIRCUIT_BREAKER_TRIP',
    actorRole: 'OMNI_SENTINEL',
    targetControl: 'CD-03 (Systemic Contagion)',
    statutoryRef: 'CFE-1.0 Treaty Invariant CI-004',
    summary: 'Deterministic eBPF routing isolation activated on synthetic node cluster after S_sys reached 0.1510.',
    merkleLeafHash: '0x8f3c1a90e21b7d54c8a1928374e6f102a9b3c4d5',
    pqcSignatureDigest: 'ML-DSA-87 / 0x8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d',
    wormStatus: 'PQC_SEALED'
  }
];

export const ComplianceAuditTrail: React.FC = () => {
  const { role, recordAuditEvent } = useGovernance();

  const [events, setEvents] = useState<WormComplianceEvent[]>(INITIAL_WORM_EVENTS);
  const [sortOrder, setSortOrder] = useState<'DESC' | 'ASC'>('DESC');
  const [selectedEventType, setSelectedEventType] = useState<'ALL' | WormComplianceEvent['eventType']>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeInspectingEvent, setActiveInspectingEvent] = useState<WormComplianceEvent | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const sortedAndFilteredEvents = useMemo(() => {
    let list = events.filter((e) => {
      if (selectedEventType !== 'ALL' && e.eventType !== selectedEventType) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          e.id.toLowerCase().includes(q) ||
          e.targetControl.toLowerCase().includes(q) ||
          e.summary.toLowerCase().includes(q) ||
          e.statutoryRef.toLowerCase().includes(q)
        );
      }
      return true;
    });

    list.sort((a, b) => {
      return sortOrder === 'DESC' ? b.blockHeight - a.blockHeight : a.blockHeight - b.blockHeight;
    });

    return list;
  }, [events, sortOrder, selectedEventType, searchQuery]);

  const handleCopy = (text: string, id: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedHash(id);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const getStatusBadge = (status: WormComplianceEvent['wormStatus']) => {
    switch (status) {
      case 'WORM_VERIFIED':
        return { label: 'WORM Verified', cls: 'bg-emerald-950 border-emerald-700 text-emerald-300' };
      case 'SEC_17a4_LOCKED':
        return { label: 'SEC 17a-4 Locked', cls: 'bg-sky-950 border-sky-700 text-sky-300' };
      case 'PQC_SEALED':
        return { label: 'PQC Dual Sealed', cls: 'bg-purple-950 border-purple-700 text-purple-300' };
    }
  };

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 space-y-4 font-mono">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-700 text-emerald-400">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider flex items-center gap-2">
                <span>WORM Regulatory Compliance Audit Trail</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-[10px] text-emerald-300">
                  Immutable Non-Erasable Storage
                </span>
              </h3>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Write-Once-Read-Many (WORM) statutory compliance ledger anchored by dual NIST FIPS 204/205 post-quantum signatures and Merkle-DAG proofs.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSortOrder(sortOrder === 'DESC' ? 'ASC' : 'DESC')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
            <span>Sort: {sortOrder === 'DESC' ? 'Newest First' : 'Oldest First'}</span>
          </button>
        </div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-950 p-3 rounded-xl border border-gray-800 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-gray-500 uppercase mr-1">Event Type:</span>
          {(['ALL', 'COMPLIANCE_EVALUATION', 'POLICY_SCAN', 'SILICON_ATTESTATION', 'MODEL_VALIDATION', 'CIRCUIT_BREAKER_TRIP'] as const).map(
            (t) => {
              const isSelected = selectedEventType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedEventType(t)}
                  className={`px-2 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {t.replace(/_/g, ' ')}
                </button>
              );
            }
          )}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search control or statute..."
            className="pl-8 pr-3 py-1 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 w-52"
          />
        </div>
      </div>

      {/* WORM EVENTS TABLE */}
      <div className="overflow-x-auto rounded-xl border border-gray-800">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-gray-950 text-gray-400 border-b border-gray-800 text-[10px] uppercase">
            <tr>
              <th className="p-3">Block</th>
              <th className="p-3">Timestamp (UTC)</th>
              <th className="p-3">Event Type</th>
              <th className="p-3">Control Domain &amp; Statutory Ref</th>
              <th className="p-3">Summary</th>
              <th className="p-3">Merkle Digest</th>
              <th className="p-3 text-right">WORM Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/80 bg-gray-900/60">
            {sortedAndFilteredEvents.map((evt) => (
              <tr
                key={evt.id}
                onClick={() => setActiveInspectingEvent(evt)}
                className="hover:bg-gray-800/40 cursor-pointer transition-colors"
              >
                <td className="p-3 font-bold text-sky-400">#{evt.blockHeight}</td>
                <td className="p-3 text-gray-400 text-[11px] whitespace-nowrap">{evt.timestampUTC}</td>
                <td className="p-3">
                  <span className="px-1.5 py-0.5 rounded bg-gray-950 border border-gray-800 text-cyan-300 text-[10px]">
                    {evt.eventType.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="p-3">
                  <span className="font-bold text-gray-200 block">{evt.targetControl}</span>
                  <span className="text-[10px] text-indigo-400">{evt.statutoryRef}</span>
                </td>
                <td className="p-3 text-gray-300 text-[11px] font-sans max-w-sm truncate" title={evt.summary}>
                  {evt.summary}
                </td>
                <td className="p-3">
                  <span className="text-gray-400">{evt.merkleLeafHash.slice(0, 12)}...</span>
                </td>
                <td className="p-3 text-right whitespace-nowrap">
                  <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold ${getStatusBadge(evt.wormStatus).cls}`}>
                    {getStatusBadge(evt.wormStatus).label}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* DETAIL INSPECTION MODAL */}
      {activeInspectingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden font-mono text-xs">
            <div className="p-4 bg-gray-950 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-gray-100 uppercase">
                  WORM Merkle Leaf Record (Block #{activeInspectingEvent.blockHeight})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveInspectingEvent(null)}
                className="text-gray-400 hover:text-gray-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Event Summary:</span>
                <p className="text-gray-200 font-sans mt-0.5 leading-relaxed bg-gray-950 p-2.5 rounded-lg border border-gray-800">
                  {activeInspectingEvent.summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                  <span className="text-gray-500 uppercase block text-[9px]">Target Control</span>
                  <span className="text-indigo-300 font-bold">{activeInspectingEvent.targetControl}</span>
                </div>
                <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                  <span className="text-gray-500 uppercase block text-[9px]">Statutory Reference</span>
                  <span className="text-cyan-300 font-bold">{activeInspectingEvent.statutoryRef}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                  <span>Cryptographic Merkle Leaf Hash (WORM Anchor):</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeInspectingEvent.merkleLeafHash, 'hash')}
                    className="text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copiedHash === 'hash' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy</span>
                  </button>
                </div>
                <pre className="p-2 rounded bg-gray-950 border border-gray-800 text-[10px] text-emerald-300 break-all">
                  {activeInspectingEvent.merkleLeafHash}
                </pre>
              </div>

              <div>
                <span className="text-[10px] text-gray-500 uppercase block mb-1">NIST FIPS 204 PQC Signature:</span>
                <pre className="p-2 rounded bg-gray-950 border border-gray-800 text-[10px] text-purple-300 break-all">
                  {activeInspectingEvent.pqcSignatureDigest}
                </pre>
              </div>
            </div>

            <div className="p-3 bg-gray-950 border-t border-gray-800 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveInspectingEvent(null)}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer transition-colors"
              >
                Close Audit Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
