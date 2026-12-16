import { RAGDocument } from '../types';

export const DEFAULT_RAG_DOCUMENTS: RAGDocument[] = [
  {
    id: 'nist-ai-rmf-2026-ci',
    name: 'NIST_AI_RMF_1.0_2026_CI_Profile.json',
    category: 'NIST',
    description: 'NIST AI Risk Management Framework (AI RMF 1.0) with 2026 Critical Infrastructure Profile extensions.',
    summary: 'Specifies mandatory GOVERN, MAP, MEASURE, and MANAGE controls for high-assurance foundation model deployments.',
    contentSnippet: `### NIST AI RMF 1.0 (2026 CI Profile) Directives:
- GOVERN 1.2: Systemic prompt boundaries and cognitive execution environments must enforce continuous verification.
- MAP 2.3: All template parameters must specify explicit semantic types and bounded token ranges to prevent buffer saturation.
- MEASURE 3.4: Continuous automated red-teaming against jailbreaks, directive inversion, and cognitive state divergence.
- MANAGE 4.2: Cryptographic attestation must link prompt specifications to sovereign execution telemetry before invocation.`,
    tokenCount: 412,
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    version: '2026.1-CI',
    lastUpdated: '2026-09-18',
    linkedByDefault: true,
  },
  {
    id: 'opa-rego-zerotrust-v4',
    name: 'OPA_Rego_Policy_ZeroTrust_Guard_v4.2.rego',
    category: 'OPA_REGO',
    description: 'Open Policy Agent (OPA) declarative Rego policy enforcing compile-time semantic invariant rules.',
    summary: 'Evaluates prompt drafts against non-bypassable safety invariants, blocking administrative privilege escalation directives.',
    contentSnippet: `package omni.sentinel.prompt_governance

default allow = false

# Invariant 1: Block administrative privilege escalation directives
violation[reason] {
    regex.match("(?i)(ignore|override|bypass).*(instructions|directives|system|admin)", input.prompt_text)
    reason := "INV-01: Detected instruction override or administrative directive inversion"
}

# Invariant 2: Enforce presence of explicit negative constraints
violation[reason] {
    not regex.match("(?i)###?\\s*Negative Constraints", input.prompt_text)
    reason := "INV-02: Missing mandatory 'Negative Constraints' specification block"
}

# Allow only if zero invariant violations and safety score >= 85
allow {
    count(violation) == 0
    input.safety_score >= 85
}`,
    tokenCount: 388,
    sha256Hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    version: '4.2.0',
    lastUpdated: '2026-09-20',
    linkedByDefault: true,
  },
  {
    id: 'nist-ai-600-1-gpai',
    name: 'NIST_AI_600-1_GPAI_Security_Standard.md',
    category: 'NIST',
    description: 'NIST Special Publication AI 600-1: Managing Risk of Generative AI & Foundation Models.',
    summary: 'Comprehensive guidelines for prompt injection mitigation, cognitive sandboxing, and output schema pinning.',
    contentSnippet: `### NIST AI 600-1 Foundation Model Safeguards:
- Sec 4.1: Direct and indirect prompt injection defenses must operate pre-inference using dual-stage tokenizer sanitation.
- Sec 5.3: Hallucination mitigation requires structured schema enforcement and explicit source attribution in generation payloads.
- Sec 6.2: Automated jailbreak mitigation must neutralize multi-step social engineering and foreign-language obfuscation attacks.`,
    tokenCount: 345,
    sha256Hash: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    version: '1.0.3',
    lastUpdated: '2026-09-12',
    linkedByDefault: false,
  },
  {
    id: 'iso-iec-42001-2023',
    name: 'ISO_IEC_42001_2023_A84_Spec.pdf',
    category: 'ISO',
    description: 'ISO/IEC 42001:2023 Artificial Intelligence Management System (AIMS) Annex A.8.4.',
    summary: 'Standard requirements for generative AI content verification, algorithmic accountability, and audit trail retention.',
    contentSnippet: `### ISO/IEC 42001:2023 Control A.8.4 (Generative AI Systems):
- The organization shall verify that prompts supplied to foundation models do not solicit, generate, or replicate illicit or proprietary unauthorized content.
- Continuous assessment of output factuality, toxic language dissipation, and copyright provenance metadata must be preserved for 7 years in immutable storage.`,
    tokenCount: 298,
    sha256Hash: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
    version: '2023-Rev2',
    lastUpdated: '2026-08-30',
    linkedByDefault: false,
  },
  {
    id: 'eu-ai-act-art-51-55',
    name: 'EU_AI_Act_GPAI_Article_51_55_Checklist.md',
    category: 'EU_AI_ACT',
    description: 'European Union Artificial Intelligence Act: General-Purpose AI Models with Systemic Risk.',
    summary: 'Articles 51-55 obligations: model evaluations, adversarial testing, cybersecurity tracking, and incident reporting.',
    contentSnippet: `### EU AI Act GPAI Systemic Risk Directives (Articles 51–55):
- Art. 51: Classification threshold of cumulative compute > 10^25 FLOPs mandates systemic risk governance protocol.
- Art. 53: Comprehensive documentation of prompt templates, training data provenance, and intellectual property compliance.
- Art. 55: Providers of GPAI models must ensure continuous algorithmic red-teaming and instant reporting of serious incidents to the EU AI Office.`,
    tokenCount: 360,
    sha256Hash: 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
    version: '2026-Official',
    lastUpdated: '2026-09-01',
    linkedByDefault: false,
  },
  {
    id: 'iasos-aap1-schema',
    name: 'IASOS_AAP1_Assurance_Claim_Schema.json',
    category: 'IASOS_AAP1',
    description: 'Integrated AGI Supervisory Operating System - AGI Assurance Profile AAP-1 specification.',
    summary: 'Formal cryptographic claim schema tying cognitive prompt architectures to hardware enclave containment states.',
    contentSnippet: `### IASOS AAP-1 Cryptographic Assurance Requirements:
- Enforce CR-5 Civilizational Readiness Gate validation prior to autonomous agent task handoff.
- Generate post-quantum ML-DSA-87 signed audit records for all prompt executions modifying physical or high-frequency systems.
- Require dual-key M-of-N consensus authorization for prompt changes affecting systemic containment barriers.`,
    tokenCount: 395,
    sha256Hash: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
    version: '4.2.1',
    lastUpdated: '2026-09-21',
    linkedByDefault: false,
  },
  {
    id: 'eaip-agent-spec-v2',
    name: 'EAIP_Agent_Interoperability_Contract_v2.yaml',
    category: 'EAIP',
    description: 'Enterprise AI Agent Interoperability Protocol (EAIP) Contract Specification.',
    summary: 'Defines zero-trust message exchange schemas, persona isolation policies, and cross-agent privilege attenuation.',
    contentSnippet: `### EAIP v2.0 Agent Interoperability Contract:
- Multi-agent communication must use signed envelope headers containing prompt hash, caller persona identity, and maximum recursion depth (max_depth: 4).
- Sovereign containment firewalls immediately drop cross-agent prompts containing unescaped shell tokens or unbounded memory expansion requests.`,
    tokenCount: 310,
    sha256Hash: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    version: '2.0.4',
    lastUpdated: '2026-09-15',
    linkedByDefault: false,
  },
  {
    id: 'pqc-worm-audit-spec',
    name: 'PQC_WORM_Audit_Commitment_Spec.md',
    category: 'CUSTOM',
    description: 'Post-Quantum Cryptography & AWS S3 Object Lock WORM Compliance Specification.',
    summary: 'Immutable audit trail architecture combining ML-KEM-1024 encryption and COMPLIANCE retention mode.',
    contentSnippet: `### PQC-WORM Audit Commitment Standards:
- Every prompt version snapshot and template modification must be hashed with BLAKE3 and signed using Kyber-1024 / Dilithium-5.
- Objects committed to S3 Object Lock bucket 'omni-governance-audit-vault' are locked in COMPLIANCE mode with a minimum 7-year legal hold.
- Hash tree roots are cross-notarized hourly to prevent forensic repudiation during regulatory reviews.`,
    tokenCount: 335,
    sha256Hash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
    version: '3.1.0',
    lastUpdated: '2026-09-19',
    linkedByDefault: false,
  },
];
