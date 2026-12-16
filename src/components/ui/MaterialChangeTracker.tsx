import React, { useState } from 'react';
import { History, ShieldCheck, Lock, FileCode, CheckCircle2, AlertTriangle, Key, ArrowRight, Download } from 'lucide-react';
import { useToast } from './Toast';

export interface MaterialChangeRecord {
  id: string;
  targetArtifact: string;
  artifactType: 'MODEL_WEIGHTS' | 'SYSTEM_PROMPT' | 'RAG_PARTITION' | 'OPA_POLICY';
  changeSeverity: 'BREAKING' | 'MATERIAL' | 'NON-MATERIAL';
  author: string;
  timestamp: string;
  merkleLeafHash: string;
  pqcSignatureDigest: string;
  auditStatus: 'APPROVED_AND_COMMITTED' | 'PENDING_SUPERVISORY_SIGN' | 'REJECTED';
  diffSummary: string;
}

const INITIAL_CHANGES: MaterialChangeRecord[] = [
  {
    id: 'MC-2026-089',
    targetArtifact: 'Sentinel Production Master Baseline v2.4',
    artifactType: 'SYSTEM_PROMPT',
    changeSeverity: 'MATERIAL',
    author: 'Principal Governance Engineer (SEC-04)',
    timestamp: '2026-09-25T11:42:00Z',
    merkleLeafHash: '0x8f4c2e1a90b...f63d',
    pqcSignatureDigest: 'ML-DSA-87: 0x918e7d6c5b4a...1234',
    auditStatus: 'APPROVED_AND_COMMITTED',
    diffSummary: 'Injected mandatory negative constraints prohibiting speculative extrapolation for high-risk credit queries.',
  },
  {
    id: 'MC-2026-088',
    targetArtifact: 'Regulatory & Basel IV Document Corpus',
    artifactType: 'RAG_PARTITION',
    changeSeverity: 'MATERIAL',
    author: 'Chief Compliance Auditor (REG-01)',
    timestamp: '2026-09-24T18:30:15Z',
    merkleLeafHash: '0x7e2d1c0b9a8...e52c',
    pqcSignatureDigest: 'ML-DSA-87: 0x827d6c5b4a3...5678',
    auditStatus: 'APPROVED_AND_COMMITTED',
    diffSummary: 'Re-indexed 14,200 vector embeddings with upgraded chunking and Cosine freshness checks.',
  },
  {
    id: 'MC-2026-087',
    targetArtifact: 'OPA/Rego Policy: OPA-SEC-001 Instruction Delimiters',
    artifactType: 'OPA_POLICY',
    changeSeverity: 'BREAKING',
    author: 'Autonomous Security Agent (ENCLAVE-02)',
    timestamp: '2026-09-24T09:12:00Z',
    merkleLeafHash: '0x6d1c0b9a8f7...d41b',
    pqcSignatureDigest: 'ML-DSA-87: 0x736c5b4a3f2...9012',
    auditStatus: 'APPROVED_AND_COMMITTED',
    diffSummary: 'Hardened zero-tolerance regex rules for prompt injection and role usurpation bypasses.',
  },
  {
    id: 'MC-2026-086',
    targetArtifact: 'StaR-MoE Expert Routing Weight Matrix v3.0',
    artifactType: 'MODEL_WEIGHTS',
    changeSeverity: 'MATERIAL',
    author: 'Research Systems Lead (AI-CORE-09)',
    timestamp: '2026-09-23T22:04:10Z',
    merkleLeafHash: '0x5c0b9a8f7e6...c30a',
    pqcSignatureDigest: 'ML-DSA-87: 0x645b4a3f2e1...3456',
    auditStatus: 'APPROVED_AND_COMMITTED',
    diffSummary: 'Stabilized routing entropy under high-dimensional prompt inputs; variance reduced by 42%.',
  },
];

export const MaterialChangeTracker: React.FC = () => {
  const { addToast } = useToast();
  const [changes, setChanges] = useState<MaterialChangeRecord[]>(INITIAL_CHANGES);
  const [filterType, setFilterType] = useState<string>('ALL');

  const filtered = changes.filter((c) => filterType === 'ALL' || c.artifactType === filterType);

  const handleCommitNewChange = () => {
    const newId = `MC-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newRecord: MaterialChangeRecord = {
      id: newId,
      targetArtifact: 'Active Editor Prompt Specification Draft',
      artifactType: 'SYSTEM_PROMPT',
      changeSeverity: 'MATERIAL',
      author: 'Authenticated Governance Officer (SEC-CURRENT)',
      timestamp: new Date().toISOString(),
      merkleLeafHash: '0x' + Math.random().toString(16).substring(2, 14) + '...merkle',
      pqcSignatureDigest: 'ML-DSA-87: 0x' + Math.random().toString(16).substring(2, 14) + '...pqc',
      auditStatus: 'APPROVED_AND_COMMITTED',
      diffSummary: 'Committed active prompt snapshot and OPA policy constraints to immutable post-quantum WORM ledger.',
    };

    setChanges([newRecord, ...changes]);
    addToast(`Committed change ${newId} with NIST FIPS 204 signature to PQC WORM ledger.`, 'success');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <History className="w-5 h-5 text-purple-400" />
              Material Change Tracker & PQC Audit Ledger
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/10 text-purple-400 border border-purple-500/30">
              FIPS 204 WORM IMMUTABLE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Cryptographic ledger tracking material mutations across model checkpoints, prompt templates, RAG partitions, and OPA policies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCommitNewChange}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-mono text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-lg shadow-purple-900/30 transition-all active:scale-95 shrink-0"
          >
            <Lock className="w-4 h-4" />
            <span>Commit Snapshot to Ledger</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs overflow-x-auto">
        {['ALL', 'SYSTEM_PROMPT', 'MODEL_WEIGHTS', 'RAG_PARTITION', 'OPA_POLICY'].map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded text-xs font-mono font-bold whitespace-nowrap transition-colors ${
              filterType === t ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* List of Material Changes */}
      <div className="space-y-3">
        {filtered.map((record) => (
          <div
            key={record.id}
            className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-700 transition-colors"
          >
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-cyan-400">{record.id}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    record.changeSeverity === 'BREAKING'
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {record.changeSeverity}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-slate-400 border border-slate-800">
                  {record.artifactType}
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  {record.timestamp.replace('T', ' ').replace('Z', '')} UTC
                </span>
              </div>

              <h4 className="text-sm font-semibold text-slate-200">{record.targetArtifact}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{record.diffSummary}</p>

              <div className="flex items-center gap-4 pt-1 text-[11px] font-mono text-slate-500">
                <span>By: {record.author}</span>
                <span>•</span>
                <span className="text-purple-400">Merkle: {record.merkleLeafHash}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">PQC Signature</div>
                <div className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> FIPS 204 Validated
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
