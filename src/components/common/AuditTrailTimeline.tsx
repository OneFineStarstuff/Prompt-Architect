import React, { useState, useMemo } from 'react';
import {
  History,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  KeyRound,
  FileCheck2,
  Cpu,
  Sliders,
  Search,
  Filter,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  X,
  Download,
  Copy,
  Zap,
  Lock,
  ArrowRight,
  RefreshCw,
  Terminal,
  Activity,
  Layers
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export type AuditCategory =
  | 'INTERVENTIONS'
  | 'POLICY_DIFFS'
  | 'STATUTORY_FILINGS'
  | 'CRYPTO_ANCHORS'
  | 'LOCKDOWN_DRILLS';

export type AuditSeverity = 'CRITICAL' | 'ELEVATED' | 'NOMINAL';

export interface AuditRecord {
  id: string;
  timestamp: string;
  epoch: string;
  title: string;
  category: AuditCategory;
  severity: AuditSeverity;
  actor: {
    name: string;
    role: string;
    enclaveId: string;
    authMethod: string;
  };
  summary: string;
  affectedNodes: string[];
  statutoryRefs: string[];
  opaRegoRule: {
    ruleName: string;
    packagePath: string;
    decision: 'DENY' | 'ALLOW' | 'OVERRIDE' | 'ENFORCE';
    regoCode: string;
  };
  cryptographicProof: {
    merkleDagRoot: string;
    pqcSignatureAlgorithm: 'ML-DSA-87' | 'ML-DSA-65' | 'SLH-DSA-SHA2-256s' | 'Falcon-1024';
    signatureHex: string;
    wormBlockHeight: number;
    teeAttestationNonce: string;
    zkProofHash: string;
  };
  telemetryDelta: {
    metric: string;
    preValue: number;
    postValue: number;
    unit: string;
    targetThreshold: number;
    direction: 'improved' | 'nominal';
  }[];
  oscalArtifactRef: string;
  status: 'COMMITTED_WORM' | 'REPLICATING' | 'RATIFIED';
}

export const AUDIT_TRAIL_RECORDS: AuditRecord[] = [
  {
    id: 'AUD-2026-10-01-0854-01',
    timestamp: '2026-10-01 08:54:12 UTC',
    epoch: 'Epoch 2026–2035 (Phase VI-δ)',
    title: 'S_sys Circuit-Breaker Auto-Trip & Contrastive Semantic Clamping',
    category: 'INTERVENTIONS',
    severity: 'CRITICAL',
    actor: {
      name: 'Omni-Sentinel Autonomous Supervisory Kernel v3.0',
      role: 'SYSTEM_AUTONOMOUS_DAEMON',
      enclaveId: 'rtee-fra-node-0082 (Intel TDX / AMD SEV-SNP)',
      authMethod: 'Hardware Enclave Local Attestation (HW-LA-3)'
    },
    summary:
      'Autonomous actuation tripped systemic-risk circuit breaker on Cluster 42 after composite S_sys crossed 0.0520. Contrastive semantic steering vectors clamped drift from 0.0480 to 0.0184 within 8.4 milliseconds.',
    affectedNodes: [
      'mesh-eu-west-cluster-42',
      'star-moe-router-04',
      'rag-vector-gateway-01',
      'rtee-fra-node-0082'
    ],
    statutoryRefs: [
      'EU AI Act Art. 14 (Dual-Key Override)',
      'NIST AI RMF 1.0 (GOVERN 2.2 / MANAGE 4.3)',
      'DORA Art. 9 (ICT Risk Mitigation)'
    ],
    opaRegoRule: {
      ruleName: 'trip_systemic_circuit_breaker',
      packagePath: 'gien.supervisory.circuit_breaker',
      decision: 'ENFORCE',
      regoCode: `package gien.supervisory.circuit_breaker

default trip_circuit = false

trip_circuit {
  input.telemetry.s_sys > 0.0500
  input.telemetry.derivative_ds_dt > 0.012
  not input.override.emergency_freeze_bypass
}`
    },
    cryptographicProof: {
      merkleDagRoot: '0x8f2d91a0c49742e9471f01cb188e404b98cf982e022f46d328f6eacb470081bb',
      pqcSignatureAlgorithm: 'ML-DSA-87',
      signatureHex: '3046022100e4b88fa9...d9a2410a8c42bb',
      wormBlockHeight: 18492041,
      teeAttestationNonce: '0x9924-tdx-tcb-rev-09',
      zkProofHash: '0x49ca810f11ae883712d09bb001e4a'
    },
    telemetryDelta: [
      {
        metric: 'S_sys Composite Systemic Risk',
        preValue: 0.0528,
        postValue: 0.0412,
        unit: 'index [0–1]',
        targetThreshold: 0.05,
        direction: 'improved'
      },
      {
        metric: 'Δ_drift Semantic Vector Divergence',
        preValue: 0.0482,
        postValue: 0.0184,
        unit: 'W₁ Wasserstein dist',
        targetThreshold: 0.05,
        direction: 'improved'
      },
      {
        metric: 'Router Entropy Imbalance (C_v)',
        preValue: 0.184,
        postValue: 0.041,
        unit: 'coefficient',
        targetThreshold: 0.08,
        direction: 'improved'
      }
    ],
    oscalArtifactRef: 'OSCAL-SSP-AR-2026-10-01-SEC-01',
    status: 'COMMITTED_WORM'
  },
  {
    id: 'AUD-2026-10-01-0730-02',
    timestamp: '2026-10-01 07:30:45 UTC',
    epoch: 'Epoch 2026–2035 (Phase VI-δ)',
    title: 'StaR-MoE Mixture-of-Experts Router Entropy Restabilization',
    category: 'INTERVENTIONS',
    severity: 'ELEVATED',
    actor: {
      name: 'Dr. Evelyn Vance (Chief AI Governance Officer)',
      role: 'SUPERVISOR_LEAD',
      enclaveId: 'supervisor-console-terminal-01',
      authMethod: 'FIDO2 WebAuthn + Hardware PQC YubiKey 5 FIPS'
    },
    summary:
      'Dynamically tuned StaR-MoE auxiliary load-balancing loss coefficient α_bal from 0.010 to 0.025 to disperse hot-spotting on Expert Domain 18. Router entropy restored to 4.187 nats.',
    affectedNodes: [
      'star-moe-router-01',
      'star-moe-router-02',
      'expert-domain-18-fintech',
      'expert-domain-24-biomed'
    ],
    statutoryRefs: [
      'SR 11-7 (Model Risk Management / Routing Stability)',
      'HKMA FEAT (Reliability & Robustness Principle 3)'
    ],
    opaRegoRule: {
      ruleName: 'validate_star_moe_routing_entropy',
      packagePath: 'gien.model_governance.moe',
      decision: 'ALLOW',
      regoCode: `package gien.model_governance.moe

default allow_rebalance = false

allow_rebalance {
  input.expert_cv > 0.15
  input.proposed_alpha_bal <= 0.050
  input.authorization.dual_signoff == true
}`
    },
    cryptographicProof: {
      merkleDagRoot: '0x3a4b9c1d8820f419b48f6c38210499ea5c71d02e88a3182b81084ef7a321d51a',
      pqcSignatureAlgorithm: 'ML-DSA-87',
      signatureHex: '304502207fbc82...192b022064ad',
      wormBlockHeight: 18491950,
      teeAttestationNonce: '0x7719-snp-tcb-rev-04',
      zkProofHash: '0x18ac938ff720a411e8'
    },
    telemetryDelta: [
      {
        metric: 'Router Entropy (H_route)',
        preValue: 3.42,
        postValue: 4.187,
        unit: 'nats',
        targetThreshold: 4.0,
        direction: 'improved'
      },
      {
        metric: 'Token-Dropping Rate',
        preValue: 2.14,
        postValue: 0.004,
        unit: '% of tokens',
        targetThreshold: 0.05,
        direction: 'improved'
      }
    ],
    oscalArtifactRef: 'OSCAL-SSP-AR-2026-10-01-MOE-04',
    status: 'COMMITTED_WORM'
  },
  {
    id: 'AUD-2026-10-01-0615-03',
    timestamp: '2026-10-01 06:15:20 UTC',
    epoch: 'Epoch 2026–2035 (Phase VI-δ)',
    title: 'NIST FIPS 204 (ML-DSA-87) Root Key Rotation & WORM Ledger Sync',
    category: 'CRYPTO_ANCHORS',
    severity: 'NOMINAL',
    actor: {
      name: 'GIEN Central Cryptographic Key Custodian Guild',
      role: 'KEY_CEREMONY_SUPERVISOR',
      enclaveId: 'hsm-cold-chamber-ch-01',
      authMethod: 'Multi-Party Computation (MPC 5-of-7 Threshold)'
    },
    summary:
      'Periodic 90-day quantum-resistant key rotation completed. Migrated verification key vkFMv2 to vkFMv3 with zero-downtime dual-signing window. 98.4% of enclaves verified signature propagation.',
    affectedNodes: [
      'pqc-ledger-anchor-01',
      'pqc-ledger-anchor-02',
      'worm-merkle-dag-cluster',
      'all-18940-enclaves'
    ],
    statutoryRefs: [
      'NIST FIPS 203 (ML-KEM-1024)',
      'NIST FIPS 204 (ML-DSA-87)',
      'NIST FIPS 205 (SLH-DSA)',
      'DORA Art. 9 (Cryptographic Resilience)'
    ],
    opaRegoRule: {
      ruleName: 'enforce_pqc_key_rotation',
      packagePath: 'gien.crypto.rotation',
      decision: 'ALLOW',
      regoCode: `package gien.crypto.rotation

default valid_rotation = false

valid_rotation {
  input.key_type == "ML-DSA-87"
  count(input.mpc_signatures) >= 5
  input.revocation_block_height > input.current_block_height
}`
    },
    cryptographicProof: {
      merkleDagRoot: '0x1b449f82d774aa029cf098481230abcef48197aa83492bf23148102d9481eeac',
      pqcSignatureAlgorithm: 'ML-DSA-87',
      signatureHex: '304602210088fe7b...99022100411a',
      wormBlockHeight: 18491820,
      teeAttestationNonce: '0x1290-tpm2-pqc-anchor',
      zkProofHash: '0x948ca298ff9910dca2'
    },
    telemetryDelta: [
      {
        metric: 'vkFMv3 Enclave Adoption Rate',
        preValue: 64.2,
        postValue: 98.4,
        unit: '% nodes',
        targetThreshold: 95.0,
        direction: 'improved'
      },
      {
        metric: 'Signature Verification Latency',
        preValue: 12.4,
        postValue: 4.8,
        unit: 'milliseconds',
        targetThreshold: 10.0,
        direction: 'improved'
      }
    ],
    oscalArtifactRef: 'OSCAL-SSP-AR-2026-10-01-CRYPTO-01',
    status: 'RATIFIED'
  },
  {
    id: 'AUD-2026-10-01-0442-04',
    timestamp: '2026-10-01 04:42:00 UTC',
    epoch: 'Epoch 2026–2035 (Phase VI-δ)',
    title: 'GIEN-ZTAI-02 Vulnerability Mitigation: Constant-Time Speculative Mask Rollout',
    category: 'POLICY_DIFFS',
    severity: 'CRITICAL',
    actor: {
      name: 'SecOps Infrastructure & Zero-Trust Governance Team',
      role: 'INFRASTRUCTURE_ADMIN',
      enclaveId: 'gitops-fleet-controller-01',
      authMethod: 'Hardware Token + GitOps Signed Commit (Sigstore)'
    },
    summary:
      'Hotpatched microcode masks to eliminate cache-timing side channel during speculative decoding. Information leakage successfully reduced from 1.4 bits/token to 0.00000 bits/token.',
    affectedNodes: [
      '16856-confidential-sockets',
      'rtee-cluster-global',
      'k8s-control-plane-eu-us'
    ],
    statutoryRefs: [
      'EU AI Act Art. 15 (Cybersecurity & Robustness)',
      'NIST AI 600-1 Sec 4.4 (Speculative Execution Guardrails)',
      'NIS2 Directive Annex II'
    ],
    opaRegoRule: {
      ruleName: 'require_constant_time_masks',
      packagePath: 'gien.security.ztai02',
      decision: 'ENFORCE',
      regoCode: `package gien.security.ztai02

default allow_speculative_decode = false

allow_speculative_decode {
  input.enclave.speculative_mask_active == true
  input.enclave.timing_leakage_bits_per_token == 0.0
}`
    },
    cryptographicProof: {
      merkleDagRoot: '0x992410a8c42b8f2d91a0c49742e9471f01cb188e404b98cf982e022f46d328f6',
      pqcSignatureAlgorithm: 'SLH-DSA-SHA2-256s',
      signatureHex: '3045022099fbc8...192b022064ad',
      wormBlockHeight: 18491680,
      teeAttestationNonce: '0x9810-cvss84-mitigation',
      zkProofHash: '0x661840aa9128f73100'
    },
    telemetryDelta: [
      {
        metric: 'Speculative Timing Leakage',
        preValue: 1.4,
        postValue: 0.0,
        unit: 'bits / token',
        targetThreshold: 0.001,
        direction: 'improved'
      },
      {
        metric: 'Confidential Socket Patch Density',
        preValue: 71.0,
        postValue: 89.0,
        unit: '% sockets',
        targetThreshold: 100.0,
        direction: 'improved'
      }
    ],
    oscalArtifactRef: 'OSCAL-SSP-AR-2026-10-01-VULN-02',
    status: 'COMMITTED_WORM'
  },
  {
    id: 'AUD-2026-10-01-0310-05',
    timestamp: '2026-10-01 03:10:18 UTC',
    epoch: 'Epoch 2026–2035 (Phase VI-δ)',
    title: 'SnarkPack 1,024-Batch Zero-Knowledge State Proof Anchor to Merkle-DAG WORM',
    category: 'CRYPTO_ANCHORS',
    severity: 'NOMINAL',
    actor: {
      name: 'Omni-Sentinel zkML Proof Pipeline Worker #16',
      role: 'AUTOMATED_PROVER',
      enclaveId: 'snarkpack-aggregator-cluster-aws-nitro',
      authMethod: 'Groth16 Aggregation + KZG10 Trusted Setup'
    },
    summary:
      'Aggregated 1,024 zk-SNARK inference safety proofs into a single SnarkPack succinct proof bundle. Verification time on supervisory ledger: 11.2ms. Proof pipeline health at 99.98%.',
    affectedNodes: [
      'zkml-proof-pipeline',
      'merkle-dag-block-18491500',
      'supervisory-smart-contract-verifier'
    ],
    statutoryRefs: [
      'CFE-1.0 Treaty (Cryptographic Freedom & Verifiability)',
      'Protocol SGR-028 (Zero-Knowledge Supervisory Transmission)',
      'ISO/IEC 42001 AIMS Sec 9.2'
    ],
    opaRegoRule: {
      ruleName: 'verify_aggregated_zk_proof',
      packagePath: 'gien.zk.snarkpack',
      decision: 'ALLOW',
      regoCode: `package gien.zk.snarkpack

default proof_valid = false

proof_valid {
  input.batch_size == 1024
  input.groth16_aggregated == true
  input.verification_time_ms < 15.0
}`
    },
    cryptographicProof: {
      merkleDagRoot: '0x551982a0bc419d8820f419b48f6c38210499ea5c71d02e88a3182b81084ef7a3',
      pqcSignatureAlgorithm: 'ML-DSA-65',
      signatureHex: '3046022100ff19ac...4402210088a1',
      wormBlockHeight: 18491500,
      teeAttestationNonce: '0x8841-nitro-enclave-attest',
      zkProofHash: '0x334411ee9988776655'
    },
    telemetryDelta: [
      {
        metric: 'Batch zk-SNARK Verification Latency',
        preValue: 420.0,
        postValue: 11.2,
        unit: 'milliseconds',
        targetThreshold: 20.0,
        direction: 'improved'
      },
      {
        metric: 'Ledger Storage Overhead Reduction',
        preValue: 100.0,
        postValue: 98.7,
        unit: '% compression',
        targetThreshold: 90.0,
        direction: 'improved'
      }
    ],
    oscalArtifactRef: 'OSCAL-SSP-AR-2026-10-01-ZK-08',
    status: 'COMMITTED_WORM'
  },
  {
    id: 'AUD-2026-10-01-0150-06',
    timestamp: '2026-10-01 01:50:33 UTC',
    epoch: 'Epoch 2026–2035 (Phase VI-δ)',
    title: 'Cross-Jurisdictional Basel IV ICAAP Countercyclical Capital Buffer Clamp',
    category: 'INTERVENTIONS',
    severity: 'ELEVATED',
    actor: {
      name: 'Joint Prudential Risk Supervisory College (EBA / Fed / HKMA)',
      role: 'REGULATORY_AUTHORITY',
      enclaveId: 'supervisory-college-gateway-01',
      authMethod: 'Multi-Jurisdictional Quorum (3-of-3 Central Bank Sigs)'
    },
    summary:
      'Cross-market systemic risk index (C-SRI) detected correlated high-frequency trading latency arbitrage across 6 Tier-1 banks. Applied +75 bps dynamic capital buffer clamp via algorithmic liquidity Governor.',
    affectedNodes: [
      'banking-cluster-ny-01',
      'banking-cluster-lon-04',
      'banking-cluster-hkg-02',
      'icaap-algorithmic-governor'
    ],
    statutoryRefs: [
      'Basel IV Pillar 2 ICAAP (Supervisory Review Process)',
      'SR 11-7 / SR 26-2 (Inter-Firm Financial Risk Models)',
      'SEC Rule 17a-4 (Immutable Electronic Records)'
    ],
    opaRegoRule: {
      ruleName: 'apply_icaap_capital_clamp',
      packagePath: 'gien.prudential.basel_iv',
      decision: 'ENFORCE',
      regoCode: `package gien.prudential.basel_iv

default enforce_buffer = false

enforce_buffer {
  input.financial_telemetry.c_sri > 0.038
  count(input.central_bank_attestations) >= 3
}`
    },
    cryptographicProof: {
      merkleDagRoot: '0x4488102d9481eeac1b449f82d774aa029cf098481230abcef48197aa83492bf2',
      pqcSignatureAlgorithm: 'ML-DSA-87',
      signatureHex: '3045022033bc99...771a022088f1',
      wormBlockHeight: 18491380,
      teeAttestationNonce: '0x4421-fed-eba-hkma-joint',
      zkProofHash: '0x772188ffaa00223344'
    },
    telemetryDelta: [
      {
        metric: 'C-SRI Cross-Market Contagion Risk',
        preValue: 0.0418,
        postValue: 0.0312,
        unit: 'index [0–1]',
        targetThreshold: 0.035,
        direction: 'improved'
      },
      {
        metric: 'Algorithmic Liquidity Surcharge',
        preValue: 0.0,
        postValue: 75.0,
        unit: 'basis points',
        targetThreshold: 100.0,
        direction: 'nominal'
      }
    ],
    oscalArtifactRef: 'OSCAL-SSP-AR-2026-10-01-BASEL-03',
    status: 'COMMITTED_WORM'
  },
  {
    id: 'AUD-2026-09-30-2215-07',
    timestamp: '2026-09-30 22:15:00 UTC',
    epoch: 'Epoch 2026–2035 (Phase VI-δ)',
    title: 'Supervisory Twin Drill 045: Simulated Interstellar Beacon Relativistic Delay',
    category: 'LOCKDOWN_DRILLS',
    severity: 'NOMINAL',
    actor: {
      name: 'Supervisory Digital Twin Automated Drill Engine (Panel 15)',
      role: 'SUPERVISORY_TWIN_DIRECTOR',
      enclaveId: 'digital-twin-hpc-cluster-cray-ex',
      authMethod: 'Deterministic Seeded Pseudorandom Replay Bundle #045'
    },
    summary:
      'Simulated 4.2-light-year relativistic propagation delay on Eternal Corpus consensus. Verified that autonomous regional enclaves uphold Constitutional Invariants CI-001 through CI-024 without central quorum.',
    affectedNodes: [
      'digital-twin-panel-15',
      'simulated-centauri-enclave-01',
      'tla-plus-invariant-engine'
    ],
    statutoryRefs: [
      'Interstellar AI Governance Accord (Art. 7)',
      'Galactic Treaty Framework (Invariance under Lightcone Partition)',
      'CFE-1.0 (Autonomous Scaffold Preservation)'
    ],
    opaRegoRule: {
      ruleName: 'verify_lightcone_partition_invariants',
      packagePath: 'gien.interstellar.accord',
      decision: 'ALLOW',
      regoCode: `package gien.interstellar.accord

default autonomous_execution_allowed = false

autonomous_execution_allowed {
  input.partition_duration_seconds > 86400
  input.constitutional_invariants_valid == 24
  input.local_pqc_ledger_continuous == true
}`
    },
    cryptographicProof: {
      merkleDagRoot: '0x712a4b9c1d8820f419b48f6c38210499ea5c71d02e88a3182b81084ef7a321d5',
      pqcSignatureAlgorithm: 'Falcon-1024',
      signatureHex: '3046022100aa77ff...bb1102210099ee',
      wormBlockHeight: 18491120,
      teeAttestationNonce: '0x9900-tla-formal-proof-ok',
      zkProofHash: '0x112233445566778899'
    },
    telemetryDelta: [
      {
        metric: 'Invariants Formally Upheld',
        preValue: 24,
        postValue: 24,
        unit: 'of 24 invariants',
        targetThreshold: 24,
        direction: 'nominal'
      },
      {
        metric: 'Autonomous Partition Drift Rate',
        preValue: 0.008,
        postValue: 0.002,
        unit: 'bits / yr',
        targetThreshold: 0.01,
        direction: 'improved'
      }
    ],
    oscalArtifactRef: 'OSCAL-SSP-AR-2026-09-30-DRILL-45',
    status: 'COMMITTED_WORM'
  },
  {
    id: 'AUD-2026-09-30-1800-08',
    timestamp: '2026-09-30 18:00:00 UTC',
    epoch: 'Epoch 2026–2035 (Phase VI-δ)',
    title: 'Statutory Filing Submission: 20-Regime Harmonized Daily Supervisory Dossier',
    category: 'STATUTORY_FILINGS',
    severity: 'NOMINAL',
    actor: {
      name: 'Supervisory Dispatch & Automated College Bridge',
      role: 'STATUTORY_REPRESENTATIVE',
      enclaveId: 'supervisory-api-gateway-01',
      authMethod: 'Joint Supervisory College TLS 1.3 Mutual + PQC Handshake'
    },
    summary:
      'Transmitted 20-regime machine-readable OSCAL JSON 1.1.2 compliance dossier and PDF package with formal <title>, <abstract>, and <content> tags to ESMA, Fed, HKMA, MAS, and ICGC.',
    affectedNodes: [
      'esma-regulatory-gateway',
      'fed-supervisory-inbox',
      'hkma-fintech2030-ingest',
      'mas-cosmic-node'
    ],
    statutoryRefs: [
      'EU AI Act Art. 60 (EU Database Submission)',
      'NIST AI RMF 1.0 Sec 3.1',
      'HKMA Fintech 2030 AI²',
      'SEC Rule 17a-4 (WORM Compliant)'
    ],
    opaRegoRule: {
      ruleName: 'validate_harmonized_filing',
      packagePath: 'gien.statutory.filing',
      decision: 'ALLOW',
      regoCode: `package gien.statutory.filing

default filing_ratified = false

filing_ratified {
  count(input.regimes_covered) >= 20
  input.oscal_version == "1.1.2"
  input.pqc_digest_verified == true
}`
    },
    cryptographicProof: {
      merkleDagRoot: '0x221199a0bc419d8820f419b48f6c38210499ea5c71d02e88a3182b81084ef7a3',
      pqcSignatureAlgorithm: 'ML-DSA-87',
      signatureHex: '30450220bb4411...99110220aa33',
      wormBlockHeight: 18490890,
      teeAttestationNonce: '0x1248-supervisory-dossier-sign',
      zkProofHash: '0x554433221100ffeedd'
    },
    telemetryDelta: [
      {
        metric: 'Cross-Jurisdictional Compliance Score',
        preValue: 99.4,
        postValue: 99.7,
        unit: '% full compliance',
        targetThreshold: 98.0,
        direction: 'improved'
      },
      {
        metric: 'Statutory Gap Count',
        preValue: 0,
        postValue: 0,
        unit: 'unresolved gaps',
        targetThreshold: 0,
        direction: 'nominal'
      }
    ],
    oscalArtifactRef: 'OSCAL-SSP-AR-2026-09-30-FILING-01',
    status: 'RATIFIED'
  }
];

export const AuditTrailTimeline: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<AuditCategory | 'ALL'>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<AuditSeverity | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRecord, setSelectedRecord] = useState<AuditRecord | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Filtered list
  const filteredRecords = useMemo(() => {
    return AUDIT_TRAIL_RECORDS.filter((rec) => {
      const matchCategory = selectedCategory === 'ALL' || rec.category === selectedCategory;
      const matchSeverity = selectedSeverity === 'ALL' || rec.severity === selectedSeverity;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        rec.id.toLowerCase().includes(q) ||
        rec.title.toLowerCase().includes(q) ||
        rec.summary.toLowerCase().includes(q) ||
        rec.actor.name.toLowerCase().includes(q) ||
        rec.statutoryRefs.some((r) => r.toLowerCase().includes(q)) ||
        rec.affectedNodes.some((n) => n.toLowerCase().includes(q));

      return matchCategory && matchSeverity && matchQuery;
    });
  }, [selectedCategory, selectedSeverity, searchQuery]);

  const handleCopyText = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const getSeverityBadge = (sev: AuditSeverity) => {
    switch (sev) {
      case 'CRITICAL':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-800 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
            CRITICAL INTERVENTION
          </span>
        );
      case 'ELEVATED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-800 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            ELEVATED
          </span>
        );
      case 'NOMINAL':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-800 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            NOMINAL
          </span>
        );
    }
  };

  const getCategoryIcon = (cat: AuditCategory) => {
    switch (cat) {
      case 'INTERVENTIONS':
        return <Zap className="w-4 h-4 text-rose-400" />;
      case 'POLICY_DIFFS':
        return <Sliders className="w-4 h-4 text-cyan-400" />;
      case 'STATUTORY_FILINGS':
        return <FileCheck2 className="w-4 h-4 text-indigo-400" />;
      case 'CRYPTO_ANCHORS':
        return <KeyRound className="w-4 h-4 text-emerald-400" />;
      case 'LOCKDOWN_DRILLS':
        return <ShieldAlert className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 space-y-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h2 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-400" />
            <span>Interactive Audit Trail & Systemic Intervention Timeline</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Post-Quantum Merkle-DAG WORM immutable historical trace of systemic interventions, OPA/Rego policy diffs, and statutory actions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded bg-indigo-950/60 border border-indigo-700/50 text-indigo-300 font-mono text-[11px] flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-indigo-400" />
            <span>NIST FIPS 204 WORM Immutable</span>
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 font-mono text-[11px]">
            {filteredRecords.length} Records Verified
          </span>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'All Events' },
              { id: 'INTERVENTIONS', label: 'Interventions' },
              { id: 'POLICY_DIFFS', label: 'Policy Diffs' },
              { id: 'STATUTORY_FILINGS', label: 'Statutory Filings' },
              { id: 'CRYPTO_ANCHORS', label: 'Crypto Anchors' },
              { id: 'LOCKDOWN_DRILLS', label: 'Lockdown Drills' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id as AuditCategory | 'ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors ${
                  selectedCategory === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'bg-gray-950 text-gray-400 hover:text-gray-200 border border-gray-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Severity Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-gray-400">Severity:</span>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value as AuditSeverity | 'ALL')}
              className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 text-gray-200 text-xs font-mono"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical Interventions</option>
              <option value="ELEVATED">Elevated</option>
              <option value="NOMINAL">Nominal</option>
            </select>
          </div>
        </div>

        {/* Search Field */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Audit ID, node enclave, rule name, statutory article, or summary..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-600"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* VERTICAL TIMELINE CONTAINER */}
      <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-indigo-500 before:via-cyan-500 before:to-emerald-500">
        {filteredRecords.length === 0 ? (
          <div className="py-12 text-center text-xs font-mono text-gray-400">
            No audit records found matching your filter criteria.
          </div>
        ) : (
          filteredRecords.map((rec) => {
            const isCritical = rec.severity === 'CRITICAL';
            return (
              <div
                key={rec.id}
                className="relative group transition-all"
              >
                {/* TIMELINE NODE PIN */}
                <div
                  className={`absolute -left-[27px] sm:-left-[31px] top-4 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    isCritical
                      ? 'bg-rose-950 border-rose-500 text-rose-300 ring-4 ring-rose-500/20'
                      : rec.severity === 'ELEVATED'
                      ? 'bg-amber-950 border-amber-500 text-amber-300'
                      : 'bg-gray-950 border-indigo-500 text-indigo-300'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                </div>

                {/* CARD BODY */}
                <div className="p-4 sm:p-5 rounded-xl bg-gray-950 border border-gray-800 group-hover:border-indigo-600/60 transition-all space-y-3">
                  {/* Top Bar: Timestamp & Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-200">{rec.timestamp}</span>
                      <span className="text-gray-400 hidden sm:inline">|</span>
                      <span className="text-indigo-400 text-[11px] hidden sm:inline">{rec.id}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getSeverityBadge(rec.severity)}
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-gray-900 border border-gray-800 text-gray-300 flex items-center gap-1">
                        {getCategoryIcon(rec.category)}
                        <span>{rec.category.replace('_', ' ')}</span>
                      </span>
                    </div>
                  </div>

                  {/* Title & Actor */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-100 group-hover:text-indigo-300 transition-colors">
                      {rec.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-gray-400 mt-1">
                      <span>Actor: <strong className="text-gray-300">{rec.actor.name}</strong></span>
                      <span>Role: <span className="text-indigo-400">{rec.actor.role}</span></span>
                      <span>Enclave: <span className="text-cyan-400">{rec.actor.enclaveId}</span></span>
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {rec.summary}
                  </p>

                  {/* Telemetry Delta Highlights */}
                  {rec.telemetryDelta.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                      {rec.telemetryDelta.slice(0, 3).map((delta, i) => (
                        <div
                          key={i}
                          className="p-2 rounded bg-gray-900/80 border border-gray-800/80 flex items-center justify-between"
                        >
                          <span className="text-gray-400 truncate max-w-[140px]">{delta.metric}:</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-rose-400 line-through text-[10px]">{delta.preValue}</span>
                            <ArrowRight className="w-3 h-3 text-gray-400" />
                            <span className="text-emerald-400 font-bold">{delta.postValue}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Statutory Badges & Footer Drill-Down Action */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-800/60">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {rec.statutoryRefs.map((ref, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950/40 text-indigo-300 border border-indigo-900/60"
                        >
                          {ref}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => setSelectedRecord(rec)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 text-xs font-mono font-medium transition-all"
                    >
                      <span>Drill Down / Deep Inspect</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DRILL-DOWN RECORD DETAIL MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-gray-950 border border-gray-800 shadow-2xl p-6 space-y-6">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-gray-800 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-indigo-400">
                  <span>{selectedRecord.id}</span>
                  <span>•</span>
                  <span>{selectedRecord.timestamp}</span>
                </div>
                <h3 className="text-base font-bold text-gray-100 mt-1 flex items-center gap-2">
                  {getCategoryIcon(selectedRecord.category)}
                  <span>{selectedRecord.title}</span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Status Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-gray-900 border border-gray-800 text-xs font-mono">
              <div>
                <span className="text-gray-400 block text-[10px]">Severity:</span>
                <div>{getSeverityBadge(selectedRecord.severity)}</div>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">WORM Ledger Status:</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{selectedRecord.status}</span>
                </span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Block Height:</span>
                <span className="text-gray-200 font-bold mt-0.5 block">#{selectedRecord.cryptographicProof.wormBlockHeight.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">PQC Primitive:</span>
                <span className="text-indigo-400 font-bold mt-0.5 block">{selectedRecord.cryptographicProof.pqcSignatureAlgorithm}</span>
              </div>
            </div>

            {/* SECTION 1: PRE- VS POST-INTERVENTION TELEMETRY COMPARISON */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-400" />
                <span>Pre- vs. Post-Intervention Telemetry Delta</span>
              </h4>
              <div className="overflow-x-auto rounded-xl border border-gray-800">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-gray-900 text-gray-400 text-[11px] border-b border-gray-800">
                    <tr>
                      <th className="p-3">Metric Index</th>
                      <th className="p-3">Pre-Intervention</th>
                      <th className="p-3">Post-Intervention</th>
                      <th className="p-3">Regulatory Bound</th>
                      <th className="p-3">Net Variance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60 bg-gray-950">
                    {selectedRecord.telemetryDelta.map((delta, i) => {
                      const net = delta.postValue - delta.preValue;
                      return (
                        <tr key={i} className="hover:bg-gray-900/40">
                          <td className="p-3 font-semibold text-gray-200">{delta.metric}</td>
                          <td className="p-3 text-rose-400 font-bold">{delta.preValue} {delta.unit}</td>
                          <td className="p-3 text-emerald-400 font-bold">{delta.postValue} {delta.unit}</td>
                          <td className="p-3 text-gray-400">≤ {delta.targetThreshold} {delta.unit}</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                net < 0 ? 'bg-emerald-950 text-emerald-300' : 'bg-gray-800 text-gray-300'
                              }`}
                            >
                              {net < 0 ? '' : '+'}{net.toFixed(4)} ({((net / (delta.preValue || 1)) * 100).toFixed(1)}%)
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SECTION 2: ACTOR & AFFECTED MESH NODES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-2 text-xs font-mono">
                <span className="text-gray-400 text-[11px] uppercase tracking-wider block font-bold">
                  Actor & Authorization Provenance
                </span>
                <div className="space-y-1 text-gray-300">
                  <div><strong>Name:</strong> {selectedRecord.actor.name}</div>
                  <div><strong>Role:</strong> <span className="text-indigo-400">{selectedRecord.actor.role}</span></div>
                  <div><strong>Enclave Socket:</strong> <span className="text-cyan-400">{selectedRecord.actor.enclaveId}</span></div>
                  <div><strong>Auth Method:</strong> <span className="text-emerald-400">{selectedRecord.actor.authMethod}</span></div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-2 text-xs font-mono">
                <span className="text-gray-400 text-[11px] uppercase tracking-wider block font-bold">
                  Affected Mesh Nodes & Sovereign Enclaves ({selectedRecord.affectedNodes.length})
                </span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedRecord.affectedNodes.map((node, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded bg-gray-950 border border-gray-800 text-[11px] text-gray-300"
                    >
                      {node}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* SECTION 3: OPA/REGO POLICY TRACE */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span>Open Policy Agent (OPA) Rego Rule Evaluation Trace</span>
                </h4>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-gray-400">Package: {selectedRecord.opaRegoRule.packagePath}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                    {selectedRecord.opaRegoRule.decision}
                  </span>
                </div>
              </div>

              <div className="relative rounded-xl bg-gray-950 border border-gray-800 p-4 font-mono text-xs overflow-x-auto text-emerald-300">
                <button
                  onClick={() => handleCopyText(selectedRecord.opaRegoRule.regoCode, 'rego')}
                  className="absolute right-3 top-3 px-2 py-1 rounded bg-gray-900 hover:bg-gray-800 border border-gray-700 text-[10px] text-gray-300 flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedField === 'rego' ? 'Copied!' : 'Copy Rego'}</span>
                </button>
                <pre>{selectedRecord.opaRegoRule.regoCode}</pre>
              </div>
            </div>

            {/* SECTION 4: CRYPTOGRAPHIC ATTESTATION & WORM AUDIT PROOF */}
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-3 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-gray-200 uppercase tracking-wider font-bold flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-400" />
                  <span>Cryptographic Attestation & Merkle-DAG WORM Proof</span>
                </span>
                <span className="text-[11px] text-indigo-400">{selectedRecord.cryptographicProof.pqcSignatureAlgorithm}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                <div className="space-y-1">
                  <span className="text-gray-400 block text-[10px]">Merkle-DAG Root Hash:</span>
                  <div className="flex items-center justify-between bg-gray-950 p-2 rounded border border-gray-800 text-gray-300 font-mono break-all text-[10px]">
                    <span>{selectedRecord.cryptographicProof.merkleDagRoot}</span>
                    <button
                      onClick={() => handleCopyText(selectedRecord.cryptographicProof.merkleDagRoot, 'merkle')}
                      className="ml-2 text-gray-400 hover:text-gray-200"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-gray-400 block text-[10px]">Post-Quantum Signature Digest:</span>
                  <div className="flex items-center justify-between bg-gray-950 p-2 rounded border border-gray-800 text-indigo-300 font-mono break-all text-[10px]">
                    <span>{selectedRecord.cryptographicProof.signatureHex}</span>
                    <button
                      onClick={() => handleCopyText(selectedRecord.cryptographicProof.signatureHex, 'sig')}
                      className="ml-2 text-gray-400 hover:text-gray-200"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-gray-400 block text-[10px]">RTEE Hardware TEE Nonce:</span>
                  <div className="bg-gray-950 p-2 rounded border border-gray-800 text-cyan-300 font-mono text-[10px]">
                    {selectedRecord.cryptographicProof.teeAttestationNonce}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-gray-400 block text-[10px]">zk-SNARK / zkML Proof Digest:</span>
                  <div className="bg-gray-950 p-2 rounded border border-gray-800 text-emerald-300 font-mono text-[10px]">
                    {selectedRecord.cryptographicProof.zkProofHash}
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 5: STATUTORY REFERENCES & OSCAL SUBMISSION */}
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-2 text-xs font-mono">
              <span className="text-gray-400 text-[11px] uppercase tracking-wider block font-bold">
                OSCAL 1.1.2 Assessment Result & Cross-Border Statutory Alignment
              </span>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-gray-300">
                  Referenced Artifact: <strong className="text-indigo-400">{selectedRecord.oscalArtifactRef}</strong>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRecord.statutoryRefs.map((ref, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-[10px] bg-indigo-950/60 border border-indigo-800 text-indigo-300"
                    >
                      {ref}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 pt-4">
              <button
                onClick={() => {
                  const jsonStr = JSON.stringify(selectedRecord, null, 2);
                  navigator.clipboard.writeText(jsonStr);
                  setIsCopied(true);
                  setTimeout(() => setIsCopied(false), 2000);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 text-xs font-mono text-gray-200 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{isCopied ? 'Copied Full JSON!' : 'Copy Machine-Readable OSCAL JSON'}</span>
              </button>

              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-medium transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
