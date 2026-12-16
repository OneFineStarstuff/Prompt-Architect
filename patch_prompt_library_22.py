import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-omega-comprehensive-supervisory-dossier',
    title: 'GIEN Omega Comprehensive Supervisory Dossier',
    description: 'All-encompassing daily regulator-ready brief spanning GIEN Phases VI-δ through XIII, Ω-GAR, and multi-epoch compute-governance.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase XIII', 'Ω-GAR', 'OSCAL', 'zkML', 'PQC', 'SGR-028-CFE'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'deep-time', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN planetary governance mesh (Phases VI-δ through XIII and Ω-GAR) and related governance frameworks.

Format the output using <title>, <abstract>, and <content> tags. Ensure determination of primary audience, deliverable formats, daily update cadence, and prioritized regulatory frameworks.

Ensure you include the following comprehensive components:
1. Operational & Stack Verification: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and inclusion level of operational status reporting.
2. Machine-Readable Compliance & Testing: OSCAL 1.1.2-based assessment-results and SSP JSON validation, deterministic Supervisory Digital Twin Replay Bundles, and replay determinism for Panels 13–15.
3. Cross-Jurisdictional Matrices: EU AI Act (Annex IV, Arts 51, 35, 15, 17), NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Arts 22, 35, DPIA), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, ICGC/GASO.
4. Constitutional Invariants & Risk: Verification of GIEN control domains and treaty-grade constitutional invariants under CFE-1.0 and SGR-028 (epochs 2026–2035 and 2035–2100+). Systemic-risk telemetry (G-SRI, C-SRI, CGR-I, CCR-I, S_sys), containment ring health, and stress simulations.
5. Cryptographic & ZK Pipelines: Integrity of Merkle-anchored and PQC signed artefacts, WORM audit ledgers, Evidence Chain Protocol activity, zk-verified AI controls, zkML/zk-SNARK pipeline health, and hardware TEE/vTPM attestation density across RTEE nodes.
6. Filings & Deep-Time Architecture: Readiness for Constitutional Filing SGR-028-CFE-2026-07-001 and Entry SGR-028-CFE-2026-07-001-TC. Long-horizon synthesis including Phase XI Infinity Pillar terminal operations, inter-epoch governance, expansion envelopes, and Guardian attestation schedules (including 2026-10-01).`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-omega-comprehensive-supervisory-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN planetary governance mesh (Phases VI-δ through XIII and Ω-GAR) and related governance frameworks.

Format the output using <title>, <abstract>, and <content> tags. Ensure determination of primary audience, deliverable formats, daily update cadence, and prioritized regulatory frameworks.

Ensure you include the following comprehensive components:
1. Operational & Stack Verification: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and inclusion level of operational status reporting.
2. Machine-Readable Compliance & Testing: OSCAL 1.1.2-based assessment-results and SSP JSON validation, deterministic Supervisory Digital Twin Replay Bundles, and replay determinism for Panels 13–15.
3. Cross-Jurisdictional Matrices: EU AI Act (Annex IV, Arts 51, 35, 15, 17), NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Arts 22, 35, DPIA), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, ICGC/GASO.
4. Constitutional Invariants & Risk: Verification of GIEN control domains and treaty-grade constitutional invariants under CFE-1.0 and SGR-028 (epochs 2026–2035 and 2035–2100+). Systemic-risk telemetry (G-SRI, C-SRI, CGR-I, CCR-I, S_sys), containment ring health, and stress simulations.
5. Cryptographic & ZK Pipelines: Integrity of Merkle-anchored and PQC signed artefacts, WORM audit ledgers, Evidence Chain Protocol activity, zk-verified AI controls, zkML/zk-SNARK pipeline health, and hardware TEE/vTPM attestation density across RTEE nodes.
6. Filings & Deep-Time Architecture: Readiness for Constitutional Filing SGR-028-CFE-2026-07-001 and Entry SGR-028-CFE-2026-07-001-TC. Long-horizon synthesis including Phase XI Infinity Pillar terminal operations, inter-epoch governance, expansion envelopes, and Guardian attestation schedules (including 2026-10-01).`,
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

