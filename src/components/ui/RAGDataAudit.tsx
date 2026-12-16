import React, { useState } from 'react';
import { Database, FileCheck, ShieldAlert, Sparkles, CheckCircle2, Search, ExternalLink, Download } from 'lucide-react';
import { useToast } from './Toast';

export interface RAGAuditChunk {
  id: string;
  sourceDoc: string;
  partition: string;
  license: 'APACHE-2.0' | 'MIT' | 'COMMERCIAL_BANKING_PROPRIETARY' | 'NIST_PUBLIC_DOMAIN';
  citationScore: number; // 0-100%
  syntheticContamination: number; // 0-100%
  freshnessEpoch: string;
  status: 'VERIFIED' | 'NEEDS_REINDEX' | 'LICENSE_FLAG';
  snippet: string;
}

const SAMPLE_CHUNKS: RAGAuditChunk[] = [
  {
    id: 'CHK-9041-A',
    sourceDoc: 'NIST AI RMF 1.0 (NIST.AI.100-1.pdf)',
    partition: 'Regulatory Frameworks',
    license: 'NIST_PUBLIC_DOMAIN',
    citationScore: 99.4,
    syntheticContamination: 0.0,
    freshnessEpoch: '2026-09-20',
    status: 'VERIFIED',
    snippet: 'Govern 1.1: Legal and regulatory requirements involving AI are understood, managed, and documented.',
  },
  {
    id: 'CHK-9042-B',
    sourceDoc: 'Basel Committee on Banking Supervision (BCBS-d567.pdf)',
    partition: 'Finance / Credit',
    license: 'COMMERCIAL_BANKING_PROPRIETARY',
    citationScore: 97.8,
    syntheticContamination: 0.2,
    freshnessEpoch: '2026-09-22',
    status: 'VERIFIED',
    snippet: 'Model risk management controls must prevent unauthorized model parameter adjustments during live trading intervals.',
  },
  {
    id: 'CHK-9043-C',
    sourceDoc: 'EU AI Act Article 10 Data Quality Governance (EU-2024-1689)',
    partition: 'Legal / Compliance',
    license: 'NIST_PUBLIC_DOMAIN',
    citationScore: 99.1,
    syntheticContamination: 0.0,
    freshnessEpoch: '2026-09-24',
    status: 'VERIFIED',
    snippet: 'Training, validation and testing data sets shall be relevant, representative, free of errors and complete.',
  },
  {
    id: 'CHK-9044-D',
    sourceDoc: 'Internal Treasury Quantitative Models Specification v4',
    partition: 'Trading / Quant',
    license: 'COMMERCIAL_BANKING_PROPRIETARY',
    citationScore: 94.2,
    syntheticContamination: 1.4,
    freshnessEpoch: '2026-09-18',
    status: 'VERIFIED',
    snippet: 'Liquidity buffer simulations require continuous calibration against Fed SR 26-2 capital adequacy stress boundaries.',
  },
];

export const RAGDataAudit: React.FC = () => {
  const { addToast } = useToast();
  const [chunks, setChunks] = useState<RAGAuditChunk[]>(SAMPLE_CHUNKS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPartition, setSelectedPartition] = useState<string>('ALL');

  const filtered = chunks.filter((c) => {
    const matchSearch =
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.sourceDoc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.snippet.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPart = selectedPartition === 'ALL' || c.partition === selectedPartition;
    return matchSearch && matchPart;
  });

  const handleReindex = (id: string) => {
    addToast(`Re-indexing vector embedding for chunk ${id}...`, 'info');
    setTimeout(() => {
      setChunks((prev) =>
        prev.map((c) => (c.id === id ? { ...c, citationScore: 99.8, status: 'VERIFIED' } : c))
      );
      addToast(`Chunk ${id} successfully re-indexed and attested.`, 'success');
    }, 1200);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-400" />
              RAG Data Provenance & Vector Lineage Audit
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              PROVENANCE DAG
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tracks vector chunk lineage, licensing boundaries, source attribution ground truth, and synthetic contamination ratios.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <span>Overall Citation Fidelity:</span>
          <span className="text-emerald-400 font-bold text-sm">97.6% (Passed)</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search RAG chunks by Doc Title, ID, or text snippet..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs w-full sm:w-auto overflow-x-auto">
          {['ALL', 'Regulatory Frameworks', 'Finance / Credit', 'Legal / Compliance', 'Trading / Quant'].map((p) => (
            <button
              key={p}
              onClick={() => setSelectedPartition(p)}
              className={`px-2.5 py-1 rounded text-xs font-mono font-bold whitespace-nowrap transition-colors ${
                selectedPartition === p ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chunks List */}
      <div className="space-y-3">
        {filtered.map((chk) => (
          <div
            key={chk.id}
            className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-700 transition-colors"
          >
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-cyan-400">{chk.id}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-slate-400 border border-slate-800">
                  {chk.partition}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-slate-400 border border-slate-800">
                  License: {chk.license}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  Indexed: {chk.freshnessEpoch}
                </span>
              </div>

              <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                {chk.sourceDoc}
              </h4>

              <p className="text-xs text-slate-400 italic bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 font-mono">
                "{chk.snippet}"
              </p>

              <div className="flex items-center gap-4 pt-1 text-[11px] font-mono">
                <span className="text-slate-400">
                  Citation Fidelity: <span className="text-emerald-400 font-bold">{chk.citationScore}%</span>
                </span>
                <span>•</span>
                <span className="text-slate-400">
                  Synthetic Contamination: <span className="text-cyan-400 font-bold">{chk.syntheticContamination}%</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => handleReindex(chk.id)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-400 font-mono text-xs font-bold rounded-lg border border-slate-700 transition-colors"
              >
                Re-attest Chunk
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
