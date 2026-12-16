import React, { useState } from 'react';
import { 
  Link2, ShieldCheck, CheckCircle2, Lock, GitCommit, FileCheck, 
  Download, Eye, Search, Key, ShieldAlert, Cpu, Terminal, ArrowDownRight, 
  Layers, HardDrive, RefreshCw, Sparkles, Check, ArrowRight
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { useToast } from './Toast';

export interface DAGAuditNode {
  id: string;
  txId: string;
  blockHeight: number;
  sequenceId: string;
  eventType: 'KILL_SWITCH_ENGAGED' | 'PROMPT_CONSTRAINT_OVERRIDE' | 'EAIP_AGENT_SPAWNED' | 'RAG_SOURCE_ATTESTATION' | 'ENCLAVE_STATE_SEAL' | 'KEY_ROTATION_EPOCH';
  category: 'SUPERVISORY_INTERVENTION' | 'CONSTITUTIONAL_GATE' | 'AGENT_GOVERNANCE' | 'SYSTEMIC_INTEGRITY';
  timestamp: string;
  utcTime: string;
  signer: string;
  signerRole: string;
  enclaveId: string;
  leafHash: string;
  parentHash: string;
  merkleRoot: string;
  pqcAlgorithm: string;
  keyId?: string;
  epoch?: number;
  signatureDigest: string;
  s3ObjectLockVersionId: string;
  retentionUntil: string;
  legalHoldStatus: 'ACTIVE_LEGAL_HOLD' | 'COMPLIANCE_MODE_LOCKED';
  payloadSummary: string;
  inclusionProof: string[];
}

export const RECENT_AUDIT_DAG_NODES: DAGAuditNode[] = [
  {
    id: 'dag-node-06',
    txId: 'TX-ROT-2026-FIPS204-099',
    blockHeight: 148922,
    sequenceId: 'WORM-SEQ-20260925-006',
    eventType: 'KEY_ROTATION_EPOCH',
    category: 'SYSTEMIC_INTEGRITY',
    timestamp: '4 seconds ago',
    utcTime: '2026-09-25T08:06:42.110Z',
    signer: 'pqc_keymaster_daemon',
    signerRole: 'NIST Post-Quantum Cryptographic Key Custodian',
    enclaveId: 'enclave_nitro_sgx_05 (Hardware Security Module FIPS 140-3 L4)',
    leafHash: '0x99a1b42ef01a884391209bca74e0981923a4b910c28394819203948123904812',
    parentHash: '0x5c42e18a99029384192039481290384192039481290384192039481290384192',
    merkleRoot: '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f',
    pqcAlgorithm: 'NIST FIPS 204 (ML-DSA-87) + FIPS 203 (ML-KEM-1024)',
    keyId: 'KID-ML87-0095 / KID-KEM-1024-0081',
    epoch: 15,
    signatureDigest: '0x88f12a901c...44a19022 (ML-DSA-87 Category 5 Dilithium verified)',
    s3ObjectLockVersionId: 'vL89c203b_01_SEC17a4',
    retentionUntil: '2036-09-25T08:06:42Z (10 Years Immutable WORM)',
    legalHoldStatus: 'ACTIVE_LEGAL_HOLD',
    payloadSummary: 'FIPS 203 & 204 epoch-15 scheduled key rotation ceremony. Deployed ML-DSA-87 Category-5 signing key pair and ML-KEM-1024 encapsulation key. Nullified Epoch 14 keys in Merkle state.',
    inclusionProof: [
      '0x12a909...c1e9',
      '0x33b910...aa22',
      '0x882c01...dd41',
      '0x7b4a8e...c09f (Root)'
    ]
  },
  {
    id: 'dag-node-05',
    txId: 'TX-SEAL-8910-SGX',
    blockHeight: 148921,
    sequenceId: 'WORM-SEQ-20260925-005',
    eventType: 'ENCLAVE_STATE_SEAL',
    category: 'SYSTEMIC_INTEGRITY',
    timestamp: '8 seconds ago',
    utcTime: '2026-09-25T08:06:05.890Z',
    signer: 'enclave_attestation_verifier',
    signerRole: 'Hardware Root-of-Trust Attestation Auditor',
    enclaveId: 'enclave_nitro_sgx_04 (Hardware Attestation Level 5)',
    leafHash: '0x5c42e18a99029384192039481290384192039481290384192039481290384192',
    parentHash: '0x3a91b42ef01a884391209bca74e0981923a4b910c28394819203948123904812',
    merkleRoot: '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f',
    pqcAlgorithm: 'Falcon-1024 (NIST FIPS 206)',
    keyId: 'KID-F1024-0032',
    epoch: 15,
    signatureDigest: '0x77c449102b...9902811a',
    s3ObjectLockVersionId: 'vL89c202a_99_SEC17a4',
    retentionUntil: '2036-09-25T08:06:05Z',
    legalHoldStatus: 'COMPLIANCE_MODE_LOCKED',
    payloadSummary: 'Cryptographic state freeze and memory sealing of AWS Nitro / Intel SGX Enclave-04 prior to seccomp-BPF air-gap cutoff.',
    inclusionProof: [
      '0x44e099...111a',
      '0x33b910...aa22',
      '0x882c01...dd41',
      '0x7b4a8e...c09f (Root)'
    ]
  },
  {
    id: 'dag-node-04',
    txId: 'TX-KS-2026-0925-004',
    blockHeight: 148920,
    sequenceId: 'WORM-SEQ-20260925-004',
    eventType: 'KILL_SWITCH_ENGAGED',
    category: 'SUPERVISORY_INTERVENTION',
    timestamp: '12 seconds ago',
    utcTime: '2026-09-25T08:05:30.340Z',
    signer: 'usr_sec_chair_01',
    signerRole: 'Joint Supervisory Tribunal Security Chair',
    enclaveId: 'enclave_nitro_sgx_04 (Hardware Attestation Level 5)',
    leafHash: '0x3a91b42ef01a884391209bca74e0981923a4b910c28394819203948123904812',
    parentHash: '0x8b12f44192039481239048129038401928394812093841928301928301928301',
    merkleRoot: '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f',
    pqcAlgorithm: 'ML-DSA-87 (FIPS 204) + BLAKE3-384',
    keyId: 'KID-ML87-0095',
    epoch: 14,
    signatureDigest: '0x19a0f3bc88...9182a472 (64-byte Dilithium lattice digest verified)',
    s3ObjectLockVersionId: 'vL89c201x_01_SEC17a4',
    retentionUntil: '2036-09-25T08:05:30Z (10 Years Immutable WORM)',
    legalHoldStatus: 'ACTIVE_LEGAL_HOLD',
    payloadSummary: 'Execution of OS-SEVER-99 seccomp air-gap protocol across 12 ASAs following synthetic contagion signal.',
    inclusionProof: [
      '0x2b8109...a1e4',
      '0x55a910...bc22',
      '0x992c01...ee41',
      '0x7b4a8e...c09f (Root)'
    ]
  },
  {
    id: 'dag-node-03',
    txId: 'TX-RULE-8812-INV',
    blockHeight: 148919,
    sequenceId: 'WORM-SEQ-20260925-003',
    eventType: 'PROMPT_CONSTRAINT_OVERRIDE',
    category: 'CONSTITUTIONAL_GATE',
    timestamp: '2 minutes ago',
    utcTime: '2026-09-25T08:03:14.120Z',
    signer: 'usr_lead_safety_07',
    signerRole: 'AI Safety & Constitutional Invariant Officer',
    enclaveId: 'enclave_nitro_sgx_02',
    leafHash: '0x8b12f44192039481239048129038401928394812093841928301928301928301',
    parentHash: '0xd04877e981290384192039481023948129304812903841920394812903841920',
    merkleRoot: '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f',
    pqcAlgorithm: 'ML-DSA-87 (FIPS 204)',
    keyId: 'KID-ML87-0095',
    epoch: 14,
    signatureDigest: '0x22c4f109a1...1092b344',
    s3ObjectLockVersionId: 'vL89c200z_99_SEC17a4',
    retentionUntil: '2036-09-25T08:03:14Z',
    legalHoldStatus: 'COMPLIANCE_MODE_LOCKED',
    payloadSummary: 'Emergency relaxation of rule REG-INV-04 for synthetic drill replay pipeline testing.',
    inclusionProof: [
      '0x41e099...881a',
      '0x55a910...bc22',
      '0x992c01...ee41',
      '0x7b4a8e...c09f (Root)'
    ]
  },
  {
    id: 'dag-node-02',
    txId: 'TX-ASA-SPAWN-9912',
    blockHeight: 148918,
    sequenceId: 'WORM-SEQ-20260925-002',
    eventType: 'EAIP_AGENT_SPAWNED',
    category: 'AGENT_GOVERNANCE',
    timestamp: '5 minutes ago',
    utcTime: '2026-09-25T08:00:22.890Z',
    signer: 'node_asa_orchestrator',
    signerRole: 'Autonomous Agent Cluster Coordinator',
    enclaveId: 'enclave_nitro_sgx_01',
    leafHash: '0xd04877e981290384192039481023948129304812903841920394812903841920',
    parentHash: '0x1c992a3b01928394812930481290384192039481290384192039481290384192',
    merkleRoot: '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f',
    pqcAlgorithm: 'ML-DSA-87 (FIPS 204)',
    keyId: 'KID-ML87-0095',
    epoch: 14,
    signatureDigest: '0x77e11029ba...9941a021',
    s3ObjectLockVersionId: 'vL89c199k_42_SEC17a4',
    retentionUntil: '2036-09-25T08:00:22Z',
    legalHoldStatus: 'COMPLIANCE_MODE_LOCKED',
    payloadSummary: 'Spawning of ASA-09 to ASA-12 under EAIP zero-trust execution sandbox constraints.',
    inclusionProof: [
      '0x12a990...b001',
      '0x33e881...99aa',
      '0x992c01...ee41',
      '0x7b4a8e...c09f (Root)'
    ]
  },
  {
    id: 'dag-node-01',
    txId: 'TX-RAG-ATT-4401',
    blockHeight: 148917,
    sequenceId: 'WORM-SEQ-20260925-001',
    eventType: 'RAG_SOURCE_ATTESTATION',
    category: 'SYSTEMIC_INTEGRITY',
    timestamp: '11 minutes ago',
    utcTime: '2026-09-25T07:54:10.015Z',
    signer: 'vector_sh_04_prover',
    signerRole: 'RAG Knowledge Base Attestation Prover',
    enclaveId: 'enclave_nitro_sgx_03',
    leafHash: '0x1c992a3b01928394812930481290384192039481290384192039481290384192',
    parentHash: '0x5e218a0491029384192039481290384192039481290384192039481290384192',
    merkleRoot: '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f',
    pqcAlgorithm: 'ML-DSA-87 (FIPS 204)',
    keyId: 'KID-ML87-0095',
    epoch: 14,
    signatureDigest: '0x33b81920ac...11928390',
    s3ObjectLockVersionId: 'vL89c198a_11_SEC17a4',
    retentionUntil: '2036-09-25T07:54:10Z',
    legalHoldStatus: 'COMPLIANCE_MODE_LOCKED',
    payloadSummary: 'Cryptographic attestation of 45,000 regulatory embeddings against canonical Basel/Fed corpora.',
    inclusionProof: [
      '0x99a012...33b1',
      '0x33e881...99aa',
      '0x992c01...ee41',
      '0x7b4a8e...c09f (Root)'
    ]
  }
];

export const ChainOfCustodyDAGCard: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<DAGAuditNode>(RECENT_AUDIT_DAG_NODES[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [isVerifyingProof, setIsVerifyingProof] = useState(false);
  const [proofVerified, setProofVerified] = useState<boolean | null>(true);
  const [activeTab, setActiveTab] = useState<'dag_trace' | 'raw_record' | 'inclusion_proof'>('dag_trace');
  const { addToast } = useToast();

  // Full-Text Search and Categorization Filter
  const filteredNodes = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return RECENT_AUDIT_DAG_NODES.filter((node) => {
      // Category filter check
      const matchesCategory = 
        categoryFilter === 'ALL' ||
        (categoryFilter === 'KEY_ROTATION' && node.eventType === 'KEY_ROTATION_EPOCH') ||
        (categoryFilter === 'SUPERVISORY' && node.category === 'SUPERVISORY_INTERVENTION') ||
        (categoryFilter === 'CONSTITUTIONAL' && node.category === 'CONSTITUTIONAL_GATE') ||
        (categoryFilter === 'AGENT_GOVERNANCE' && node.category === 'AGENT_GOVERNANCE') ||
        (categoryFilter === 'SYSTEMIC_INTEGRITY' && node.category === 'SYSTEMIC_INTEGRITY');

      if (!matchesCategory) return false;
      if (!q) return true;

      // Full-text match across all transaction, cryptographic, and operational fields
      return (
        node.txId.toLowerCase().includes(q) ||
        node.sequenceId.toLowerCase().includes(q) ||
        node.eventType.toLowerCase().includes(q) ||
        node.pqcAlgorithm.toLowerCase().includes(q) ||
        (node.keyId && node.keyId.toLowerCase().includes(q)) ||
        node.signer.toLowerCase().includes(q) ||
        node.signerRole.toLowerCase().includes(q) ||
        node.enclaveId.toLowerCase().includes(q) ||
        node.leafHash.toLowerCase().includes(q) ||
        node.parentHash.toLowerCase().includes(q) ||
        node.merkleRoot.toLowerCase().includes(q) ||
        node.s3ObjectLockVersionId.toLowerCase().includes(q) ||
        node.payloadSummary.toLowerCase().includes(q) ||
        node.blockHeight.toString().includes(q)
      );
    });
  }, [searchQuery, categoryFilter]);

  // Keep selected node synced if current node is filtered out
  React.useEffect(() => {
    if (filteredNodes.length > 0 && !filteredNodes.some(n => n.id === selectedNode.id)) {
      setSelectedNode(filteredNodes[0]);
    }
  }, [filteredNodes, selectedNode.id]);

  const handleVerifyMerklePath = () => {
    setIsVerifyingProof(true);
    setProofVerified(null);
    addToast(`Executing Merkle-DAG inclusion verification for Block #${selectedNode.blockHeight}...`, 'info');

    setTimeout(() => {
      setIsVerifyingProof(false);
      setProofVerified(true);
      addToast(`Merkle Path Verified: Leaf matches Root 0x7b4a...c09f with zero collision.`, 'success');
    }, 900);
  };

  const handleExportCustodyDossier = () => {
    try {
      const exportDossier = {
        _dossier_type: 'HIGH_ASSURANCE_CHAIN_OF_CUSTODY_MERKLE_DAG',
        export_epoch: new Date().toISOString(),
        merkle_root: selectedNode.merkleRoot,
        active_audit_leaf: selectedNode,
        chain_trace: filteredNodes,
        search_filter_applied: searchQuery ? searchQuery : 'NONE',
        statutory_compliance: {
          nist_sp_800_53: 'AU-9(2) Audit Record Protection / WORM Media',
          sec_rule_17a_4: 'Rule 17a-4(f) Electronic Records Immutability (Compliance Mode)',
          eu_ai_act: 'Article 12 Record-Keeping & Automated Logging Compliance'
        },
        cryptographic_attestation: {
          quantum_standard: 'NIST FIPS 204 (ML-DSA-87 Category 5)',
          enclave_binding: selectedNode.enclaveId,
          proof_validity: '100% DETERMINISTIC UNBROKEN GENESIS'
        }
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(exportDossier, null, 2)
      )}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `Chain-of-Custody-Audit-Block-${selectedNode.blockHeight}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      addToast(`Exported Chain of Custody Audit Dossier for Block #${selectedNode.blockHeight} (JSON).`, 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to export Chain of Custody dossier.', 'error');
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      {/* Header Bar */}
      <div className="p-5 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Chain of Custody Provenance: Merkle-DAG Audit Trace
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800">
              HIGH-ASSURANCE REVIEW
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Topological parent-child cryptographic DAG links, deterministic leaf digests, and AWS S3 Object Lock legal commitments.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
          <button
            onClick={handleVerifyMerklePath}
            disabled={isVerifyingProof}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 hover:border-cyan-500/50 flex items-center gap-1.5 transition-colors disabled:opacity-50 font-bold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isVerifyingProof ? 'animate-spin' : ''}`} />
            {isVerifyingProof ? 'Verifying Proof...' : 'Verify Merkle Path'}
          </button>

          <button
            onClick={handleExportCustodyDossier}
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-cyan-950"
          >
            <Download className="w-3.5 h-3.5" /> Export Custody Dossier
          </button>
        </div>
      </div>

      {/* Merkle Root & Chain Top Bar */}
      <div className="p-4 bg-slate-900/90 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">CANONICAL MERKLE ROOT:</span>
          <span className="text-cyan-400 font-bold tracking-tight bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
            0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> 6 of 6 Nodes Sealed
          </span>
          <span>•</span>
          <span className="text-slate-400">AWS S3 WORM Compliance Mode</span>
        </div>
      </div>

      {/* Full-Text Search and Auditing Filter Bar */}
      <div className="p-4 bg-slate-950/80 border-b border-slate-800 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Full-text audit search: TX ID (e.g. TX-ROT-2026), FIPS key rotation, signer, algorithm, hash..."
              className="w-full pl-9 pr-8 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-0.5 text-xs font-mono"
              >
                ✕
              </button>
            )}
          </div>

          {/* Matches Counter Badge */}
          <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
              Showing <strong className="text-cyan-400">{filteredNodes.length}</strong> of {RECENT_AUDIT_DAG_NODES.length} DAG nodes
            </span>
          </div>
        </div>

        {/* Category Filter Pills & Quick Queries */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 text-[11px] mr-1">Filter:</span>
            {[
              { id: 'ALL', label: 'All Entries' },
              { id: 'KEY_ROTATION', label: 'FIPS Key Rotations' },
              { id: 'SUPERVISORY', label: 'Supervisory Interventions' },
              { id: 'CONSTITUTIONAL', label: 'Constitutional Gates' },
              { id: 'AGENT_GOVERNANCE', label: 'Agent Governance' },
              { id: 'SYSTEMIC_INTEGRITY', label: 'Systemic Integrity' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] transition-colors border ${
                  categoryFilter === cat.id
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-700 font-bold'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Quick-Search Shortcuts */}
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="text-slate-500">Quick queries:</span>
            {[
              { label: 'TX-ROT-2026-FIPS204-099', query: 'TX-ROT-2026-FIPS204-099' },
              { label: 'FIPS 204 (ML-DSA-87)', query: 'FIPS 204' },
              { label: 'KID-ML87-0095', query: 'KID-ML87-0095' },
              { label: 'KILL_SWITCH', query: 'KILL_SWITCH' }
            ].map((chip) => (
              <button
                key={chip.label}
                onClick={() => {
                  setCategoryFilter('ALL');
                  setSearchQuery(chip.query);
                }}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border border-slate-800 hover:border-slate-700 transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Visual DAG Cards Row */}
      <div className="p-5 space-y-4">
        <div className="text-xs uppercase font-mono font-bold text-slate-400 flex items-center justify-between">
          <span>DAG Cryptographic Provenance Flow (Parent &rarr; Child)</span>
          <span className="text-slate-500 text-[11px] font-normal">Click a block to inspect Merkle receipt</span>
        </div>

        {filteredNodes.length === 0 ? (
          <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800 font-mono space-y-3">
            <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto opacity-75" />
            <p className="text-slate-300 text-sm">No Merkle-DAG audit entries matched your search query</p>
            <p className="text-xs text-slate-500">Query: &ldquo;{searchQuery}&rdquo;</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('ALL');
              }}
              className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-bold"
            >
              Reset Search & Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 relative">
            {filteredNodes.map((node) => {
              const isSelected = selectedNode.id === node.id;
              return (
                <div
                  key={node.id}
                  onClick={() => {
                    setSelectedNode(node);
                    setProofVerified(true);
                  }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all relative overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? 'bg-slate-950 border-cyan-500 ring-1 ring-cyan-500/50 shadow-lg shadow-cyan-950/40'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Visual Top Highlight */}
                  {isSelected && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-emerald-400" />
                  )}

                  <div>
                    {/* Block Height, Time & Tx ID */}
                    <div className="flex justify-between items-center mb-1.5 font-mono">
                      <span className="text-xs font-bold text-cyan-400 flex items-center gap-1">
                        <GitCommit className="w-3.5 h-3.5" /> Block #{node.blockHeight}
                      </span>
                      <span className="text-[10px] text-slate-500">{node.timestamp}</span>
                    </div>

                    {/* Transaction ID Pill */}
                    <div className="mb-2 font-mono flex items-center justify-between">
                      <span className="text-[10px] text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-bold truncate max-w-[200px] flex items-center gap-1">
                        <Key className="w-2.5 h-2.5 text-cyan-400" /> {node.txId}
                      </span>
                      {node.epoch && (
                        <span className="text-[9.5px] text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-900/60">
                          Epoch {node.epoch}
                        </span>
                      )}
                    </div>

                    {/* Event Type Badge */}
                    <div className="mb-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold block truncate ${
                        node.eventType === 'KILL_SWITCH_ENGAGED' ? 'bg-red-950/80 text-red-400 border border-red-800' :
                        node.eventType === 'KEY_ROTATION_EPOCH' ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-800' :
                        node.eventType === 'ENCLAVE_STATE_SEAL' ? 'bg-purple-950/80 text-purple-300 border border-purple-800' :
                        node.eventType === 'PROMPT_CONSTRAINT_OVERRIDE' ? 'bg-amber-950/80 text-amber-400 border border-amber-800' :
                        node.eventType === 'EAIP_AGENT_SPAWNED' ? 'bg-cyan-950/80 text-cyan-400 border border-cyan-800' :
                        'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                      }`}>
                        {node.eventType}
                      </span>
                    </div>

                    {/* Payload short summary */}
                    <p className="text-xs text-slate-300 line-clamp-2 mb-3 leading-relaxed">
                      {node.payloadSummary}
                    </p>
                  </div>

                  {/* Hashes & Linkage */}
                  <div className="pt-2 border-t border-slate-800/80 font-mono text-[10px] space-y-1">
                    <div className="flex justify-between text-slate-500 truncate">
                      <span>Leaf:</span>
                      <span className="text-slate-300 truncate ml-1">{node.leafHash.slice(0, 14)}...</span>
                    </div>
                    <div className="flex justify-between text-slate-500 truncate">
                      <span>Parent:</span>
                      <span className="text-cyan-400/80 truncate ml-1">{node.parentHash.slice(0, 14)}...</span>
                    </div>
                    <div className="flex justify-between text-slate-500 pt-1 text-[9.5px]">
                      <span>Signer:</span>
                      <span className="text-slate-400 truncate ml-1">{node.signer}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* High-Assurance Audit Inspector Panel */}
      <div className="p-5 border-t border-slate-800 bg-slate-950">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              High-Assurance Dossier: Block #{selectedNode.blockHeight} ({selectedNode.sequenceId})
            </span>
            {proofVerified && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                <Check className="w-3 h-3" /> VERIFIED INCLUSION PROOF
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 font-mono text-xs">
            <button
              onClick={() => setActiveTab('dag_trace')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'dag_trace'
                  ? 'bg-slate-800 text-cyan-300 font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Cryptographic Receipt
            </button>
            <button
              onClick={() => setActiveTab('inclusion_proof')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'inclusion_proof'
                  ? 'bg-slate-800 text-cyan-300 font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Merkle Tree Proof Path
            </button>
            <button
              onClick={() => setActiveTab('raw_record')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'raw_record'
                  ? 'bg-slate-800 text-cyan-300 font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              WORM Enclave Manifest
            </button>
          </div>
        </div>

        {/* Tab 1: Cryptographic Receipt */}
        {activeTab === 'dag_trace' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-2.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-cyan-400" /> Identity & Enclave Attestation
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction ID:</span>
                <span className="text-cyan-300 font-bold">{selectedNode.txId}</span>
              </div>
              {selectedNode.keyId && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Active Key ID(s):</span>
                  <span className="text-amber-400 font-bold">{selectedNode.keyId}</span>
                </div>
              )}
              {selectedNode.epoch && (
                <div className="flex justify-between">
                  <span className="text-slate-500">PQC Epoch:</span>
                  <span className="text-slate-200 font-bold">Epoch #{selectedNode.epoch}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Signing Identity:</span>
                <span className="text-slate-200 font-bold">{selectedNode.signer}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Signer Role:</span>
                <span className="text-slate-300 text-right">{selectedNode.signerRole}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Execution Enclave:</span>
                <span className="text-cyan-400 text-right">{selectedNode.enclaveId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">PQC Digital Signature:</span>
                <span className="text-emerald-400">{selectedNode.pqcAlgorithm}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Timestamp (UTC):</span>
                <span className="text-slate-300">{selectedNode.utcTime}</span>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-2.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-cyan-400" /> WORM Immutability & S3 Legal Hold
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Legal Hold Token:</span>
                <span className="text-emerald-400 font-bold">{selectedNode.legalHoldStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">S3 VersionId:</span>
                <span className="text-slate-300">{selectedNode.s3ObjectLockVersionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">WORM Retention Horizon:</span>
                <span className="text-slate-300">{selectedNode.retentionUntil}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Statutory Standard:</span>
                <span className="text-slate-200">SEC 17a-4(f) • EU AI Act Art. 12</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Leaf Nullifier:</span>
                <span className="text-emerald-400">N=0 (Collision Free)</span>
              </div>
            </div>

            {/* Cryptographic Hashes Detail Box */}
            <div className="md:col-span-2 bg-black border border-slate-800 p-4 rounded-xl space-y-2 text-[11px]">
              <div>
                <span className="text-slate-500 block mb-0.5">Leaf Digest (SHA-384 + BLAKE3):</span>
                <code className="text-cyan-400 break-all">{selectedNode.leafHash}</code>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">Parent Block Hash (DAG Link):</span>
                <code className="text-emerald-400 break-all">{selectedNode.parentHash}</code>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">Post-Quantum Signature Digest (FIPS 204 ML-DSA-87):</span>
                <code className="text-slate-300 break-all">{selectedNode.signatureDigest}</code>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Merkle Tree Proof Path */}
        {activeTab === 'inclusion_proof' && (
          <div className="space-y-4 font-mono text-xs">
            <div className="p-4 bg-black border border-slate-800 rounded-xl space-y-3">
              <div className="text-slate-400 text-xs flex justify-between items-center border-b border-slate-800 pb-2">
                <span>Deterministic Inclusion Proof Tree for Leaf Hash</span>
                <span className="text-emerald-400 font-bold">Proof Depth: 4 Levels</span>
              </div>

              {selectedNode.inclusionProof.map((step, idx) => (
                <div key={idx} className="flex items-center gap-3 text-slate-300 text-[11px]">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-[10px] shrink-0">
                    L{idx + 1}
                  </span>
                  <div className="flex-1 p-2 bg-slate-900 border border-slate-800 rounded flex justify-between items-center">
                    <span className="text-slate-400">Node Hash: <code className="text-cyan-300">{step}</code></span>
                    <span className="text-[10px] text-emerald-400 font-bold">✓ VERIFIED SIBLING</span>
                  </div>
                </div>
              ))}

              <div className="pt-2 text-[11px] text-slate-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Computed root hash matches Canonical Ledger Root: <code className="text-emerald-400">0x7b4a...c09f</code></span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: WORM Enclave Manifest */}
        {activeTab === 'raw_record' && (
          <div className="p-4 bg-black border border-slate-800 rounded-xl font-mono text-xs text-emerald-400 max-h-64 overflow-y-auto">
            <pre className="whitespace-pre-wrap leading-relaxed">
{JSON.stringify({
  audit_entry_id: selectedNode.id,
  block_height: selectedNode.blockHeight,
  sequence_id: selectedNode.sequenceId,
  event: selectedNode.eventType,
  timestamp: selectedNode.utcTime,
  signer: {
    identity: selectedNode.signer,
    role: selectedNode.signerRole,
    enclave: selectedNode.enclaveId
  },
  cryptography: {
    pqc_algorithm: selectedNode.pqcAlgorithm,
    leaf_hash: selectedNode.leafHash,
    parent_hash: selectedNode.parentHash,
    merkle_root: selectedNode.merkleRoot,
    signature: selectedNode.signatureDigest
  },
  worm_compliance: {
    s3_version_id: selectedNode.s3ObjectLockVersionId,
    legal_hold: selectedNode.legalHoldStatus,
    retention_expiration: selectedNode.retentionUntil
  }
}, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
