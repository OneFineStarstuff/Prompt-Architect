import React, { useState } from 'react';
import {
  PQC_ALGORITHM_SUITE,
  LEDGER_AUDIT_TRAIL,
  ZKML_PIPELINE_STATS,
  RTEE_ATTESTATION_NODES
} from '../data/gienData';
import { StatusBadge } from '../components/common/StatusBadge';
import { ProgressBar } from '../components/common/ProgressBar';
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Cpu,
  Layers,
  Sparkles,
  GitBranch,
  ArrowRight,
  Fingerprint,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import { D3ZkSnarkProofHealthChart } from '../components/common/D3ZkSnarkProofHealthChart';
import { AuditChainOfCustodyVisualizer } from '../components/common/AuditChainOfCustodyVisualizer';
import { AuditLedgerGraph } from '../components/common/AuditLedgerGraph';
import { AuditLedgerViewer } from '../components/common/AuditLedgerViewer';
import { WormAuditLogInspector } from '../components/ui/WormAuditLogInspector';

export const CryptographicIntegrityPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pqc' | 'worm' | 'zkml' | 'tee'>('pqc');

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* HEADER & TABS */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-indigo-400" />
            <span>Cryptographic Integrity, PQC Ledger & zkML Proof Telemetry</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            NIST FIPS 203/204/205 post-quantum WORM audit trail, SnarkPack batch proof pipeline, and TEE silicon attestation.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-gray-900 rounded-lg border border-gray-800 text-xs font-mono">
          <button
            onClick={() => setActiveTab('pqc')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              activeTab === 'pqc' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            PQC WORM Ledger
          </button>
          <button
            onClick={() => setActiveTab('worm')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              activeTab === 'worm' ? 'bg-emerald-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            WORM Audit Log
          </button>
          <button
            onClick={() => setActiveTab('zkml')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTab === 'zkml' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            zkML Proof Pipelines
          </button>
          <button
            onClick={() => setActiveTab('tee')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTab === 'tee' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Hardware TEE / vTPM
          </button>
        </div>
      </div>

      {/* SECTION A: POST-QUANTUM WORM MERKLE-DAG AUDIT LEDGER */}
      {activeTab === 'pqc' && (
        <section className="space-y-6 animate-in fade-in">
          {/* Top Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Ledger Integrity Status</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status="VERIFIED" size="md" />
                <span className="text-sm font-bold font-mono text-emerald-400">100.0% INTACT</span>
              </div>
              <span className="text-[11px] text-gray-400 mt-1 block">Zero ledger splits across 846,000 blocks</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Current WORM Merkle Root</span>
              <span className="text-xs font-mono text-cyan-300 font-bold truncate block mt-1" title="0x4f8eb920c810d7a83c7b2e9871034baec981fca58912cde4b3211094ba879a10">
                0x4f8eb920c810d7a8...
              </span>
              <span className="text-[11px] text-gray-400 mt-1 block">Dual-signed: ML-DSA-87 & SLH-DSA</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Last Verified Block Commit</span>
              <span className="text-2xl font-bold font-mono text-gray-100 mt-0.5 block">#846,000</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">2026-10-01 09:00:00 UTC (14,200 TX)</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">WORM Legal Retention Status</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status="COMPLIANT" size="sm" />
                <span className="text-xs font-mono text-gray-200">SEC 17a-4 / FINRA 4511</span>
              </div>
              <span className="text-[11px] text-gray-400 mt-1 block">Write-Once-Read-Many non-erasable</span>
            </div>
          </div>

          {/* D3.JS MERKLE-DAG AUDIT LEDGER GRAPH */}
          <AuditLedgerGraph />

          {/* INTERACTIVE CHAIN-OF-CUSTODY VISUALIZER (DIRECTED GRAPH & SNAPSHOT TREE-MAP) */}
          <AuditChainOfCustodyVisualizer />

          {/* PQC Algorithm Suite Status Table */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-mono text-xs">
            <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
              NIST PQC Algorithm Suite Conformance Status
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                    <th className="py-2.5 px-3">Cryptographic Primitive</th>
                    <th className="py-2.5 px-3">NIST Standard</th>
                    <th className="py-2.5 px-3">Key & Signature Size</th>
                    <th className="py-2.5 px-3">Last Rotation</th>
                    <th className="py-2.5 px-3">Operational Role</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60 text-gray-300">
                  {PQC_ALGORITHM_SUITE.map((algo, i) => (
                    <tr key={i} className="hover:bg-gray-850">
                      <td className="py-2.5 px-3 font-bold text-gray-100">{algo.algorithm}</td>
                      <td className="py-2.5 px-3 text-indigo-300">{algo.standard}</td>
                      <td className="py-2.5 px-3 text-gray-400">{algo.keySize}</td>
                      <td className="py-2.5 px-3 text-gray-400">{algo.lastRotation}</td>
                      <td className="py-2.5 px-3 text-gray-300">{algo.purpose}</td>
                      <td className="py-2.5 px-3 text-right">
                        <StatusBadge status={algo.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SEARCHABLE PQC WORM & MERKLE-DAG AUDIT LEDGER VIEWER */}
          <AuditLedgerViewer />
        </section>
      )}

      {/* SECTION A2: DEDICATED WORM AUDIT LOG HASH-CHAIN INSPECTOR */}
      {activeTab === 'worm' && (
        <section className="space-y-6 animate-in fade-in">
          <WormAuditLogInspector />
        </section>
      )}

      {/* SECTION B: zkML PROOF PIPELINES */}
      {activeTab === 'zkml' && (
        <section className="space-y-6 animate-in fade-in">
          {/* Top Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">zkML Pipeline Health</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status="ACTIVE" size="md" />
                <span className="text-sm font-bold font-mono text-emerald-400">99.998% SUCCESS</span>
              </div>
              <span className="text-[11px] text-gray-400 mt-1 block">Failure rate: {ZKML_PIPELINE_STATS.failureRatePercent}%</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">24h Inferences Verified</span>
              <span className="text-2xl font-bold font-mono text-gray-100 mt-0.5 block">
                {ZKML_PIPELINE_STATS.zkMLInferenceCount.toLocaleString()}
              </span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">Zero parameter leakage to verifiers</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">SnarkPack Batch Ratio</span>
              <span className="text-2xl font-bold font-mono text-indigo-300 mt-0.5 block">1,024 : 1</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">12,200 recursive aggregated batches</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Mean Batch Latency</span>
              <span className="text-2xl font-bold font-mono text-cyan-300 mt-0.5 block">
                {ZKML_PIPELINE_STATS.avgGenerationTimeMs} ms
              </span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">Batch verification time: 14.2 ms</span>
            </div>
          </div>

          {/* D3.JS 30-DAY LONGITUDINAL PIPELINE HEALTH & LIVENESS CHART */}
          <D3ZkSnarkProofHealthChart />

          {/* Proof Type Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">zk-SNARK Inferences</span>
              <span className="text-xl font-bold font-mono text-gray-100 mt-1 block">
                {ZKML_PIPELINE_STATS.snarkCount.toLocaleString()}
              </span>
              <span className="text-[10px] font-mono text-emerald-400 block mt-1">Groth16 over BN254</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">zk-STARK Proofs</span>
              <span className="text-xl font-bold font-mono text-gray-100 mt-1 block">
                {ZKML_PIPELINE_STATS.starkCount.toLocaleString()}
              </span>
              <span className="text-[10px] font-mono text-cyan-300 block mt-1">Transparent Setup (No toxic waste)</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Fairness Proofs (Demographic)</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status="VERIFIED" size="sm" />
                <span className="text-xs font-mono text-gray-200">Parity within ±2%</span>
              </div>
              <span className="text-[10px] font-mono text-gray-400 block mt-1">Zero protected attribute bias</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">ZK Voting Protocol</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status="ACTIVE" size="sm" />
                <span className="text-xs font-mono text-gray-200">Operational</span>
              </div>
              <span className="text-[10px] font-mono text-gray-400 block mt-1">Treaty amendment voting enclaves</span>
            </div>
          </div>

          {/* SVG Pipeline Flowchart */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-mono text-xs">
            <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
              End-to-End Zero-Knowledge Proof Pipeline Architecture
            </h3>
            <svg viewBox="0 0 800 120" className="w-full h-28 select-none" preserveAspectRatio="xMidYMid meet">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#4F46E5" />
                </marker>
              </defs>

              <line x1="160" y1="60" x2="230" y2="60" stroke="#4F46E5" strokeWidth="2" markerEnd="url(#arrow)" />
              <line x1="370" y1="60" x2="440" y2="60" stroke="#4F46E5" strokeWidth="2" markerEnd="url(#arrow)" />
              <line x1="580" y1="60" x2="650" y2="60" stroke="#4F46E5" strokeWidth="2" markerEnd="url(#arrow)" />

              {/* Stage 1 */}
              <g transform="translate(90, 60)">
                <rect x="-70" y="-30" width="140" height="60" rx="8" fill="#0B0F19" stroke="#374151" />
                <text textAnchor="middle" y="-8" className="text-[10px] font-bold fill-gray-200">1. INFERENCE WITNESS</text>
                <text textAnchor="middle" y="8" className="text-[9px] fill-gray-400">Groth16 / Halo2 Prover</text>
              </g>

              {/* Stage 2 */}
              <g transform="translate(300, 60)">
                <rect x="-70" y="-30" width="140" height="60" rx="8" fill="#0B0F19" stroke="#374151" />
                <text textAnchor="middle" y="-8" className="text-[10px] font-bold fill-indigo-300">2. SNARKPACK BATCH</text>
                <text textAnchor="middle" y="8" className="text-[9px] fill-gray-400">1,024 Proof Aggregation</text>
              </g>

              {/* Stage 3 */}
              <g transform="translate(510, 60)">
                <rect x="-70" y="-30" width="140" height="60" rx="8" fill="#0B0F19" stroke="#374151" />
                <text textAnchor="middle" y="-8" className="text-[10px] font-bold fill-cyan-300">3. ON-CHAIN VERIFIER</text>
                <text textAnchor="middle" y="8" className="text-[9px] fill-gray-400">14.2 ms Verification</text>
              </g>

              {/* Stage 4 */}
              <g transform="translate(720, 60)">
                <rect x="-65" y="-30" width="130" height="60" rx="8" fill="#0B0F19" stroke="#10B981" strokeWidth="2" />
                <text textAnchor="middle" y="-8" className="text-[10px] font-bold fill-emerald-400">4. WORM ANCHOR</text>
                <text textAnchor="middle" y="8" className="text-[9px] fill-gray-400">Merkle Commit Hash</text>
              </g>
            </svg>
          </div>
        </section>
      )}

      {/* SECTION C: HARDWARE TEE / TPM ATTESTATION */}
      {activeTab === 'tee' && (
        <section className="space-y-6 animate-in fade-in">
          {/* Top TEE Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Attestation Density</span>
              <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">99.989%</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">18,940 of 18,942 nodes valid quote</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Attestation Coherence</span>
              <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">100.0%</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">Consistent PCR values cross-region</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Hardware Partition Isolation</span>
              <span className="text-2xl font-bold font-mono text-indigo-300 mt-1 block">AMD + Intel + NV</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">SEV-SNP, TDX, H100 CC active</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Quarantine Automations (24h)</span>
              <span className="text-2xl font-bold font-mono text-amber-400 mt-1 block">2 Nodes</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">Auto-isolated in 240 ms (microcode jitter)</span>
            </div>
          </div>

          {/* RTEE Node Attestation Table */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-mono text-xs">
            <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
              Hardware RTEE Confidential Compute Quotations
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                    <th className="py-2.5 px-3">Node Identifier</th>
                    <th className="py-2.5 px-3">Enclave Type</th>
                    <th className="py-2.5 px-3">Silicon Platform</th>
                    <th className="py-2.5 px-3">PCR Measurements</th>
                    <th className="py-2.5 px-3">Firmware</th>
                    <th className="py-2.5 px-3">Last Quote</th>
                    <th className="py-2.5 px-3 text-right">Attestation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60 text-gray-300">
                  {RTEE_ATTESTATION_NODES.map((node) => (
                    <tr key={node.nodeId} className="hover:bg-gray-850">
                      <td className="py-2.5 px-3 font-bold text-gray-100">{node.nodeId}</td>
                      <td className="py-2.5 px-3 text-indigo-300">{node.type}</td>
                      <td className="py-2.5 px-3 text-gray-300">{node.platform}</td>
                      <td className="py-2.5 px-3 font-mono text-[10px] text-gray-400">{node.pcrValuesSummary}</td>
                      <td className="py-2.5 px-3 text-gray-400">{node.firmwareVersion}</td>
                      <td className="py-2.5 px-3 text-gray-400">{node.lastQuoteUTC.split(' ')[1]} UTC</td>
                      <td className="py-2.5 px-3 text-right">
                        <StatusBadge status={node.attestationStatus} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Zero-Trust GitOps Posture */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-mono text-xs">
            <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
              Kubernetes / GitOps Zero-Trust Policy Posture
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-gray-300">
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[10px]">Zero-Trust Policy Enforcement:</span>
                <span className="text-emerald-400 font-bold block mt-1">100% ENFORCED</span>
                <span className="text-[10px] text-gray-400">mTLS + SPIFFE/SPIRE identity</span>
              </div>
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[10px]">GitOps Pipeline Gate:</span>
                <span className="text-cyan-300 font-bold block mt-1">SIGNED COMMIT MANDATE</span>
                <span className="text-[10px] text-gray-400">Sigstore Cosign PQC verified</span>
              </div>
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[10px]">Network Policy Compliance:</span>
                <span className="text-emerald-400 font-bold block mt-1">100% Pod Isolation</span>
                <span className="text-[10px] text-gray-400">Zero default-allow ingress rules</span>
              </div>
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[10px]">Vault HSM Key Seal:</span>
                <span className="text-indigo-300 font-bold block mt-1">SHAMIR 3-OF-5 SEALED</span>
                <span className="text-[10px] text-gray-400">FIPS 140-3 Level 4 hardware</span>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
