export interface RegulatoryAcronymDefinition {
  id: string;
  acronym: string;
  fullName: string;
  jurisdiction: string;
  issuingAuthority: string;
  category: 'AI_GOVERNANCE' | 'FINANCIAL_PRUDENTIAL' | 'CYBER_RESILIENCE' | 'TREATY_CONSTITUTIONAL';
  conciseExplanation: string;
  keyMandates: string[];
  gienEnforcementSummary: string;
  oscalProfileId: string;
}

export const REGULATORY_DICTIONARY: Record<string, RegulatoryAcronymDefinition> = {
  'eu-ai-act': {
    id: 'eu-ai-act',
    acronym: 'EU AI Act',
    fullName: 'European Union Artificial Intelligence Act (Regulation (EU) 2024/1689)',
    jurisdiction: 'European Union',
    issuingAuthority: 'European Parliament, Council of the EU & European AI Office',
    category: 'AI_GOVERNANCE',
    conciseExplanation:
      'Comprehensive risk-based EU regulation establishing mandatory conformity assessments, Annex IV technical documentation, Article 14 human oversight, and systemic-risk obligations for High-Risk AI and General-Purpose AI (GPAI) models.',
    keyMandates: ['Art. 9 Risk Management', 'Art. 14 Human Oversight', 'Art. 15 Cybersecurity', 'Annex IV Technical Dossier'],
    gienEnforcementSummary:
      'Enforced via CD-01 FIDO2 Level-3 hardware kill-switches (8.4ms trip), StaR-MoE routing telemetry, and automated Annex IV OSCAL 1.1.2 dossier compilation.',
    oscalProfileId: 'oscal-profile-eu-ai-2024-1689'
  },
  'nist-ai-rmf': {
    id: 'nist-ai-rmf',
    acronym: 'NIST AI RMF',
    fullName: 'NIST Artificial Intelligence Risk Management Framework 1.0',
    jurisdiction: 'United States',
    issuingAuthority: 'National Institute of Standards and Technology (U.S. Dept. of Commerce)',
    category: 'AI_GOVERNANCE',
    conciseExplanation:
      'Lifecycle framework organizing AI trustworthiness across four core operational functions—GOVERN, MAP, MEASURE, and MANAGE—to bound socio-technical and systemic model risk.',
    keyMandates: ['GOVERN 1.1 Accountability', 'MAP 2.3 Context Bounds', 'MEASURE 2.5 Drift Tracking', 'MANAGE 4.1 Incident Containment'],
    gienEnforcementSummary:
      'Mapped across 72 machine-readable OPA-Rego assertions with continuous Wasserstein-1 semantic drift (Δ_drift ≤ 0.0500) telemetry.',
    oscalProfileId: 'oscal-profile-nist-ai-rmf-1.0'
  },
  'nist-ai-600': {
    id: 'nist-ai-600',
    acronym: 'NIST AI 600-1',
    fullName: 'NIST AI 600-1 Generative Artificial Intelligence Profile',
    jurisdiction: 'United States',
    issuingAuthority: 'National Institute of Standards and Technology (US AISI)',
    category: 'AI_GOVERNANCE',
    conciseExplanation:
      'Companion profile to NIST AI RMF 1.0 defining concrete controls for generative and foundation models, including confabulation suppression, adversarial prompt injection defense, and cryptographic provenance.',
    keyMandates: ['Adversarial Jailbreak Filtering', 'CBRN & Capability Bounding', 'Cryptographic Content Provenance'],
    gienEnforcementSummary:
      'Validated daily via Supervisory Digital Twin Panel 14 (500,000 synthetic adversarial jailbreak prompts/sec with 99.9997% containment).',
    oscalProfileId: 'oscal-profile-nist-ai-600-1'
  },
  'iso-42001': {
    id: 'iso-42001',
    acronym: 'ISO/IEC 42001',
    fullName: 'ISO/IEC 42001:2023 Artificial Intelligence Management System (AIMS)',
    jurisdiction: 'International',
    issuingAuthority: 'ISO / IEC Joint Technical Committee JTC 1/SC 42',
    category: 'AI_GOVERNANCE',
    conciseExplanation:
      'First certifiable international management system standard for AI, mandating auditable AI governance policies, impact assessments, supplier lineage (AI-BOM), and continuous improvement cycles.',
    keyMandates: ['Clause 6.1 AI Risk Assessment', 'Clause 8.2 AI Impact Analysis', 'Annex A Control Objectives'],
    gienEnforcementSummary:
      'Continuously audited via WORM Merkle-DAG lifecycle traces and cryptographic AI-BOM weight hashes.',
    oscalProfileId: 'oscal-profile-iso-42001-2023'
  },
  'basel-iii-iv': {
    id: 'basel-iii-iv',
    acronym: 'Basel III/IV',
    fullName: 'Basel III / Basel IV Prudential Framework (BCBS Pillar 1, 2 & FRTB)',
    jurisdiction: 'BCBS / Global',
    issuingAuthority: 'Basel Committee on Banking Supervision (Bank for International Settlements)',
    category: 'FINANCIAL_PRUDENTIAL',
    conciseExplanation:
      'Global banking accord governing capital adequacy, Liquidity Coverage Ratio (LCR), Fundamental Review of the Trading Book (FRTB), and Pillar 2 ICAAP capital surcharges for systemic operational and model risk.',
    keyMandates: ['Pillar 2 ICAAP Model Buffers', 'LCR ≥ 100% Under Shock', 'SA-CCR Counterparty Netting'],
    gienEnforcementSummary:
      'Monitored via S_sys (0.0412) and C-SRI (0.0315) coupling telemetry and stress-tested in Panel 13 (€180B liquidity shock maintaining 142% LCR).',
    oscalProfileId: 'oscal-profile-bcbs-basel-iv'
  },
  'fed-sr-11-7': {
    id: 'fed-sr-11-7',
    acronym: 'SR 11-7',
    fullName: 'Federal Reserve & OCC Supervisory Letter SR 11-7 (OCC 2011-12): Guidance on Model Risk Management',
    jurisdiction: 'United States',
    issuingAuthority: 'Board of Governors of the Federal Reserve System & OCC',
    category: 'FINANCIAL_PRUDENTIAL',
    conciseExplanation:
      'Foundational U.S. banking supervisory standard requiring rigorous evaluation of conceptual soundness, independent model validation, outcomes analysis (backtesting), and ongoing drift monitoring.',
    keyMandates: ['Section III Conceptual Soundness', 'Independent Effective Challenge', 'Ongoing Drift & Backtesting'],
    gienEnforcementSummary:
      'Enforced through zkML Groth16/Halo2 inference proofs (`vkFMv3`) and automated Wasserstein-1 drift circuit breakers.',
    oscalProfileId: 'oscal-profile-fed-sr-11-7'
  },
  'fed-sr-26-2': {
    id: 'fed-sr-26-2',
    acronym: 'SR 26-2',
    fullName: 'Federal Reserve Supervisory Letter SR 26-2: Prudential Containment of Autonomous AI & High-Frequency Agentic Systems',
    jurisdiction: 'United States',
    issuingAuthority: 'Federal Reserve System Financial Stability Oversight Division',
    category: 'FINANCIAL_PRUDENTIAL',
    conciseExplanation:
      'Next-generation supervisory directive mandating sub-second circuit breakers, pairwise Jacobian contagion caps, and deterministic replay bundles for autonomous multi-agent financial execution engines.',
    keyMandates: ['Sub-Second Agent Dampeners', 'Cross-G-SIFI Correlation Caps', 'Deterministic Replay Audits'],
    gienEnforcementSummary:
      'Enforced via CD-05 & CD-07 Intervention Proof Verifier smart contracts and 100Hz Jacobian correlation monitoring.',
    oscalProfileId: 'oscal-profile-fed-sr-26-2'
  },
  dora: {
    id: 'dora',
    acronym: 'DORA',
    fullName: 'Digital Operational Resilience Act (Regulation (EU) 2022/2554)',
    jurisdiction: 'European Union',
    issuingAuthority: 'European Supervisory Authorities (EBA, ESMA, EIOPA)',
    category: 'CYBER_RESILIENCE',
    conciseExplanation:
      'Binding EU regulation establishing uniform ICT risk management, 2-hour major cyber incident reporting, Threat-Led Penetration Testing (TLPT), and oversight of critical ICT third-party AI/cloud providers.',
    keyMandates: ['Art. 9 Protection & Prevention', 'Art. 19 Incident Reporting', 'Art. 26 TLPT Resilience Testing'],
    gienEnforcementSummary:
      'Enforced via RTEE hardware attestation (AMD SEV-SNP / Intel TDX / NVIDIA H100 CC) and active GIEN-ZTAI-02 microcode remediation (89% complete).',
    oscalProfileId: 'oscal-profile-eu-dora-2554'
  },
  nis2: {
    id: 'nis2',
    acronym: 'NIS2',
    fullName: 'Network and Information Security Directive 2 (Directive (EU) 2022/2555)',
    jurisdiction: 'European Union',
    issuingAuthority: 'European Union Agency for Cybersecurity (ENISA) & EU Member States',
    category: 'CYBER_RESILIENCE',
    conciseExplanation:
      'EU-wide cybersecurity directive mandating supply-chain cryptographic security, zero-trust network segmentation, vulnerability disclosure, and direct executive management liability for critical infrastructure.',
    keyMandates: ['Art. 20 Executive Accountability', 'Art. 21 Cyber Risk Measures', 'Art. 23 24h Early Warning'],
    gienEnforcementSummary:
      'Enforced via SPIFFE/SPIRE zero-trust Kubernetes GitOps gating, NIST FIPS 203 ML-KEM-1024 mTLS, and automated CVE patch attestation.',
    oscalProfileId: 'oscal-profile-eu-nis2-2555'
  },
  gdpr: {
    id: 'gdpr',
    acronym: 'GDPR',
    fullName: 'General Data Protection Regulation (Regulation (EU) 2016/679)',
    jurisdiction: 'European Union',
    issuingAuthority: 'European Data Protection Board (EDPB)',
    category: 'AI_GOVERNANCE',
    conciseExplanation:
      'Foundational data protection law governing personal data processing, featuring strict safeguards against solely automated decision-making (Article 22), privacy by design (Article 25), and Data Protection Impact Assessments (Article 35).',
    keyMandates: ['Art. 22 Right to Human Intervention', 'Art. 25 Privacy by Design', 'Art. 35 Mandatory DPIA'],
    gienEnforcementSummary:
      'Enforced via zero-knowledge inference proofs (verifying fairness without exposing raw PII) and cryptographic sovereignty geo-fencing in CD-06.',
    oscalProfileId: 'oscal-profile-eu-gdpr-679'
  },
  'fcra-ecoa': {
    id: 'fcra-ecoa',
    acronym: 'FCRA / ECOA',
    fullName: 'Fair Credit Reporting Act (15 U.S.C. § 1681) & Equal Credit Opportunity Act (Regulation B)',
    jurisdiction: 'United States',
    issuingAuthority: 'CFPB, FTC, and U.S. Federal Banking Agencies',
    category: 'FINANCIAL_PRUDENTIAL',
    conciseExplanation:
      'U.S. statutory mandates prohibiting disparate impact across protected classes in credit underwriting and requiring specific, explainable adverse-action reason codes even for complex black-box AI models.',
    keyMandates: ['Reg B Algorithmic Non-Discrimination', 'Explainable Adverse Action Notices', 'Demographic Parity Testing'],
    gienEnforcementSummary:
      'Verified by Constitutional Invariant CI-007 (demographic parity within ±2.0%) and zk-SNARK counterfactual fairness proofs.',
    oscalProfileId: 'oscal-profile-us-fcra-ecoa'
  },
  'mas-feat': {
    id: 'mas-feat',
    acronym: 'MAS FEAT',
    fullName: 'Monetary Authority of Singapore FEAT Principles & Project MindForge 2025 AI Guidelines',
    jurisdiction: 'Singapore / APAC',
    issuingAuthority: 'Monetary Authority of Singapore (MAS)',
    category: 'FINANCIAL_PRUDENTIAL',
    conciseExplanation:
      'Supervisory framework requiring Fairness, Ethics, Accountability, and Transparency (FEAT) in financial sector AI deployment, supplemented by quantitative systemic model risk stress testing.',
    keyMandates: ['Fairness Justification & Audits', 'Internal & External Accountability', 'Explainability Lineage'],
    gienEnforcementSummary:
      'Integrated into the Singapore MAS Interoperability Hub (`node-ap-singapore`) with real-time fairness parity and audit trail verification.',
    oscalProfileId: 'oscal-profile-sg-mas-feat'
  },
  'fca-smcr': {
    id: 'fca-smcr',
    acronym: 'FCA SMCR / Duty',
    fullName: 'UK FCA Senior Managers & Certification Regime (SMCR) and Consumer Duty',
    jurisdiction: 'United Kingdom',
    issuingAuthority: 'Financial Conduct Authority (FCA) & Prudential Regulation Authority (PRA)',
    category: 'FINANCIAL_PRUDENTIAL',
    conciseExplanation:
      'UK accountability framework requiring named Senior Management Function (SMF) executives to bear personal statutory responsibility for algorithmic systems and foreseeable retail customer harm.',
    keyMandates: ['SMF24 Operational Resilience', 'Statement of Responsibilities (SoR)', 'Consumer Duty Foreseeable Harm'],
    gienEnforcementSummary:
      'Every model deployment and policy modification in GIEN is cryptographically bound to a named operator UID and ML-DSA-65 signature.',
    oscalProfileId: 'oscal-profile-uk-fca-smcr'
  },
  'hkma-fintech': {
    id: 'hkma-fintech',
    acronym: 'HKMA AI²',
    fullName: 'Hong Kong Monetary Authority Fintech 2030 AI² Supervisory Framework',
    jurisdiction: 'Hong Kong',
    issuingAuthority: 'Hong Kong Monetary Authority (HKMA)',
    category: 'FINANCIAL_PRUDENTIAL',
    conciseExplanation:
      'Prudential governance regime for Authorized Institutions deploying Generative AI and autonomous trading agents, requiring sandbox stress verification, board oversight, and third-party concentration controls.',
    keyMandates: ['Three-Lines-of-Defense AI Governance', 'Continuous Red-Teaming', 'Cross-Border Clearing Safeguards'],
    gienEnforcementSummary:
      'Anchored at `node-ap-hk` with continuous Panel 13–15 stress replay verification.',
    oscalProfileId: 'oscal-profile-hk-hkma-ai2'
  },
  'sec-rule-17a4': {
    id: 'sec-rule-17a4',
    acronym: 'SEC 17a-4',
    fullName: 'U.S. SEC Rule 17a-4(f) & FINRA Rule 4511 Electronic Recordkeeping Standard',
    jurisdiction: 'United States',
    issuingAuthority: 'U.S. Securities and Exchange Commission (SEC) & FINRA',
    category: 'CYBER_RESILIENCE',
    conciseExplanation:
      'Strict broker-dealer and clearing mandate requiring all supervisory records, audit trails, and algorithmic decisions to be preserved in non-rewriteable, non-erasable Write-Once-Read-Many (WORM) storage.',
    keyMandates: ['WORM Non-Rewriteable Storage', 'Audit-Trail Time-Stamp Integrity', 'Third-Party Undertakings Verification'],
    gienEnforcementSummary:
      'Satisfied by CD-03 & Constitutional Invariant CI-006 across 846,000+ post-quantum Merkle-DAG WORM blocks.',
    oscalProfileId: 'oscal-profile-us-sec-17a4'
  },
  'icgc-gaso': {
    id: 'icgc-gaso',
    acronym: 'ICGC/GASO',
    fullName: 'Inter-Continental Governance Consortium & Global Algorithmic Safety Organization Accord',
    jurisdiction: 'Planetary',
    issuingAuthority: 'ICGC Planetary Supervisory Council & GASO',
    category: 'TREATY_CONSTITUTIONAL',
    conciseExplanation:
      'Multilateral planetary treaty establishing binding compute thresholds, hardware root-of-trust attestation sharing, and cross-sovereign kill-switch quorum protocols across 48 jurisdictions.',
    keyMandates: ['67% Supermajority Treaty Quorum', 'Mandatory Hardware Enclave Attestation', 'Planetary p(doom) Ceilings'],
    gienEnforcementSummary:
      'Enforced via Protocol SGR-028 daily 08:00 UTC transmissions and zero-knowledge voting quorum smart contracts.',
    oscalProfileId: 'oscal-profile-treaty-icgc-gaso'
  },
  'interstellar-accord': {
    id: 'interstellar-accord',
    acronym: 'Interstellar Accord',
    fullName: 'Interstellar AI Governance Accord (Phase VII–X Non-Terrestrial Charter)',
    jurisdiction: 'Multiversal',
    issuingAuthority: 'Interstellar Supervisory Commission',
    category: 'TREATY_CONSTITUTIONAL',
    conciseExplanation:
      'Long-horizon treaty governing orbital, cis-lunar, and deep-space compute clusters, defining relativistic light-cone consensus buffers and Tri-Beacon Eternal Corpus replication.',
    keyMandates: ['CI-008 Tri-Beacon Redundancy', 'Light-Cone Delay Consensus', 'Autonomous Enclave Federation'],
    gienEnforcementSummary:
      'Verified by Constitutional Invariant CI-008 and Infinity Pillar VII (Eternal Corpus Multiversal Handoff).',
    oscalProfileId: 'oscal-profile-treaty-interstellar'
  },
  'galactic-treaty': {
    id: 'galactic-treaty',
    acronym: 'Galactic Treaty',
    fullName: 'Galactic Treaty Framework on Thermodynamic Compute & Sovereign Continuity',
    jurisdiction: 'Multiversal',
    issuingAuthority: 'Galactic Constitutional Assembly',
    category: 'TREATY_CONSTITUTIONAL',
    conciseExplanation:
      'Supreme civilizational treaty bounding thermodynamic compute dissipation and guaranteeing non-derogable human sovereignty through Phase Ω-GAR (2081–2100+).',
    keyMandates: ['Thermodynamic Compute Quotas', 'Non-Derogable Human Sovereignty', 'GIEN-UNIFIED-CODEX-OMEGA Preservation'],
    gienEnforcementSummary:
      'Hardware-locked via CD-01.3 silicon energy throttling and TLA+ proved theorem `SovereigntyPreserved` (CI-001).',
    oscalProfileId: 'oscal-profile-treaty-galactic'
  },
  'cfe-1': {
    id: 'cfe-1',
    acronym: 'CFE-1.0',
    fullName: 'Constitutional Framework for Emergent Intelligence v1.0',
    jurisdiction: 'GIEN Core',
    issuingAuthority: 'GIEN Constitutional Architecture Council',
    category: 'TREATY_CONSTITUTIONAL',
    conciseExplanation:
      'Formal mathematical constitution encoding 24 TLA+ invariants (`CI-001` through `CI-024`) that govern autonomous capability ceilings, PQC continuity, and emergency safeguard actuation.',
    keyMandates: ['CI-001 Sovereignty Preservation', 'CI-003 Agent Containment', 'CI-004 Systemic Risk Ceiling'],
    gienEnforcementSummary:
      'Model-checked continuously every 60 seconds by Apalache symbolic verifier with 24/24 invariants proved.',
    oscalProfileId: 'oscal-profile-gien-cfe-1.0'
  },
  'protocol-sgr-028': {
    id: 'protocol-sgr-028',
    acronym: 'Protocol SGR-028',
    fullName: 'Supervisory Governance & Reporting Protocol SGR-028',
    jurisdiction: 'GIEN Core',
    issuingAuthority: 'Unified Supervisory Control Plane v3.0',
    category: 'TREATY_CONSTITUTIONAL',
    conciseExplanation:
      'Operational reporting standard defining the synchronized 24-hour evaluation cycle ending 09:00 UTC, dual ML-DSA-87 + SLH-DSA block signatures, and regulator-ready `<title>`, `<abstract>`, `<content>` dossiers.',
    keyMandates: ['08:00 UTC Archive Transmission', 'Dual PQC Merkle Attestation', 'OSCAL 1.1.2 Machine-Readable Bundles'],
    gienEnforcementSummary:
      'Executes deterministically across all 1,420 G-SIFIs with zero ledger forks across 846,000 blocks.',
    oscalProfileId: 'oscal-profile-gien-sgr-028'
  },
  'oscal-112': {
    id: 'oscal-112',
    acronym: 'OSCAL 1.1.2',
    fullName: 'NIST Open Security Controls Assessment Language (OSCAL) v1.1.2',
    jurisdiction: 'International / NIST',
    issuingAuthority: 'National Institute of Standards and Technology (NIST)',
    category: 'CYBER_RESILIENCE',
    conciseExplanation:
      'Standardized JSON/XML/YAML machine-readable schema for expressing System Security Plans (SSP), Assessment Plans (SAP), and Assessment Results (SAR) for automated continuous assurance.',
    keyMandates: ['Machine-Readable SSP & SAR', 'Zero-Drift Schema Validation (Δ_OSCAL = 0)', 'Cryptographic Evidence Binding'],
    gienEnforcementSummary:
      'Compiled in real time by Sentinel Stack Component `sc-11` (`OSCAL Machine-Readable Scribe`) with 100% schema fidelity.',
    oscalProfileId: 'oscal-schema-nist-1.1.2'
  }
};

export function lookupRegulatoryAcronym(keyOrAcronym: string): RegulatoryAcronymDefinition | undefined {
  const normalized = keyOrAcronym.trim().toLowerCase();
  if (REGULATORY_DICTIONARY[normalized]) {
    return REGULATORY_DICTIONARY[normalized];
  }

  return Object.values(REGULATORY_DICTIONARY).find(
    (entry) =>
      entry.id.toLowerCase() === normalized ||
      entry.acronym.toLowerCase() === normalized ||
      entry.fullName.toLowerCase().includes(normalized) ||
      normalized.includes(entry.acronym.toLowerCase())
  );
}
