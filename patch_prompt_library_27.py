import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-absolute-master-supervisory-dossier',
    title: 'GIEN Absolute Master Supervisory Dossier',
    description: 'The ultimate DevSecOps, AI governance, and systemic-risk supervisory brief spanning GIEN Phases VI-δ through XIII and Ω-GAR for G-SIFIs (2026–2100+).',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase XIII', 'Ω-GAR', 'G-SIFI', 'OSCAL', 'zkML', 'PQC', 'S_sys'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'deep-time', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief, strategic roadmap, and publication-grade technical and governance specifications for the GIEN planetary governance mesh (Phases VI-δ through XIII and Ω-GAR) and Omni-Sentinel Enterprise AI Governance Stack / Sentinel AI Governance Suite across global systemically important financial institutions and large financial institutions from 2026 through 2100.

Format the output using <title>, <abstract>, and <content> tags. Explicitly determine primary audiences (regulators, internal governance engineers, executive leadership), use cases, primary deliverable formats, daily update cadence, prioritized regulatory frameworks, required technical depth, cryptographic complexity, and inclusion level of operational status reporting.

Ensure you include the following comprehensive components:
1. Operational & Control Verification: GIEN control domains 01–10; Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 status.
2. Machine-Readable Compliance & Testing: OSCAL 1.1.2-based machine-readable controls, assessment-results, and SSP JSON validation; deterministic Supervisory Digital Twin Replay Bundles and replay determinism for Panels 13–15.
3. Systemic Risk & Remediation: Systemic-risk telemetry and indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I); GIEN-ZTAI-02 vulnerability remediation, StaR-MoE routing stabilization, and Mixture-of-Experts stability.
4. Cryptography & Attestation: zk-verified AI controls and zkML/zk-SNARK/STARK proof pipeline health, performance, and liveness; Merkle-anchored and PQC signed artefacts, WORM audit ledgers, Evidence Chain Protocol activity, and Merkle lattice lineage continuity; hardware TEE/TPM/vTPM attestation density and PQC ledger continuity across all RTEE nodes.
5. Cross-Jurisdictional Mappings: OSCAL/OPA-Rego compliance-as-code mappings and compliance drift status across EU AI Act (including Annex IV and Arts 51, 35, 15, 17, and DPIA), NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Arts 22 and 35), FCRA/ECOA, MAS/HKMA FEAT & 2025 AI Risk Guidelines, FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
6. Constitutional & Deep-Time Architecture: Verification of GIEN treaty-grade constitutional invariants under CFE-1.0 and SGR-028 (epochs 2026–2035 and 2035–2100+); supervisory and audit readiness for SGR-028-CFE-2026-07-001 and Entry SGR-028-CFE-2026-07-001-TC; Phase XI Infinity Pillar terminal operations, inter-epoch governance, multi-epoch governance calendars, expansion instruments, and Guardian attestation schedules (including 2026-10-01).
7. Phase VII Supervisory Briefs: Including G-SRI-VII, A-SRI, P-SRI, multi-region attestation coherence metrics, IMTA interstellar mesh topology status, deep-time existential risk P(doom) tiers, and recommended actions for the next 24-hour cycle.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-absolute-master-supervisory-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief, strategic roadmap, and publication-grade technical and governance specifications for the GIEN planetary governance mesh (Phases VI-δ through XIII and Ω-GAR) and Omni-Sentinel Enterprise AI Governance Stack / Sentinel AI Governance Suite across global systemically important financial institutions and large financial institutions from 2026 through 2100.

Format the output using <title>, <abstract>, and <content> tags. Explicitly determine primary audiences (regulators, internal governance engineers, executive leadership), use cases, primary deliverable formats, daily update cadence, prioritized regulatory frameworks, required technical depth, cryptographic complexity, and inclusion level of operational status reporting.

Ensure you include the following comprehensive components:
1. Operational & Control Verification: GIEN control domains 01–10; Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 status.
2. Machine-Readable Compliance & Testing: OSCAL 1.1.2-based machine-readable controls, assessment-results, and SSP JSON validation; deterministic Supervisory Digital Twin Replay Bundles and replay determinism for Panels 13–15.
3. Systemic Risk & Remediation: Systemic-risk telemetry and indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I); GIEN-ZTAI-02 vulnerability remediation, StaR-MoE routing stabilization, and Mixture-of-Experts stability.
4. Cryptography & Attestation: zk-verified AI controls and zkML/zk-SNARK/STARK proof pipeline health, performance, and liveness; Merkle-anchored and PQC signed artefacts, WORM audit ledgers, Evidence Chain Protocol activity, and Merkle lattice lineage continuity; hardware TEE/TPM/vTPM attestation density and PQC ledger continuity across all RTEE nodes.
5. Cross-Jurisdictional Mappings: OSCAL/OPA-Rego compliance-as-code mappings and compliance drift status across EU AI Act (including Annex IV and Arts 51, 35, 15, 17, and DPIA), NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Arts 22 and 35), FCRA/ECOA, MAS/HKMA FEAT & 2025 AI Risk Guidelines, FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
6. Constitutional & Deep-Time Architecture: Verification of GIEN treaty-grade constitutional invariants under CFE-1.0 and SGR-028 (epochs 2026–2035 and 2035–2100+); supervisory and audit readiness for SGR-028-CFE-2026-07-001 and Entry SGR-028-CFE-2026-07-001-TC; Phase XI Infinity Pillar terminal operations, inter-epoch governance, multi-epoch governance calendars, expansion instruments, and Guardian attestation schedules (including 2026-10-01).
7. Phase VII Supervisory Briefs: Including G-SRI-VII, A-SRI, P-SRI, multi-region attestation coherence metrics, IMTA interstellar mesh topology status, deep-time existential risk P(doom) tiers, and recommended actions for the next 24-hour cycle.`,
        author: 'AI Architect'
      }
    ],
    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];"""

content = content.replace("""    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];""", replacement)

with open('src/components/PromptLibrary.tsx', 'w') as f:
    f.write(content)

