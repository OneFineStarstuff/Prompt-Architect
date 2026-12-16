import React, { useState, useMemo } from 'react';
import {
  FileCheck2,
  ShieldCheck,
  Search,
  Filter,
  Download,
  CheckCircle2,
  Lock,
  ArrowUpDown,
  Eye,
  Copy
} from 'lucide-react';
import { useToast } from '../ui/Toast';

export interface RegulatoryEventEntry {
  id: string;
  timestampUTC: string;
  framework: string;
  controlDomain: string;
  category: 'POLICY_UPDATE' | 'THRESHOLD_BREACH' | 'PQC_SEAL' | 'CONSTITUTIONAL_AUDIT';
  description: string;
  signatory: string;
  cryptographicStatus: 'VERIFIED_FIPS204' | 'ANCHORED_MERKLE' | 'PENDING_ATTESTATION';
  merkleHash: string;
  oscalControlId: string;
}

const INITIAL_REGULATORY_EVENTS: RegulatoryEventEntry[] = [
  {
    id: 'REG-EVT-2026-11-081',
    timestampUTC: '2026-11-08 08:58:12 UTC',
    framework: 'EU AI Act Article 14 / Annex IV',
    controlDomain: 'CD-01 (Constitutional Invariant)',
    category: 'PQC_SEAL',
    description: 'Sealed 24-hour continuous human agency and oversight log via post-quantum Dilithium signature.',
    signatory: 'Dr. Elena Rostova (Lead AI Safety)',
    cryptographicStatus: 'VERIFIED_FIPS204',
    merkleHash: '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f',
    oscalControlId: 'oscal:eu-ai-art14'
  },
  {
    id: 'REG-EVT-2026-11-080',
    timestampUTC: '2026-11-07 22:15:30 UTC',
    framework: 'Protocol SGR-028 / CFE-1.0 §4.2',
    controlDomain: 'CD-06 (Containment Architecture)',
    category: 'THRESHOLD_BREACH',
    description: 'Catastrophic risk kernel p(doom) spiked to 0.0215; automated electro-optical circuit-breaker interlock engaged.',
    signatory: 'Autonomous Guardian v2.4',
    cryptographicStatus: 'VERIFIED_FIPS204',
    merkleHash: '0x3e1d90a4f5c6b7e8a91234567890abcdef1234567890abcdef1234567890abcd',
    oscalControlId: 'oscal:sgr028-circuit'
  },
  {
    id: 'REG-EVT-2026-11-079',
    timestampUTC: '2026-11-07 16:40:05 UTC',
    framework: 'SEC Rule 17a-4 / FINRA 4511',
    controlDomain: 'CD-03 (WORM Ledger Integrity)',
    category: 'POLICY_UPDATE',
    description: 'Affirmed 10-year legal hold on algorithmic broker-dealer prompt templates through November 2036.',
    signatory: 'Chief Compliance Examiner (SEC Delegated)',
    cryptographicStatus: 'ANCHORED_MERKLE',
    merkleHash: '0x99281aef1029384756bcdef1234567890abcdef1234567890abcdef1234567890',
    oscalControlId: 'oscal:sec17a4-hold'
  },
  {
    id: 'REG-EVT-2026-11-078',
    timestampUTC: '2026-11-07 11:20:18 UTC',
    framework: 'DORA Article 30 / ISO 42001',
    controlDomain: 'CD-04 (Zero-Trust TEE Attestation)',
    category: 'CONSTITUTIONAL_AUDIT',
    description: 'Hardware quote verification completed across 16,856 AMD SEV-SNP enclaves with zero microcode variance.',
    signatory: 'Marcus Brody, CEH, CISA',
    cryptographicStatus: 'VERIFIED_FIPS204',
    merkleHash: '0x8812cde4b3211094ba879a1011ec89b4317654ac90987211bfabce114400298e',
    oscalControlId: 'oscal:dora-art30'
  },
  {
    id: 'REG-EVT-2026-11-077',
    timestampUTC: '2026-11-06 20:05:42 UTC',
    framework: 'Fed SR 11-7 / Basel IV Pillar 2',
    controlDomain: 'CD-02 (Systemic Risk Coupling)',
    category: 'POLICY_UPDATE',
    description: 'Recalibrated S_sys early warning tripwire sensitivity ceiling from 0.0900 to 0.0800.',
    signatory: 'Joint Central Banking AI Working Group',
    cryptographicStatus: 'ANCHORED_MERKLE',
    merkleHash: '0x4f8eb920c810d7a83c7b2e9871034baec981fca58912cde4b3211094ba879a10',
    oscalControlId: 'oscal:fed-sr117-ssys'
  }
];

export const ComplianceAuditTable: React.FC = () => {
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'timestampUTC' | 'framework' | 'cryptographicStatus'>('timestampUTC');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [selectedEvent, setSelectedEvent] = useState<RegulatoryEventEntry | null>(null);

  const filteredEvents = useMemo(() => {
    let list = INITIAL_REGULATORY_EVENTS.filter((e) => {
      if (categoryFilter !== 'ALL' && e.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          e.id.toLowerCase().includes(q) ||
          e.framework.toLowerCase().includes(q) ||
          e.controlDomain.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.signatory.toLowerCase().includes(q) ||
          e.merkleHash.toLowerCase().includes(q)
        );
      }
      return true;
    });

    list.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    return list;
  }, [search, categoryFilter, sortField, sortAsc]);

  const handleExportCSV = () => {
    let csv = 'EventID,TimestampUTC,Framework,ControlDomain,Category,Description,Signatory,CryptographicStatus,MerkleHash,OSCALControlID\n';
    filteredEvents.forEach((e) => {
      csv += `"${e.id}","${e.timestampUTC}","${e.framework}","${e.controlDomain}","${e.category}","${e.description}","${e.signatory}","${e.cryptographicStatus}","${e.merkleHash}","${e.oscalControlId}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compliance_audit_events_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Compliance audit events exported to CSV.', 'info');
  };

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/90 shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-gray-900 border-b border-gray-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-gray-100 font-mono tracking-wide">
                Compliance Audit Table &amp; Cryptographic Verification Registry
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800">
                FIPS 204 Validated
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Chronological log of cross-jurisdictional regulatory events, threshold breaches, and post-quantum Merkle commitments.
            </p>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Download className="w-3.5 h-3.5" /> Export Audit CSV
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-4 py-3 bg-gray-950/60 border-b border-gray-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-gray-500" /> Category:
          </span>
          {[
            { id: 'ALL', label: 'All Events' },
            { id: 'PQC_SEAL', label: 'PQC Seals' },
            { id: 'POLICY_UPDATE', label: 'Policy Updates' },
            { id: 'THRESHOLD_BREACH', label: 'Breaches' },
            { id: 'CONSTITUTIONAL_AUDIT', label: 'Audits' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-all border ${
                categoryFilter === cat.id
                  ? 'bg-cyan-600 text-white border-cyan-500 shadow-sm'
                  : 'bg-gray-900 text-gray-400 border-gray-800 hover:bg-gray-800 hover:text-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search event, framework, or hash..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-8 pr-3 py-1 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-cyan-500 font-mono"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono text-left">
          <thead className="bg-gray-900 border-b border-gray-800 text-gray-400 text-[11px]">
            <tr>
              <th
                onClick={() => {
                  setSortField('timestampUTC');
                  setSortAsc(!sortAsc);
                }}
                className="p-3 cursor-pointer hover:text-gray-200 select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Timestamp (UTC)</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3">Event ID</th>
              <th
                onClick={() => {
                  setSortField('framework');
                  setSortAsc(!sortAsc);
                }}
                className="p-3 cursor-pointer hover:text-gray-200 select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Framework &amp; Domain</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3">Summary Description</th>
              <th
                onClick={() => {
                  setSortField('cryptographicStatus');
                  setSortAsc(!sortAsc);
                }}
                className="p-3 cursor-pointer hover:text-gray-200 select-none"
              >
                <div className="flex items-center gap-1">
                  <span>Cryptographic Proof</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="p-3">Signatory</th>
              <th className="p-3">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800 text-gray-300">
            {filteredEvents.map((evt) => (
              <tr key={evt.id} className="hover:bg-gray-850/60 transition-colors">
                <td className="p-3 text-gray-400 whitespace-nowrap">{evt.timestampUTC}</td>
                <td className="p-3 font-bold text-cyan-400 whitespace-nowrap">{evt.id}</td>
                <td className="p-3">
                  <div className="font-semibold text-gray-200">{evt.framework}</div>
                  <div className="text-[10px] text-gray-400">{evt.controlDomain}</div>
                </td>
                <td className="p-3 text-gray-300 max-w-xs">{evt.description}</td>
                <td className="p-3 whitespace-nowrap">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border flex items-center gap-1 w-fit ${
                      evt.cryptographicStatus === 'VERIFIED_FIPS204'
                        ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                        : evt.cryptographicStatus === 'ANCHORED_MERKLE'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                        : 'bg-amber-950 text-amber-300 border-amber-700'
                    }`}
                  >
                    <ShieldCheck className="w-3 h-3" />
                    {evt.cryptographicStatus}
                  </span>
                </td>
                <td className="p-3 text-gray-300 whitespace-nowrap">{evt.signatory}</td>
                <td className="p-3 whitespace-nowrap">
                  <button
                    onClick={() => setSelectedEvent(evt)}
                    className="p-1 text-gray-400 hover:text-cyan-300 rounded hover:bg-gray-800 transition-colors"
                    title="Inspect Cryptographic Proof"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Proof Inspection Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <h3 className="text-sm font-bold text-gray-100 font-mono flex items-center gap-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                Proof Inspection: {selectedEvent.id}
              </h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[10px]">Framework &amp; OSCAL Control:</span>
                <span className="text-cyan-300 font-bold">{selectedEvent.framework}</span>
                <span className="text-gray-500 block text-[11px]">{selectedEvent.oscalControlId}</span>
              </div>

              <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[10px]">Merkle Root Digest:</span>
                <span className="text-emerald-400 text-[11px] break-all select-all">
                  {selectedEvent.merkleHash}
                </span>
              </div>

              <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[10px]">Signatory Authority:</span>
                <span className="text-gray-200">{selectedEvent.signatory}</span>
                <span className="text-gray-500 block text-[10px]">{selectedEvent.timestampUTC}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(selectedEvent.merkleHash);
                  addToast('Merkle hash copied to clipboard.', 'success');
                }}
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Digest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceAuditTable;
