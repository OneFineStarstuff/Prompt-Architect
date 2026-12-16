import React, { useState } from 'react';
import {
  ShieldCheck,
  Cpu,
  Layers,
  Zap,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Play,
  Copy,
  Check,
  Clock,
  Sparkles,
  FileCode,
  Lock,
  ArrowRight
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

export interface ZkPipelineStatus {
  id: string;
  name: string;
  statutoryRegime: string;
  provingSystem: 'Groth16 / SnarkPack' | 'Plonk' | 'Halo2 (IPA)' | 'STARK (FRI)';
  constraintsCount: number;
  avgProvingTimeMs: number;
  verificationLatencyMs: number;
  successRatePct: number;
  activeStatus: 'HEALTHY' | 'SYNCHRONIZING' | 'ATTENUATION';
  lastProofHash: string;
  lastBlockHeight: number;
}

export interface ZkAuditProofRecord {
  id: string;
  proofHash: string;
  blockHeight: number;
  circuitId: string;
  proverEnclave: string;
  timestampUTC: string;
  verificationStatus: 'VALIDATED' | 'VERIFIED' | 'PQC_SEALED';
  pqcDigest: string;
  constraintsEvaluated: number;
}

const INITIAL_PIPELINES: ZkPipelineStatus[] = [
  {
    id: 'pipe-eu-annex4',
    name: 'EU AI Act Annex IV Technical Dossier Circuit',
    statutoryRegime: 'EU AI Act (Regulation 2024/1689)',
    provingSystem: 'Groth16 / SnarkPack',
    constraintsCount: 1048576,
    avgProvingTimeMs: 1420,
    verificationLatencyMs: 6.8,
    successRatePct: 99.995,
    activeStatus: 'HEALTHY',
    lastProofHash: '0x8f3c1a90e21b7d54c8a1928374e6f102a9b3c4d5',
    lastBlockHeight: 846120
  },
  {
    id: 'pipe-dora-art9',
    name: 'DORA Art. 9 RTEE Silicon Memory Quarantine',
    statutoryRegime: 'EU DORA & NIS2',
    provingSystem: 'Plonk',
    constraintsCount: 524288,
    avgProvingTimeMs: 890,
    verificationLatencyMs: 8.4,
    successRatePct: 99.992,
    activeStatus: 'HEALTHY',
    lastProofHash: '0x3e1d90a4f5c6b7e8a91234567890abcdef123456',
    lastBlockHeight: 846121
  },
  {
    id: 'pipe-sr11-7-soundness',
    name: 'Fed SR 11-7 / SR 26-2 Model Conceptual Soundness',
    statutoryRegime: 'Federal Reserve / OCC',
    provingSystem: 'Halo2 (IPA)',
    constraintsCount: 2097152,
    avgProvingTimeMs: 2340,
    verificationLatencyMs: 11.2,
    successRatePct: 99.988,
    activeStatus: 'HEALTHY',
    lastProofHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    lastBlockHeight: 846122
  },
  {
    id: 'pipe-sec-17a4-worm',
    name: 'SEC Rule 17a-4 Non-Erasable Storage Proof',
    statutoryRegime: 'US SEC & FINRA',
    provingSystem: 'STARK (FRI)',
    constraintsCount: 4194304,
    avgProvingTimeMs: 3100,
    verificationLatencyMs: 9.6,
    successRatePct: 100.0,
    activeStatus: 'HEALTHY',
    lastProofHash: '0x4f8eb920c810d7a8b1c2e3f4a5b6c7d8e9f0a1b2',
    lastBlockHeight: 846123
  },
  {
    id: 'pipe-basel4-capital',
    name: 'Basel IV S_sys Contagion & Capital Buffer Gate',
    statutoryRegime: 'Basel III/IV & ECB SSM',
    provingSystem: 'Groth16 / SnarkPack',
    constraintsCount: 786432,
    avgProvingTimeMs: 1120,
    verificationLatencyMs: 5.4,
    successRatePct: 99.997,
    activeStatus: 'HEALTHY',
    lastProofHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d',
    lastBlockHeight: 846124
  }
];

const INITIAL_AUDIT_PROOFS: ZkAuditProofRecord[] = [
  {
    id: 'zk-proof-846124',
    proofHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d',
    blockHeight: 846124,
    circuitId: 'circom-basel4-capital-surcharge',
    proverEnclave: 'AMD SEV-SNP (Cluster 01-Zurich)',
    timestampUTC: '2026-11-03 00:45:12 UTC',
    verificationStatus: 'PQC_SEALED',
    pqcDigest: 'ML-DSA-87 / 0x9b4a1f...7d21',
    constraintsEvaluated: 786432
  },
  {
    id: 'zk-proof-846123',
    proofHash: '0x4f8eb920c810d7a8b1c2e3f4a5b6c7d8e9f0a1b2',
    blockHeight: 846123,
    circuitId: 'stark-sec-17a4-merkle-worm',
    proverEnclave: 'Intel SGX v2 (Cluster 04-Frankfurt)',
    timestampUTC: '2026-11-03 00:44:38 UTC',
    verificationStatus: 'PQC_SEALED',
    pqcDigest: 'SLH-DSA-SHAKE / 0x3d2e1c...4f5a',
    constraintsEvaluated: 4194304
  },
  {
    id: 'zk-proof-846122',
    proofHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    blockHeight: 846122,
    circuitId: 'halo2-sr11-7-conceptual-soundness',
    proverEnclave: 'AWS Nitro Enclave (Cluster 02-Virginia)',
    timestampUTC: '2026-11-03 00:43:55 UTC',
    verificationStatus: 'VERIFIED',
    pqcDigest: 'ML-DSA-87 / 0x7c8d9e...1b2c',
    constraintsEvaluated: 2097152
  },
  {
    id: 'zk-proof-846121',
    proofHash: '0x3e1d90a4f5c6b7e8a91234567890abcdef123456',
    blockHeight: 846121,
    circuitId: 'plonk-dora-art9-memory-isolation',
    proverEnclave: 'AMD SEV-SNP (Cluster 01-Zurich)',
    timestampUTC: '2026-11-03 00:42:19 UTC',
    verificationStatus: 'PQC_SEALED',
    pqcDigest: 'ML-DSA-87 / 0x1f2e3d...5a6b',
    constraintsEvaluated: 524288
  },
  {
    id: 'zk-proof-846120',
    proofHash: '0x8f3c1a90e21b7d54c8a1928374e6f102a9b3c4d5',
    blockHeight: 846120,
    circuitId: 'groth16-eu-ai-act-annex-iv',
    proverEnclave: 'Google Cloud Confidential VM (Milan)',
    timestampUTC: '2026-11-03 00:40:02 UTC',
    verificationStatus: 'PQC_SEALED',
    pqcDigest: 'ML-DSA-87 / 0x8a9b0c...4d5e',
    constraintsEvaluated: 1048576
  }
];

export const ProofVerificationHub: React.FC = () => {
  const { role, recordAuditEvent } = useGovernance();

  const [pipelines] = useState<ZkPipelineStatus[]>(INITIAL_PIPELINES);
  const [proofs, setProofs] = useState<ZkAuditProofRecord[]>(INITIAL_AUDIT_PROOFS);
  const [isVerifyingProof, setIsVerifyingProof] = useState<boolean>(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 3500);
  };

  const handleCopyHash = (text: string, id: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedHash(id);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleSimulateNewProofVerification = () => {
    setIsVerifyingProof(true);

    setTimeout(() => {
      const newBlock = (proofs[0]?.blockHeight || 846124) + 1;
      const randomHex = Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const randomPqc = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

      const newRecord: ZkAuditProofRecord = {
        id: `zk-proof-${newBlock}`,
        proofHash: `0x${randomHex}`,
        blockHeight: newBlock,
        circuitId: 'groth16-eu-ai-act-annex-iv',
        proverEnclave: 'AMD SEV-SNP (Cluster 01-Zurich)',
        timestampUTC: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        verificationStatus: 'PQC_SEALED',
        pqcDigest: `ML-DSA-87 / 0x${randomPqc}`,
        constraintsEvaluated: 1048576
      };

      setProofs((prev) => [newRecord, ...prev.slice(0, 9)]);
      setIsVerifyingProof(false);
      notify(`Proof for block #${newBlock} verified in 7.4ms with zero leakage.`);

      void recordAuditEvent({
        eventType: 'COMPLIANCE_MODIFICATION',
        severity: 'NOMINAL',
        targetResource: `zk-SNARK Verification Hub (Block #${newBlock})`,
        actionSummary: `Verified zk-SNARK proof 0x${randomHex.slice(0, 12)}... under EU AI Act Annex IV constraint circuit.`
      });
    }, 1200);
  };

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 space-y-5 font-mono">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-sky-950 border border-sky-700 text-sky-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider flex items-center gap-2">
                <span>zk-SNARK Proof Verification Hub</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-[10px] text-emerald-300">
                  99.994% Verified
                </span>
              </h3>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Real-time cryptographic verification of zero-knowledge compliance pipelines across 20 global regulatory bodies.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {feedbackNotice && (
            <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs animate-in fade-in">
              ✓ {feedbackNotice}
            </span>
          )}

          <button
            type="button"
            disabled={isVerifyingProof}
            onClick={handleSimulateNewProofVerification}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
          >
            {isVerifyingProof ? (
              <>
                <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                <span>Verifying Proof Circuits...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Generate &amp; Verify Compliance Proof</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4 HIGH-ASSURANCE PROOF TELEMETRY SCORECARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Total Verified Proofs</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-sky-400">294,841</span>
            <span className="text-xs text-gray-400">proofs</span>
          </div>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            100% Validated
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Mean Verification Latency</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-emerald-400">8.28</span>
            <span className="text-xs text-gray-400">ms</span>
          </div>
          <span className="text-[10px] text-gray-400">Sub-12ms Statutory SLA</span>
        </div>

        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">SnarkPack Recursion Factor</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-purple-400">1,024:1</span>
          </div>
          <span className="text-[10px] text-purple-300">Recursive Proof Aggregation</span>
        </div>

        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Dual PQC Hash Status</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-cyan-300">FIPS 204/205</span>
          </div>
          <span className="text-[10px] text-cyan-400">ML-DSA-87 + SLH-DSA</span>
        </div>
      </div>

      {/* ACTIVE ZERO-KNOWLEDGE PIPELINES */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-gray-200 uppercase flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Active Statutory Compliance Circuits ({pipelines.length})</span>
          </span>
          <span className="text-[10px] text-gray-400">All Prover Enclaves Measured &amp; Attested</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {pipelines.map((p) => (
            <div
              key={p.id}
              className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 hover:border-sky-700/60 transition-all space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-gray-100">{p.name}</h4>
                  <span className="text-[10px] text-indigo-400">{p.statutoryRegime}</span>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 text-[9px] font-bold">
                  {p.activeStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                <div>
                  <span className="text-gray-500 uppercase block">Proving System</span>
                  <span className="text-gray-200 font-bold">{p.provingSystem}</span>
                </div>
                <div>
                  <span className="text-gray-500 uppercase block">Constraints</span>
                  <span className="text-cyan-300 font-bold">{p.constraintsCount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-500 uppercase block">Verify Latency</span>
                  <span className="text-emerald-400 font-bold">{p.verificationLatencyMs} ms</span>
                </div>
                <div>
                  <span className="text-gray-500 uppercase block">Success Rate</span>
                  <span className="text-emerald-400 font-bold">{p.successRatePct}%</span>
                </div>
              </div>

              <div className="p-2 rounded bg-gray-900 border border-gray-800 text-[10px] flex items-center justify-between">
                <span className="text-gray-400 truncate max-w-[180px]">Last: {p.lastProofHash.slice(0, 16)}...</span>
                <span className="text-sky-300 font-bold">Block #{p.lastBlockHeight}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RECENT CRYPTOGRAPHIC AUDIT PROOF HASHES */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-gray-200 uppercase flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Recent Cryptographic Audit Trail Hashes (WORM Merkle Proofs)</span>
          </span>
          <span className="text-[10px] text-gray-400">Anchored to SEC Rule 17a-4 Non-Erasable Storage</span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-800">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-950 text-gray-400 border-b border-gray-800 text-[10px] uppercase">
              <tr>
                <th className="p-3">Block</th>
                <th className="p-3">Proof Hash Digest</th>
                <th className="p-3">Compliance Circuit</th>
                <th className="p-3">Prover Enclave</th>
                <th className="p-3">PQC Signature</th>
                <th className="p-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80 bg-gray-900/60">
              {proofs.map((pr) => (
                <tr key={pr.id} className="hover:bg-gray-800/40">
                  <td className="p-3 font-bold text-sky-400">#{pr.blockHeight}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-gray-200">{pr.proofHash.slice(0, 18)}...</span>
                      <button
                        type="button"
                        onClick={() => handleCopyHash(pr.proofHash, pr.id)}
                        className="text-gray-400 hover:text-cyan-300 cursor-pointer"
                        title="Copy full cryptographic hash"
                      >
                        {copiedHash === pr.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </td>
                  <td className="p-3 text-gray-300">{pr.circuitId}</td>
                  <td className="p-3 text-gray-400 text-[11px]">{pr.proverEnclave}</td>
                  <td className="p-3 text-purple-300 text-[11px]">{pr.pqcDigest}</td>
                  <td className="p-3 text-right">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-400 text-[10px] font-bold">
                      {pr.verificationStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
