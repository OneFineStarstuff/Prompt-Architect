import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  Globe,
  Search,
  CheckCircle2,
  GitFork,
  Network,
  ChevronRight,
  Layers,
} from 'lucide-react';

export type JurisdictionCategory = 'EU' | 'US' | 'APAC' | 'GLOBAL' | 'PLANETARY_MESH';
export type AuthorityLevel =
  | 'STATUTORY_BINDING'
  | 'MACROPRUDENTIAL'
  | 'SUPERVISORY_GUIDANCE'
  | 'TREATY_INVARIANT';

export interface JurisdictionMandate {
  id: string;
  articleRef: string;
  title: string;
  requirement: string;
  controlDomain: string;
  compliancePct: number;
  auditCadence: string;
}

export interface StakeholderNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  acronym: string;
  type: 'REGULATOR' | 'GIEN_ENTITY';
  engagementTier: 1 | 2 | 3; // 1 = Treaty/Supra-National, 2 = Statutory/Macroprudential, 3 = GIEN Control Plane
  engagementCadence: string;
  jurisdiction: JurisdictionCategory;
  authorityLevel: AuthorityLevel;
  influenceWeight: number; // 1 - 100
  statutoryMandate: string;
  primaryFramework: string;
  enforcementMechanism: string;
  activeControlsCount: number;
  mandates: JurisdictionMandate[];
}

export interface StakeholderLink extends d3.SimulationLinkDatum<StakeholderNode> {
  source: string | StakeholderNode;
  target: string | StakeholderNode;
  relationType:
    | 'STATUTORY_OVERSIGHT'
    | 'CRYPTOGRAPHIC_AUDIT'
    | 'CIRCUIT_BREAKER_AUTH'
    | 'SUPERVISORY_REPORTING';
  strength: number;
}

const STAKEHOLDER_NODES: StakeholderNode[] = [
  // Tier 1: Supra-National Treaty & Apex Supervisory Bodies
  {
    id: 'gien-supervisory-college',
    name: 'GIEN Planetary Supervisory College',
    acronym: 'Supervisory College',
    type: 'GIEN_ENTITY',
    engagementTier: 1,
    engagementCadence: 'Continuous Quorum · 24h Window',
    jurisdiction: 'PLANETARY_MESH',
    authorityLevel: 'TREATY_INVARIANT',
    influenceWeight: 99,
    statutoryMandate:
      'Protocol SGR-028 Inter-Agency Consensus Body and CFE-1.0 Constitutional Sign-Off Quorum',
    primaryFramework: 'Protocol SGR-028',
    enforcementMechanism:
      'Autonomous multi-signature execution and treaty-grade dispute arbitration',
    activeControlsCount: 140,
    mandates: [
      {
        id: 'm-sgr-01',
        articleRef: 'SGR-028 §4.2',
        title: 'Multi-Jurisdictional Circuit-Breaker Quorum',
        requirement:
          'Requires 3-of-5 sovereign supervisory sign-off proofs before halting systemic cross-mesh liquidity routing.',
        controlDomain: 'CD-01 · Sovereign Quorum',
        compliancePct: 100,
        auditCadence: 'Continuous',
      },
      {
        id: 'm-cfe-01',
        articleRef: 'CFE-1.0 CI-004',
        title: 'Treaty Non-Delegation Invariant',
        requirement:
          'Prohibits autonomous model self-modification outside TLA+ verified boundary envelopes.',
        controlDomain: 'CD-10 · Constitutional Proofs',
        compliancePct: 99.6,
        auditCadence: 'Real-time TLA+',
      },
    ],
  },
  {
    id: 'bis-bcbs',
    name: 'Bank for International Settlements (Basel Committee)',
    acronym: 'BIS / BCBS',
    type: 'REGULATOR',
    engagementTier: 1,
    engagementCadence: 'Daily Macroprudential Sync',
    jurisdiction: 'GLOBAL',
    authorityLevel: 'MACROPRUDENTIAL',
    influenceWeight: 93,
    statutoryMandate:
      'Basel III/IV Macroprudential Framework & Cross-Border AI Liquidity Shock Accord',
    primaryFramework: 'Basel III/IV',
    enforcementMechanism:
      'International G-SIFI capital adequacy surcharges and counter-cyclical buffers',
    activeControlsCount: 58,
    mandates: [
      {
        id: 'm-bis-01',
        articleRef: 'BCBS-239 P.4',
        title: 'Risk Data Aggregation & Lineage',
        requirement:
          'End-to-end cryptographic lineage for synthetic stress simulations and intraday systemic risk indices.',
        controlDomain: 'CD-04 · Telemetry Lineage',
        compliancePct: 98.9,
        auditCadence: 'Daily 09:00 UTC',
      },
      {
        id: 'm-bis-02',
        articleRef: 'Basel IV Art. 325',
        title: 'Internal Model Counterparty Shock Calibration',
        requirement:
          'Validates C-SRI and G-SRI tail correlation limits under stressed cross-market contagion runs.',
        controlDomain: 'CD-07 · Risk Modeling',
        compliancePct: 97.4,
        auditCadence: 'Quarterly Stress Test',
      },
    ],
  },

  // Tier 2: Regional Statutory & Macroprudential Regulators
  {
    id: 'eu-ai-office',
    name: 'European AI Office (European Commission)',
    acronym: 'EU AI Office',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'Weekly Assessment & Drift Feed',
    jurisdiction: 'EU',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 96,
    statutoryMandate:
      'EU AI Act (Regulation 2024/1689) Articles 12, 14, 51–56 for GPAI & Systemic Risk Models',
    primaryFramework: 'EU AI Act',
    enforcementMechanism:
      'Market surveillance, fines up to 35M EUR / 7% worldwide turnover',
    activeControlsCount: 84,
    mandates: [
      {
        id: 'm-eu-14',
        articleRef: 'Art. 14(4)',
        title: 'Human Oversight & Interruptibility',
        requirement:
          'Enables designated human overseers to interpret outputs, override decisions, and engage an immediate stop switch.',
        controlDomain: 'CD-02 · Human Oversight',
        compliancePct: 99.1,
        auditCadence: 'Daily Automated Probe',
      },
      {
        id: 'm-eu-55',
        articleRef: 'Art. 55(1)',
        title: 'Systemic Risk Adversarial Evaluation',
        requirement:
          'Continuous red-teaming and model-level systemic risk mitigation documentation for frontier weights.',
        controlDomain: 'CD-06 · Red-Team Drills',
        compliancePct: 98.2,
        auditCadence: 'Per Release Gate',
      },
    ],
  },
  {
    id: 'eba-esma',
    name: 'European Banking Authority & ESMA',
    acronym: 'EBA / ESMA',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'Continuous ICT Resilience Telemetry',
    jurisdiction: 'EU',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 92,
    statutoryMandate:
      'Digital Operational Resilience Act (DORA) Art. 9 and MiCA Algorithmic Trading Rules',
    primaryFramework: 'EU DORA & MiCA',
    enforcementMechanism:
      'Direct oversight of critical ICT third-party AI providers and tier-1 banks',
    activeControlsCount: 68,
    mandates: [
      {
        id: 'm-dora-9',
        articleRef: 'DORA Art. 9',
        title: 'ICT Enclave Protection & Containment',
        requirement:
          'Hardware-enforced tenant isolation, rapid recovery-time objectives, and RTEE microcode attestation.',
        controlDomain: 'CD-05 · Enclave Isolation',
        compliancePct: 99.4,
        auditCadence: 'Continuous',
      },
    ],
  },
  {
    id: 'ecb-ssm',
    name: 'European Central Bank (SSM)',
    acronym: 'ECB SSM',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'Monthly SREP Submission',
    jurisdiction: 'EU',
    authorityLevel: 'MACROPRUDENTIAL',
    influenceWeight: 90,
    statutoryMandate:
      'Internal Model Approvals & SREP AI Counterparty Concentration Audits',
    primaryFramework: 'Basel III/IV & SREP',
    enforcementMechanism:
      'Pillar 2 capital buffer add-ons for systemic algorithmic contagion',
    activeControlsCount: 52,
    mandates: [
      {
        id: 'm-ecb-srep',
        articleRef: 'SSM-SREP §7.3',
        title: 'Algorithmic Concentration Buffers',
        requirement:
          'Caps correlated single-foundation-model reliance across Eurozone systemic clearing members.',
        controlDomain: 'CD-07 · Concentration Caps',
        compliancePct: 96.8,
        auditCadence: 'Monthly',
      },
    ],
  },
  {
    id: 'fed-board',
    name: 'Federal Reserve Board of Governors',
    acronym: 'Federal Reserve',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'Bi-Weekly Validation & SR 26-2 Review',
    jurisdiction: 'US',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 98,
    statutoryMandate:
      'SR 11-7 Model Risk Management & SR 26-2 Generative AI Supervisory Standards',
    primaryFramework: 'Fed SR 11-7 / SR 26-2',
    enforcementMechanism:
      'Cease-and-desist orders, formal enforcement actions, capital deductions',
    activeControlsCount: 76,
    mandates: [
      {
        id: 'm-fed-117',
        articleRef: 'SR 11-7 §IV',
        title: 'Conceptual Soundness & Independent Validation',
        requirement:
          'Mandates independent pre-deployment challenger benchmarking and ongoing outcome monitoring.',
        controlDomain: 'CD-03 · Model Validation',
        compliancePct: 98.7,
        auditCadence: 'Per Model Version',
      },
      {
        id: 'm-fed-262',
        articleRef: 'SR 26-2 §II.B',
        title: 'GenAI Prompt & RAG Hallucination Containment',
        requirement:
          'Requires grounded citation provenance and RAG injection stress-testing for credit/advisory pipelines.',
        controlDomain: 'CD-08 · RAG Fidelity',
        compliancePct: 97.9,
        auditCadence: 'Continuous',
      },
    ],
  },
  {
    id: 'sec-finra',
    name: 'U.S. Securities & Exchange Commission',
    acronym: 'US SEC',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'Real-Time WORM Hash Anchoring',
    jurisdiction: 'US',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 94,
    statutoryMandate:
      'SEC Rule 17a-4(f) Non-Erasable Storage & Predictive Data Analytics Safeguards',
    primaryFramework: 'SEC Rule 17a-4',
    enforcementMechanism:
      'Trading suspensions, civil monetary penalties, registration revocation',
    activeControlsCount: 48,
    mandates: [
      {
        id: 'm-sec-17a4',
        articleRef: '17 CFR §240.17a-4(f)',
        title: 'Audit-Trail WORM Non-Erasable Preservation',
        requirement:
          'Preserves all supervisory prompts, telemetry snapshots, and intervention receipts in tamper-evident WORM ledgers.',
        controlDomain: 'CD-09 · WORM Audit Ledger',
        compliancePct: 100,
        auditCadence: 'Real-time Merkle-DAG',
      },
    ],
  },
  {
    id: 'nist-csrc',
    name: 'National Institute of Standards and Technology',
    acronym: 'NIST',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'OSCAL 1.1.2 Profile Sync',
    jurisdiction: 'US',
    authorityLevel: 'SUPERVISORY_GUIDANCE',
    influenceWeight: 88,
    statutoryMandate:
      'NIST AI RMF 1.0, AI 600-1 GenAI Profile, & Post-Quantum Crypto FIPS 203/204/205',
    primaryFramework: 'NIST AI RMF / FIPS PQC',
    enforcementMechanism:
      'Federal procurement standards and OSCAL 1.1.2 machine-verifiable baselines',
    activeControlsCount: 62,
    mandates: [
      {
        id: 'm-nist-600',
        articleRef: 'AI 600-1 MAP-5.1',
        title: 'GenAI Risk Measurement & OSCAL Diffing',
        requirement:
          'Tracks Δ_OSCAL control drift and confabulation mitigation across agentic prompt templates.',
        controlDomain: 'CD-03 · OSCAL Compliance',
        compliancePct: 98.5,
        auditCadence: 'Daily CI/CD Gate',
      },
      {
        id: 'm-nist-pqc',
        articleRef: 'FIPS 203/204/205',
        title: 'Post-Quantum Key Encapsulation & Signatures',
        requirement:
          'Mandates ML-KEM, ML-DSA, and SLH-DSA cryptographic signatures on regulatory ledger epochs.',
        controlDomain: 'CD-09 · PQC Primitives',
        compliancePct: 99.8,
        auditCadence: 'Continuous',
      },
    ],
  },
  {
    id: 'hkma-ai2',
    name: 'Hong Kong Monetary Authority',
    acronym: 'HKMA',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'Monthly AI² Attestation',
    jurisdiction: 'APAC',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 86,
    statutoryMandate:
      'Fintech 2030 AI² Architecture & FEAT Ethical Principles for GenAI in Banking',
    primaryFramework: 'HKMA Fintech 2030',
    enforcementMechanism:
      'Authorized institution statutory audits and mandatory executive attestation',
    activeControlsCount: 44,
    mandates: [
      {
        id: 'm-hkma-ai2',
        articleRef: 'AI² Guideline §3.1',
        title: 'Explainable Agentic Routing & Bias Parity',
        requirement:
          'Enforces demographic fairness parity and dual-control approval on autonomous wealth/credit workflows.',
        controlDomain: 'CD-08 · Fairness & Bias',
        compliancePct: 97.6,
        auditCadence: 'Monthly',
      },
    ],
  },
  {
    id: 'mas-singapore',
    name: 'Monetary Authority of Singapore',
    acronym: 'MAS',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'Quarterly Veritas Toolkit Audit',
    jurisdiction: 'APAC',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 85,
    statutoryMandate:
      'FEAT Principles (Fairness, Ethics, Accountability, Transparency) & 2025 AI Risk Guidelines',
    primaryFramework: 'MAS FEAT / Veritas',
    enforcementMechanism:
      'Supervisory remediation directives and technology risk management notices',
    activeControlsCount: 42,
    mandates: [
      {
        id: 'm-mas-feat',
        articleRef: 'MAS TRM-AI §5.4',
        title: 'Third-Party Model Concentration & Provenance',
        requirement:
          'Continuous fallback routing verification and zero-knowledge fairness attestations.',
        controlDomain: 'CD-06 · Resilience & Fairness',
        compliancePct: 98.1,
        auditCadence: 'Quarterly',
      },
    ],
  },
  {
    id: 'fca-boe',
    name: 'Financial Conduct Authority & Bank of England',
    acronym: 'UK FCA / BoE',
    type: 'REGULATOR',
    engagementTier: 2,
    engagementCadence: 'Bi-Weekly SM&CR Sign-Off',
    jurisdiction: 'GLOBAL',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 87,
    statutoryMandate:
      'Senior Managers & Certification Regime (SM&CR) and Consumer Duty for AI Outcomes',
    primaryFramework: 'FCA SM&CR / Duty',
    enforcementMechanism:
      'Personal statutory liability for designated senior algorithmic oversight executives',
    activeControlsCount: 50,
    mandates: [
      {
        id: 'm-fca-smcr',
        articleRef: 'PRIN 2A / SM&CR',
        title: 'Accountable Executive Outcome Evidence',
        requirement:
          'Binds cryptographic prompt/policy change approvals to named Senior Management Function holders.',
        controlDomain: 'CD-02 · Executive Liability',
        compliancePct: 99.0,
        auditCadence: 'Per Policy Diff',
      },
    ],
  },

  // Tier 3: GIEN Operational Governance & Enforcement Mesh Nodes
  {
    id: 'gien-omni-sentinel',
    name: 'Omni-Sentinel Governance Mesh v4.0 Core',
    acronym: 'Omni-Sentinel Core',
    type: 'GIEN_ENTITY',
    engagementTier: 3,
    engagementCadence: 'Sub-Millisecond Runtime Gate',
    jurisdiction: 'PLANETARY_MESH',
    authorityLevel: 'TREATY_INVARIANT',
    influenceWeight: 97,
    statutoryMandate:
      'Real-time TLA+ Constitutional Invariants & StaR-MoE Systemic Risk Circuit Breakers',
    primaryFramework: 'CFE-1.0 Treaty',
    enforcementMechanism:
      'Deterministic cluster containment and OPA-Rego execution gating',
    activeControlsCount: 125,
    mandates: [
      {
        id: 'm-sent-01',
        articleRef: 'GIEN-CD-01..10',
        title: 'StaR-MoE & Supervisory Digital Twin Guardrails',
        requirement:
          'Caps active Mixture-of-Experts routing entropy and triggers containment whenever S_sys exceeds 0.65.',
        controlDomain: 'CD-01 · Runtime Containment',
        compliancePct: 99.7,
        auditCadence: 'Continuous',
      },
    ],
  },
  {
    id: 'gien-validation-board',
    name: 'Independent Model Validation & Red-Team Node',
    acronym: 'Model Validation Node',
    type: 'GIEN_ENTITY',
    engagementTier: 3,
    engagementCadence: 'Continuous Challenger Benchmarking',
    jurisdiction: 'PLANETARY_MESH',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 89,
    statutoryMandate:
      'SR 11-7 / SR 26-2 Conceptual Soundness & RAG Adversarial Stress Verification',
    primaryFramework: 'Fed SR 11-7 / AI 600-1',
    enforcementMechanism:
      'Zero-allow weight promotion gating and zkML fairness proof generation',
    activeControlsCount: 94,
    mandates: [
      {
        id: 'm-val-01',
        articleRef: 'ZK-FAIR-02',
        title: 'zk-SNARK / SnarkPack Compliance Proofs',
        requirement:
          'Publishes verifiable zero-knowledge proofs of demographic parity and hallucination ceilings without exposing weights.',
        controlDomain: 'CD-03 · zkML Attestation',
        compliancePct: 98.4,
        auditCadence: 'Hourly Epoch',
      },
    ],
  },
  {
    id: 'gien-rtee-mesh',
    name: 'Confidential Compute & RTEE Attestation Mesh',
    acronym: 'RTEE / vTPM Mesh',
    type: 'GIEN_ENTITY',
    engagementTier: 3,
    engagementCadence: 'Remote Hardware Quote Every 60s',
    jurisdiction: 'PLANETARY_MESH',
    authorityLevel: 'STATUTORY_BINDING',
    influenceWeight: 93,
    statutoryMandate:
      'Hardware Root-of-Trust (SEV-SNP / TDX) & GIEN-ZTAI-02 Vulnerability Remediation',
    primaryFramework: 'DORA Art. 9 / NIS2',
    enforcementMechanism:
      'Remote vTPM hardware measurements and Kubernetes zero-trust pod quarantine',
    activeControlsCount: 88,
    mandates: [
      {
        id: 'm-rtee-02',
        articleRef: 'GIEN-ZTAI-02',
        title: 'Enclave Side-Channel & Pod Quarantine',
        requirement:
          'Enforces patched RTEE microcode density ≥ 99.8% across Kubernetes AI inference nodes.',
        controlDomain: 'CD-05 · Hardware Trust',
        compliancePct: 99.8,
        auditCadence: 'Every 60s',
      },
    ],
  },
  {
    id: 'gien-pqc-worm',
    name: 'Post-Quantum Merkle-DAG WORM Audit Ledger',
    acronym: 'PQC WORM Ledger',
    type: 'GIEN_ENTITY',
    engagementTier: 3,
    engagementCadence: 'Immutable Write-Once Stream',
    jurisdiction: 'PLANETARY_MESH',
    authorityLevel: 'TREATY_INVARIANT',
    influenceWeight: 95,
    statutoryMandate:
      'NIST FIPS 203/204/205 Dual ML-DSA-87 & SLH-DSA Non-Rewriteable Audit Receipts',
    primaryFramework: 'SEC Rule 17a-4 / PQC',
    enforcementMechanism:
      'Immutable forward-secure cryptographic anchoring across distributed consensus nodes',
    activeControlsCount: 110,
    mandates: [
      {
        id: 'm-worm-01',
        articleRef: 'PQC-DAG-204',
        title: 'Dual Post-Quantum Ledger Attestation',
        requirement:
          'Co-signs every daily 09:00 UTC supervisory briefing and intervention hash with ML-DSA-87 and SLH-DSA.',
        controlDomain: 'CD-09 · Merkle-DAG WORM',
        compliancePct: 100,
        auditCadence: 'Continuous',
      },
    ],
  },
];

const STAKEHOLDER_LINKS: StakeholderLink[] = [
  { source: 'gien-supervisory-college', target: 'eu-ai-office', relationType: 'STATUTORY_OVERSIGHT', strength: 0.9 },
  { source: 'gien-supervisory-college', target: 'fed-board', relationType: 'CIRCUIT_BREAKER_AUTH', strength: 0.95 },
  { source: 'gien-supervisory-college', target: 'fca-boe', relationType: 'SUPERVISORY_REPORTING', strength: 0.85 },
  { source: 'bis-bcbs', target: 'ecb-ssm', relationType: 'STATUTORY_OVERSIGHT', strength: 0.9 },
  { source: 'bis-bcbs', target: 'fed-board', relationType: 'SUPERVISORY_REPORTING', strength: 0.88 },
  { source: 'bis-bcbs', target: 'mas-singapore', relationType: 'SUPERVISORY_REPORTING', strength: 0.82 },
  { source: 'eu-ai-office', target: 'gien-omni-sentinel', relationType: 'CIRCUIT_BREAKER_AUTH', strength: 0.88 },
  { source: 'eba-esma', target: 'gien-rtee-mesh', relationType: 'STATUTORY_OVERSIGHT', strength: 0.95 },
  { source: 'ecb-ssm', target: 'gien-omni-sentinel', relationType: 'SUPERVISORY_REPORTING', strength: 0.85 },
  { source: 'fed-board', target: 'gien-validation-board', relationType: 'STATUTORY_OVERSIGHT', strength: 0.95 },
  { source: 'sec-finra', target: 'gien-pqc-worm', relationType: 'CRYPTOGRAPHIC_AUDIT', strength: 0.98 },
  { source: 'nist-csrc', target: 'gien-pqc-worm', relationType: 'CRYPTOGRAPHIC_AUDIT', strength: 0.9 },
  { source: 'hkma-ai2', target: 'gien-validation-board', relationType: 'SUPERVISORY_REPORTING', strength: 0.82 },
  { source: 'mas-singapore', target: 'gien-validation-board', relationType: 'STATUTORY_OVERSIGHT', strength: 0.84 },
  { source: 'fca-boe', target: 'gien-omni-sentinel', relationType: 'STATUTORY_OVERSIGHT', strength: 0.86 },
  { source: 'gien-omni-sentinel', target: 'gien-rtee-mesh', relationType: 'CIRCUIT_BREAKER_AUTH', strength: 0.9 },
  { source: 'gien-omni-sentinel', target: 'gien-pqc-worm', relationType: 'CRYPTOGRAPHIC_AUDIT', strength: 0.95 },
];

export const StakeholderInfluenceMap: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [layoutMode, setLayoutMode] = useState<'HIERARCHICAL' | 'FORCE'>('HIERARCHICAL');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<'ALL' | JurisdictionCategory>('ALL');
  const [selectedAuthority, setSelectedAuthority] = useState<'ALL' | AuthorityLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeNode, setActiveNode] = useState<StakeholderNode | null>(STAKEHOLDER_NODES[0]);
  const [selectedMandateId, setSelectedMandateId] = useState<string>(
    STAKEHOLDER_NODES[0].mandates[0]?.id || ''
  );

  const handleSelectNode = (node: StakeholderNode) => {
    setActiveNode(node);
    setSelectedMandateId(node.mandates[0]?.id || '');
  };

  const getJurisdictionColor = (j: JurisdictionCategory): string => {
    switch (j) {
      case 'EU':
        return '#3b82f6';
      case 'US':
        return '#ef4444';
      case 'APAC':
        return '#10b981';
      case 'GLOBAL':
        return '#f59e0b';
      case 'PLANETARY_MESH':
        return '#8b5cf6';
      default:
        return '#64748b';
    }
  };

  const getAuthorityLabel = (auth: AuthorityLevel) => {
    switch (auth) {
      case 'STATUTORY_BINDING':
        return { label: 'Statutory Binding', color: 'text-rose-300 border-rose-800/80 bg-rose-950/60' };
      case 'MACROPRUDENTIAL':
        return { label: 'Macroprudential', color: 'text-amber-300 border-amber-800/80 bg-amber-950/60' };
      case 'SUPERVISORY_GUIDANCE':
        return { label: 'Supervisory Guidance', color: 'text-sky-300 border-sky-800/80 bg-sky-950/60' };
      case 'TREATY_INVARIANT':
        return { label: 'Treaty Invariant', color: 'text-violet-300 border-violet-800/80 bg-violet-950/60' };
    }
  };

  const filteredNodes = useMemo(() => {
    return STAKEHOLDER_NODES.filter((node) => {
      if (selectedJurisdiction !== 'ALL' && node.jurisdiction !== selectedJurisdiction) return false;
      if (selectedAuthority !== 'ALL' && node.authorityLevel !== selectedAuthority) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          node.name.toLowerCase().includes(q) ||
          node.acronym.toLowerCase().includes(q) ||
          node.primaryFramework.toLowerCase().includes(q) ||
          node.mandates.some(
            (m) =>
              m.articleRef.toLowerCase().includes(q) ||
              m.title.toLowerCase().includes(q)
          )
        );
      }
      return true;
    });
  }, [selectedJurisdiction, selectedAuthority, searchQuery]);

  const filteredNodeIds = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes]);

  const filteredLinks = useMemo(() => {
    return STAKEHOLDER_LINKS.filter((l) => {
      const srcId = typeof l.source === 'object' ? l.source.id : l.source;
      const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
      return filteredNodeIds.has(srcId) && filteredNodeIds.has(tgtId);
    });
  }, [filteredNodeIds]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = 880;
    const height = 520;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('preserveAspectRatio', 'xMidYMid meet');

    const defs = svg.append('defs');
    ['STATUTORY_OVERSIGHT', 'CRYPTOGRAPHIC_AUDIT', 'CIRCUIT_BREAKER_AUTH', 'SUPERVISORY_REPORTING'].forEach(
      (rel) => {
        defs
          .append('marker')
          .attr('id', `arrow-${rel}`)
          .attr('viewBox', '0 -5 10 10')
          .attr('refX', 22)
          .attr('refY', 0)
          .attr('markerWidth', 5)
          .attr('markerHeight', 5)
          .attr('orient', 'auto')
          .append('path')
          .attr('d', 'M0,-5L10,0L0,5')
          .attr(
            'fill',
            rel === 'CIRCUIT_BREAKER_AUTH'
              ? '#f43f5e'
              : rel === 'CRYPTOGRAPHIC_AUDIT'
              ? '#38bdf8'
              : rel === 'SUPERVISORY_REPORTING'
              ? '#f59e0b'
              : '#818cf8'
          );
      }
    );

    const g = svg.append('g').attr('class', 'chart-group');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.65, 2.2])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    svg.call(zoom);

    const tierYCenters: Record<1 | 2 | 3, number> = {
      1: 90,
      2: 260,
      3: 430,
    };

    if (layoutMode === 'HIERARCHICAL') {
      const strata = [
        { tier: 1, yTop: 18, yBot: 162, label: 'LEVEL 1 · TREATY & APEX MACROPRUDENTIAL AUTHORITY' },
        { tier: 2, yTop: 178, yBot: 342, label: 'LEVEL 2 · STATUTORY & JURISDICTIONAL REGULATORS' },
        { tier: 3, yTop: 358, yBot: 502, label: 'LEVEL 3 · GIEN EXECUTION, ENCLAVE & WORM NODES' },
      ];

      strata.forEach((s) => {
        g.append('rect')
          .attr('x', 16)
          .attr('y', s.yTop)
          .attr('width', width - 32)
          .attr('height', s.yBot - s.yTop)
          .attr('rx', 10)
          .attr('fill', '#0f172a')
          .attr('fill-opacity', 0.45)
          .attr('stroke', '#1e293b')
          .attr('stroke-width', 1);

        g.append('text')
          .attr('x', 28)
          .attr('y', s.yTop + 18)
          .attr('fill', '#64748b')
          .attr('font-size', '10px')
          .attr('font-family', 'ui-monospace, SFMono-Regular, monospace')
          .attr('font-weight', '700')
          .text(s.label);
      });

      // Deterministic horizontal positions within each tier
      const nodesByTier: Record<1 | 2 | 3, StakeholderNode[]> = { 1: [], 2: [], 3: [] };
      const simNodes: StakeholderNode[] = filteredNodes.map((d) => {
        const copy = { ...d };
        nodesByTier[copy.engagementTier].push(copy);
        return copy;
      });

      ([1, 2, 3] as const).forEach((tier) => {
        const list = nodesByTier[tier];
        const usableW = width - 120;
        const step = list.length > 0 ? usableW / (list.length + 1) : usableW;
        list.forEach((n, idx) => {
          n.x = 60 + step * (idx + 1);
          n.y = tierYCenters[tier] + (tier === 2 && list.length > 5 && idx % 2 === 1 ? 26 : 0);
        });
      });

      const nodeMap = new Map(simNodes.map((n) => [n.id, n]));
      const resolvedLinks = filteredLinks
        .map((l) => {
          const srcId = typeof l.source === 'object' ? l.source.id : l.source;
          const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
          const s = nodeMap.get(srcId);
          const t = nodeMap.get(tgtId);
          return s && t ? { ...l, sourceNode: s, targetNode: t } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const linkCurve = d3
        .linkVertical<typeof resolvedLinks[number], { x: number; y: number }>()
        .source((d) => ({ x: d.sourceNode.x || 0, y: d.sourceNode.y || 0 }))
        .target((d) => ({ x: d.targetNode.x || 0, y: d.targetNode.y || 0 }))
        .x((p) => p.x)
        .y((p) => p.y);

      g.append('g')
        .selectAll('path')
        .data(resolvedLinks)
        .enter()
        .append('path')
        .attr('d', (d) => linkCurve(d) || '')
        .attr('fill', 'none')
        .attr('stroke', (d) => {
          if (d.relationType === 'CIRCUIT_BREAKER_AUTH') return '#f43f5e';
          if (d.relationType === 'CRYPTOGRAPHIC_AUDIT') return '#38bdf8';
          if (d.relationType === 'SUPERVISORY_REPORTING') return '#f59e0b';
          return '#6366f1';
        })
        .attr('stroke-opacity', (d) =>
          activeNode && (d.sourceNode.id === activeNode.id || d.targetNode.id === activeNode.id)
            ? 0.95
            : 0.42
        )
        .attr('stroke-width', (d) =>
          activeNode && (d.sourceNode.id === activeNode.id || d.targetNode.id === activeNode.id)
            ? 2.6
            : d.strength * 1.8
        )
        .attr('stroke-dasharray', (d) => (d.relationType === 'SUPERVISORY_REPORTING' ? '4 3' : 'none'))
        .attr('marker-end', (d) => `url(#arrow-${d.relationType})`);

      const node = g
        .append('g')
        .selectAll('g')
        .data(simNodes)
        .enter()
        .append('g')
        .attr('transform', (d) => `translate(${d.x || 0}, ${d.y || 0})`)
        .attr('cursor', 'pointer')
        .on('click', (_event, d) => {
          const found = STAKEHOLDER_NODES.find((item) => item.id === d.id);
          if (found) handleSelectNode(found);
        });

      node
        .filter((d) => activeNode?.id === d.id)
        .append('circle')
        .attr('r', (d) => 19 + (d.influenceWeight / 100) * 6)
        .attr('fill', 'none')
        .attr('stroke', '#22d3ee')
        .attr('stroke-width', 2);

      node
        .append('circle')
        .attr('r', (d) => 12 + (d.influenceWeight / 100) * 6)
        .attr('fill', (d) => (d.type === 'GIEN_ENTITY' ? '#1e1b4b' : '#0f172a'))
        .attr('stroke', (d) => getJurisdictionColor(d.jurisdiction))
        .attr('stroke-width', 2.4);

      node
        .append('circle')
        .attr('r', 4)
        .attr('fill', (d) => (d.type === 'GIEN_ENTITY' ? '#a855f7' : getJurisdictionColor(d.jurisdiction)));

      node
        .append('text')
        .text((d) => d.acronym)
        .attr('x', 0)
        .attr('y', 27)
        .attr('text-anchor', 'middle')
        .attr('fill', '#e2e8f0')
        .attr('font-size', '10px')
        .attr('font-weight', '700')
        .attr('font-family', 'ui-monospace, SFMono-Regular, monospace');

      return;
    }

    // Force-Directed Network Layout (optional toggle)
    const simNodes: StakeholderNode[] = filteredNodes.map((d) => ({ ...d }));
    const simLinks: StakeholderLink[] = filteredLinks.map((d) => ({ ...d }));

    const simulation = d3
      .forceSimulation<StakeholderNode>(simNodes)
      .force(
        'link',
        d3
          .forceLink<StakeholderNode, StakeholderLink>(simLinks)
          .id((d) => d.id)
          .distance((d) => (d.relationType === 'CIRCUIT_BREAKER_AUTH' ? 110 : 140))
      )
      .force('charge', d3.forceManyBody().strength(-360))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('y', d3.forceY<StakeholderNode>((d) => tierYCenters[d.engagementTier]).strength(0.35))
      .force('collision', d3.forceCollide().radius(36));

    const link = g
      .append('g')
      .selectAll('line')
      .data(simLinks)
      .enter()
      .append('line')
      .attr('stroke', (d) => {
        if (d.relationType === 'CIRCUIT_BREAKER_AUTH') return '#f43f5e';
        if (d.relationType === 'CRYPTOGRAPHIC_AUDIT') return '#38bdf8';
        if (d.relationType === 'SUPERVISORY_REPORTING') return '#f59e0b';
        return '#6366f1';
      })
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', (d) => d.strength * 2)
      .attr('stroke-dasharray', (d) => (d.relationType === 'SUPERVISORY_REPORTING' ? '4 3' : 'none'))
      .attr('marker-end', (d) => `url(#arrow-${d.relationType})`);

    const node = g
      .append('g')
      .selectAll('g')
      .data(simNodes)
      .enter()
      .append('g')
      .attr('cursor', 'pointer')
      .on('click', (_event, d) => {
        const found = STAKEHOLDER_NODES.find((item) => item.id === d.id);
        if (found) handleSelectNode(found);
      });

    node
      .append('circle')
      .attr('r', (d) => 12 + (d.influenceWeight / 100) * 6)
      .attr('fill', (d) => (d.type === 'GIEN_ENTITY' ? '#1e1b4b' : '#0f172a'))
      .attr('stroke', (d) => getJurisdictionColor(d.jurisdiction))
      .attr('stroke-width', 2.4);

    node
      .append('circle')
      .attr('r', 4)
      .attr('fill', (d) => (d.type === 'GIEN_ENTITY' ? '#a855f7' : getJurisdictionColor(d.jurisdiction)));

    node
      .append('text')
      .text((d) => d.acronym)
      .attr('x', 0)
      .attr('y', 25)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .attr('font-family', 'ui-monospace, SFMono-Regular, monospace');

    const drag = d3
      .drag<SVGGElement, StakeholderNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    node.call(drag);

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [filteredNodes, filteredLinks, layoutMode, activeNode]);

  const activeMandate = useMemo(() => {
    if (!activeNode || activeNode.mandates.length === 0) return null;
    return activeNode.mandates.find((m) => m.id === selectedMandateId) || activeNode.mandates[0];
  }, [activeNode, selectedMandateId]);

  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-4 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-800 text-indigo-400 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
              Regulatory Stakeholder &amp; GIEN Hierarchical Influence Map
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              D3.js hierarchical engagement model linking treaty bodies, statutory regulators, and GIEN governance nodes with interactive mandate drill-down.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-950 border border-slate-800 p-0.5 rounded-lg text-xs font-mono">
            <button
              type="button"
              onClick={() => setLayoutMode('HIERARCHICAL')}
              className={`px-2.5 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                layoutMode === 'HIERARCHICAL'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Hierarchical Tiers</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('FORCE')}
              className={`px-2.5 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                layoutMode === 'FORCE'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Force Mesh</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search body or statute..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-52"
            />
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-mono text-slate-400 mr-1">Jurisdiction:</span>
          {(['ALL', 'EU', 'US', 'APAC', 'GLOBAL', 'PLANETARY_MESH'] as const).map((jur) => (
            <button
              key={jur}
              type="button"
              onClick={() => setSelectedJurisdiction(jur)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedJurisdiction === jur
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {jur === 'PLANETARY_MESH' ? 'GIEN Mesh' : jur}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-mono text-slate-400 mr-1">Authority:</span>
          {(
            [
              'ALL',
              'STATUTORY_BINDING',
              'MACROPRUDENTIAL',
              'SUPERVISORY_GUIDANCE',
              'TREATY_INVARIANT',
            ] as const
          ).map((auth) => (
            <button
              key={auth}
              type="button"
              onClick={() => setSelectedAuthority(auth)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedAuthority === auth
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {auth === 'STATUTORY_BINDING'
                ? 'Statutory'
                : auth === 'MACROPRUDENTIAL'
                ? 'Macroprudential'
                : auth === 'SUPERVISORY_GUIDANCE'
                ? 'Guidance'
                : auth === 'TREATY_INVARIANT'
                ? 'Treaty'
                : 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: D3 SVG Graph + Jurisdiction Mandate Drill-Down Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          ref={containerRef}
          className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 relative overflow-hidden flex items-center justify-center min-h-[500px]"
        >
          <svg ref={svgRef} className="w-full h-full select-none" />

          <div className="absolute bottom-3 left-3 bg-slate-900/95 border border-slate-800 p-2.5 rounded-lg text-[10px] font-mono space-y-1">
            <span className="text-slate-400 uppercase font-bold block mb-1">
              Engagement Edges
            </span>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-4 h-0.5 bg-indigo-500 block" />
              <span>Statutory Oversight</span>
            </div>
            <div className="flex items-center gap-2 text-rose-300">
              <span className="w-4 h-0.5 bg-rose-500 block" />
              <span>Circuit-Breaker Quorum</span>
            </div>
            <div className="flex items-center gap-2 text-sky-300">
              <span className="w-4 h-0.5 bg-sky-500 block" />
              <span>Cryptographic WORM Audit</span>
            </div>
            <div className="flex items-center gap-2 text-amber-300">
              <span className="w-4 h-0.5 border-b border-amber-500 border-dashed block" />
              <span>Supervisory Reporting</span>
            </div>
          </div>
        </div>

        {/* Interactive Jurisdiction Mandate Drill-Down Panel */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-4 flex flex-col justify-between gap-4">
          {activeNode ? (
            <div className="space-y-3.5">
              {/* Node Header */}
              <div className="border-b border-slate-800 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                  <span>
                    Tier {activeNode.engagementTier} · {activeNode.jurisdiction} ·{' '}
                    {activeNode.type === 'GIEN_ENTITY' ? 'GIEN Mesh Node' : 'Regulator'}
                  </span>
                  <span className="text-cyan-400">{activeNode.engagementCadence}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-100 mt-1">{activeNode.name}</h4>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
                  <span>{getAuthorityLabel(activeNode.authorityLevel).label}</span>
                  <span aria-hidden="true">·</span>
                  <span>Weight: {activeNode.influenceWeight}/100</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeNode.activeControlsCount} Controls</span>
                </div>
              </div>

              {/* Overview & Enforcement */}
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[11px] font-mono text-slate-500 block mb-0.5">
                    Primary Mandate ({activeNode.primaryFramework}):
                  </span>
                  <p className="text-slate-200 leading-relaxed">{activeNode.statutoryMandate}</p>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-slate-500 block mb-0.5">
                    Enforcement &amp; Escalation Mechanism:
                  </span>
                  <p className="text-indigo-300 leading-relaxed">{activeNode.enforcementMechanism}</p>
                </div>
              </div>

              {/* Mandate Articles Interactive Drill-Down */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Jurisdiction Mandate Drill-Down ({activeNode.mandates.length})</span>
                  </span>
                  <span>Click clause to inspect</span>
                </div>

                <div className="space-y-1.5">
                  {activeNode.mandates.map((m) => {
                    const isSelected = activeMandate?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMandateId(m.id)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 border-cyan-600/80 text-slate-100'
                            : 'bg-slate-900/40 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                          <span className="text-cyan-400 font-bold flex items-center gap-1">
                            <ChevronRight className="w-3 h-3" />
                            {m.articleRef}
                          </span>
                          <span className="text-emerald-400 tabular-nums font-bold">
                            {m.compliancePct}% Aligned
                          </span>
                        </div>
                        <div className="font-semibold mt-0.5">{m.title}</div>
                      </button>
                    );
                  })}
                </div>

                {activeMandate && (
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                      <span className="text-cyan-300 font-bold">{activeMandate.controlDomain}</span>
                      <span>Audit: {activeMandate.auditCadence}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{activeMandate.requirement}</p>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified in OSCAL 1.1.2 &amp; OPA-Rego Matrix</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              Click any node in the map to drill down into specific jurisdiction mandates.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
