import React, { useState, useMemo } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  FileCheck2,
  ShieldCheck,
  AlertTriangle,
  Search,
  Filter,
  Download,
  CheckCircle2,
  Lock,
  Eye,
  Copy,
  Sliders,
  Sparkles,
} from 'lucide-react';

export interface PolicyAuditEvent {
  id: string;
  timestampUTC: string;
  category: 'POLICY_MODIFICATION' | 'THRESHOLD_BREACH' | 'ATTESTATION_SEAL' | 'CIRCUIT_BREAKER';
  controlDomain: string; // CD-01 to CD-10
  standardFramework: string;
  description: string;
  previousValue: string;
  newValue: string;
  cryptographicHash: string;
  verificationStatus: 'VERIFIED_PQC' | 'ANCHORED_MERKLE' | 'PENDING_ATTESTATION';
  signatory: string;
}

export const INITIAL_POLICY_AUDIT_EVENTS: PolicyAuditEvent[] = [
  {
    id: 'PAE-2026-11-041',
    timestampUTC: '2026-11-06 08:30:15 UTC',
    category: 'POLICY_MODIFICATION',
    controlDomain: 'CD-02 (Systemic Risk Coupling)',
    standardFramework: 'CFE-1.0 §4.2 / Basel IV Pillar 2',
    description: 'Lowered S_sys warning sensitivity ceiling from 0.0900 to 0.0800 for high-frequency algorithmic nodes.',
    previousValue: 'S_sys_warning = 0.0900',
    newValue: 'S_sys_warning = 0.0800',
    cryptographicHash: '0x8f2a1b9c3d4e5f60718293a4b5c6d7e8f9a0b1c2',
    verificationStatus: 'VERIFIED_PQC',
    signatory: 'Dr. Elena Rostova (Lead AI Safety)',
  },
  {
    id: 'PAE-2026-11-040',
    timestampUTC: '2026-11-05 22:15:30 UTC',
    category: 'THRESHOLD_BREACH',
    controlDomain: 'CD-06 (Containment Architecture)',
    standardFramework: 'EU AI Act Article 14 / Protocol SGR-028',
    description: 'Catastrophic risk kernel p(doom) spiked to 0.0215 (statutory limit 0.0200); automatic circuit-breaker quarantine triggered.',
    previousValue: 'p(doom) = 0.0125',
    newValue: 'p(doom) = 0.0215 (Quarantined)',
    cryptographicHash: '0x3e1d90a4f5c6b7e8a91234567890abcdef123456',
    verificationStatus: 'VERIFIED_PQC',
    signatory: 'Autonomous Guardian Stack v2.4',
  },
  {
    id: 'PAE-2026-11-039',
    timestampUTC: '2026-11-05 16:45:10 UTC',
    category: 'POLICY_MODIFICATION',
    controlDomain: 'CD-04 (Cryptographic Integrity)',
    standardFramework: 'SEC Rule 17a-4(f) / NIST FIPS 204',
    description: 'Mandated ML-DSA-87 Category 5 lattice digital signatures across all regulatory export endpoints.',
    previousValue: 'Signature: RSA-4096 / ECDSA-P384',
    newValue: 'Signature: NIST FIPS 204 ML-DSA-87',
    cryptographicHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    verificationStatus: 'VERIFIED_PQC',
    signatory: 'Chief Cryptographic Officer',
  },
  {
    id: 'PAE-2026-11-038',
    timestampUTC: '2026-11-04 11:20:00 UTC',
    category: 'ATTESTATION_SEAL',
    controlDomain: 'CD-05 (zk-SNARK Pipelines)',
    standardFramework: 'DORA Article 9 / Plonk Attestation',
    description: 'Recursive zk-SNARK attestation proof batch #124800 validated across 1,420 G-SIFI clearing nodes.',
    previousValue: 'Proof Batch #124799',
    newValue: 'Proof Batch #124800 (99.98% Coherence)',
    cryptographicHash: '0x4f8eb920c810d7a8b1c2e3f4a5b6c7d8e9f0a1b2',
    verificationStatus: 'ANCHORED_MERKLE',
    signatory: 'Supervisory College Plonk Prover',
  },
  {
    id: 'PAE-2026-11-037',
    timestampUTC: '2026-11-03 14:10:45 UTC',
    category: 'CIRCUIT_BREAKER',
    controlDomain: 'CD-08 (RAG Grounding & Hallucination)',
    standardFramework: 'NIST AI 600-1 / ISO 42001',
    description: 'Clamped inference generation temperature to 0.0 and enforced dual vector store cross-verification.',
    previousValue: 'Temperature = 0.35',
    newValue: 'Temperature = 0.0 (Zero Speculation)',
    cryptographicHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d',
    verificationStatus: 'VERIFIED_PQC',
    signatory: 'Omni-Sentinel Safety Interlock',
  },
];

export const GovernanceAuditTrail: React.FC = () => {
  const { role } = useGovernance();
  const [events, setEvents] = useState<PolicyAuditEvent[]>(INITIAL_POLICY_AUDIT_EVENTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [inspectEvent, setInspectEvent] = useState<PolicyAuditEvent | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchCat = selectedCategory === 'ALL' || ev.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        ev.description.toLowerCase().includes(q) ||
        ev.id.toLowerCase().includes(q) ||
        ev.controlDomain.toLowerCase().includes(q) ||
        ev.standardFramework.toLowerCase().includes(q) ||
        ev.cryptographicHash.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [events, selectedCategory, searchQuery]);

  const handleCopy = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  const handleExportCSV = () => {
    const headers = [
      'Event ID',
      'Timestamp (UTC)',
      'Category',
      'Control Domain',
      'Standard Framework',
      'Description',
      'Previous Value',
      'New Value',
      'Cryptographic Hash',
      'Verification Status',
      'Signatory',
    ];

    const rows = filteredEvents.map((e) => [
      `"${e.id}"`,
      `"${e.timestampUTC}"`,
      `"${e.category}"`,
      `"${e.controlDomain}"`,
      `"${e.standardFramework}"`,
      `"${e.description.replace(/"/g, '""')}"`,
      `"${e.previousValue}"`,
      `"${e.newValue}"`,
      `"${e.cryptographicHash}"`,
      `"${e.verificationStatus}"`,
      `"${e.signatory}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Governance_Audit_Trail_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl bg-gray-900 border border-gray-800 p-5 space-y-6 shadow-xl text-gray-100">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-950/80 border border-indigo-700/80 text-indigo-400">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Governance Audit Trail &amp; Policy Modification Ledger
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-indigo-950 border border-indigo-800 text-[10px] font-mono text-indigo-300 font-bold">
                Cryptographically Attested
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Chronological log of OPA-Rego policy adjustments, threshold changes, and circuit-breaker deployments with PQC cryptographic status indicators.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-750 border border-gray-700 text-xs font-mono text-gray-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by policy, domain, framework, or cryptographic hash..."
            className="bg-transparent border-none text-white focus:outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-gray-500" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1 text-gray-200 cursor-pointer"
          >
            <option value="ALL">All Event Categories (4)</option>
            <option value="POLICY_MODIFICATION">Policy Modifications</option>
            <option value="THRESHOLD_BREACH">Threshold Breaches</option>
            <option value="ATTESTATION_SEAL">Attestation Seals</option>
            <option value="CIRCUIT_BREAKER">Circuit Breakers</option>
          </select>
        </div>
      </div>

      {/* AUDIT TABLE */}
      <div className="rounded-xl border border-gray-800 overflow-hidden bg-gray-950">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-900 text-gray-400 border-b border-gray-800">
              <tr>
                <th className="p-3">Event ID</th>
                <th className="p-3">Timestamp (UTC)</th>
                <th className="p-3">Category</th>
                <th className="p-3">Domain & Framework</th>
                <th className="p-3">Modification Details</th>
                <th className="p-3">Cryptographic Digest</th>
                <th className="p-3 text-right">PQC Status</th>
                <th className="p-3 text-center">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              {filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-gray-900/50 transition-colors">
                  <td className="p-3 font-bold text-indigo-400">{ev.id}</td>
                  <td className="p-3 text-gray-400 whitespace-nowrap">{ev.timestampUTC}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ev.category === 'POLICY_MODIFICATION'
                          ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                          : ev.category === 'THRESHOLD_BREACH'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : ev.category === 'CIRCUIT_BREAKER'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {ev.category.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="font-bold text-gray-200">{ev.controlDomain}</div>
                    <div className="text-[10px] text-gray-500">{ev.standardFramework}</div>
                  </td>
                  <td className="p-3 max-w-[280px]">
                    <div className="text-gray-300 leading-snug line-clamp-2" title={ev.description}>
                      {ev.description}
                    </div>
                    <div className="text-[10px] text-cyan-400 font-mono mt-0.5">{ev.newValue}</div>
                  </td>
                  <td className="p-3 font-mono text-[11px] text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate max-w-[110px]">{ev.cryptographicHash}</span>
                      <button
                        onClick={() => handleCopy(ev.cryptographicHash)}
                        className="text-gray-500 hover:text-white cursor-pointer"
                        title="Copy Hash"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ev.verificationStatus === 'VERIFIED_PQC'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                      }`}
                    >
                      ✓ {ev.verificationStatus === 'VERIFIED_PQC' ? 'PQC VERIFIED' : 'ANCHORED'}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => setInspectEvent(ev)}
                      className="p-1.5 rounded-lg bg-gray-850 hover:bg-gray-750 text-gray-300 hover:text-white transition-colors cursor-pointer"
                      title="Inspect Policy Evidence"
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
      {inspectEvent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-indigo-600/60 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4 text-gray-100 font-mono text-xs">
            <div className="flex justify-between items-center border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm text-white">
                  Policy Attestation Verification: {inspectEvent.id}
                </span>
              </div>
              <button
                onClick={() => setInspectEvent(null)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Control Domain:</span>
                <span className="text-white font-bold">{inspectEvent.controlDomain}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Framework Standard:</span>
                <span className="text-cyan-300">{inspectEvent.standardFramework}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Detailed Changelog / Invariant:</span>
                <p className="text-gray-300 leading-relaxed font-sans text-xs">{inspectEvent.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                  <span className="text-[10px] text-gray-500 uppercase block">Prior Invariant:</span>
                  <span className="text-rose-400">{inspectEvent.previousValue}</span>
                </div>
                <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                  <span className="text-[10px] text-gray-500 uppercase block">Active Invariant:</span>
                  <span className="text-emerald-400">{inspectEvent.newValue}</span>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Cryptographic Hash Digest (NIST FIPS 204):</span>
                <div className="p-2 rounded bg-gray-950 border border-gray-800 break-all text-[11px] text-indigo-300">
                  {inspectEvent.cryptographicHash}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase block">Authoritative Signatory:</span>
                <span className="text-gray-300">{inspectEvent.signatory}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-800 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectEvent(null)}
                className="px-4 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs"
              >
                Close Attestation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
