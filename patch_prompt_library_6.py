import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-infinity-pillar-phase-vi-delta',
    title: 'GIEN Phase VI-δ & Infinity Pillar Supervisory Brief',
    description: 'Comprehensive daily regulator-ready supervisory brief and compliance report for GIEN Phase VI-δ and related Infinity Pillar governance.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Infinity Pillar', 'SGR-028', 'OSCAL', 'Merkle', 'PQC-signed'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'Infinity Pillar'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready supervisory brief and compliance report for GIEN Phase VI-δ and related Infinity Pillar governance.

Ensure you cover the following components in detail:
1. Verification of Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and all ten GIEN control domains and constitutional invariants.
2. OSCAL 1.1.2 assessment-results and SSP JSON validation plus integrity checks for Merkle-anchored and PQC-signed artefacts, zk-verified AI controls, systemic-risk telemetry indices, hardware attestation, stress-test drills, and cross-jurisdictional compliance across EU AI Act, NIST AI RMF, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4 and related regimes.
3. Supervisory readiness analysis and transmission package design under filing SGR-028-CFE-2026-07-001, including the three GIEN Phase VI-δ supervisory extensions (Executive Summary, Annotated Compliance Matrix, Redacted Stakeholder Version) and the tradeoffs between bundled dispatch and phased release for supervisory college workflows, regulator comprehension, and lineage continuity.
4. Assessment of the Bundled Dispatch transmission protocol decision for SGR‑028‑CFE‑2026‑07‑001, covering supervisory college distribution, sealed PQC‑signed Merkle‑anchored package lineage, and options for phased re‑release or targeted extraction of individual artefacts.
5. Supervisory College Transmission Walkthrough and bundled artefact verification under SGR-028-CFE-2026-07-001 with PQC signature validation, Merkle root reconciliation, OSCAL traceability, panel workflows, reconciliation, sign-off, and archival pathway choices for Phase VI-δ supervisory transmission.
6. Supervisory corpus governance and Infinity Pillar readiness for GIEN Phases VI-δ through XIII and Ω-GAR under constitutional filing SGR-028-CFE-2026-07-001, including long-horizon treaty-engine continuity, Infinity Pillar terminal operations, civilizational compute-governance roadmap stability, Phase VII Initiation Panel walkthroughs, treaty-engine federation readiness, DASA design implications, and resilience to multi-jurisdictional regulatory shocks.
7. Construction and verification of a Supervisory Corpus Manifest indexing all inscribed artefacts across Phases VI-δ and VII (content hashes, Merkle paths, OSCAL assessment-result references, ledger cross-links) to provide full traceability of the sealed supervisory corpus and Infinity Pillar governance transition, plus governance patterns for sealed, PQC-signed, Merkle-anchored, replay-deterministic artefact corpora with OSCAL 1.1.2 mapping across major regulatory frameworks.
8. Explanation of the status, integrity guarantees, and operational extraction options of supervisory corpus SGR-028-CFE-2026-07-001, including PQC signatures, Merkle anchoring, OSCAL traceability, replay determinism, and how artefact retrieval, hash verification, OSCAL cross-reference, and Merkle path replay support regulator readiness.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-infinity-pillar-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready supervisory brief and compliance report for GIEN Phase VI-δ and related Infinity Pillar governance.

Ensure you cover the following components in detail:
1. Verification of Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and all ten GIEN control domains and constitutional invariants.
2. OSCAL 1.1.2 assessment-results and SSP JSON validation plus integrity checks for Merkle-anchored and PQC-signed artefacts, zk-verified AI controls, systemic-risk telemetry indices, hardware attestation, stress-test drills, and cross-jurisdictional compliance across EU AI Act, NIST AI RMF, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4 and related regimes.
3. Supervisory readiness analysis and transmission package design under filing SGR-028-CFE-2026-07-001, including the three GIEN Phase VI-δ supervisory extensions (Executive Summary, Annotated Compliance Matrix, Redacted Stakeholder Version) and the tradeoffs between bundled dispatch and phased release for supervisory college workflows, regulator comprehension, and lineage continuity.
4. Assessment of the Bundled Dispatch transmission protocol decision for SGR‑028‑CFE‑2026‑07‑001, covering supervisory college distribution, sealed PQC‑signed Merkle‑anchored package lineage, and options for phased re‑release or targeted extraction of individual artefacts.
5. Supervisory College Transmission Walkthrough and bundled artefact verification under SGR-028-CFE-2026-07-001 with PQC signature validation, Merkle root reconciliation, OSCAL traceability, panel workflows, reconciliation, sign-off, and archival pathway choices for Phase VI-δ supervisory transmission.
6. Supervisory corpus governance and Infinity Pillar readiness for GIEN Phases VI-δ through XIII and Ω-GAR under constitutional filing SGR-028-CFE-2026-07-001, including long-horizon treaty-engine continuity, Infinity Pillar terminal operations, civilizational compute-governance roadmap stability, Phase VII Initiation Panel walkthroughs, treaty-engine federation readiness, DASA design implications, and resilience to multi-jurisdictional regulatory shocks.
7. Construction and verification of a Supervisory Corpus Manifest indexing all inscribed artefacts across Phases VI-δ and VII (content hashes, Merkle paths, OSCAL assessment-result references, ledger cross-links) to provide full traceability of the sealed supervisory corpus and Infinity Pillar governance transition, plus governance patterns for sealed, PQC-signed, Merkle-anchored, replay-deterministic artefact corpora with OSCAL 1.1.2 mapping across major regulatory frameworks.
8. Explanation of the status, integrity guarantees, and operational extraction options of supervisory corpus SGR-028-CFE-2026-07-001, including PQC signatures, Merkle anchoring, OSCAL traceability, replay determinism, and how artefact retrieval, hash verification, OSCAL cross-reference, and Merkle path replay support regulator readiness.`,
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

