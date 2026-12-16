import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-infinity-pillar-supervisory-brief',
    title: 'GIEN Phase VI-δ/VI-b Infinity Pillar Supervisory Brief',
    description: 'Daily regulator-ready supervisory brief and compliance report for GIEN Phase VI-δ and VI-b and related Infinity Pillar governance.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase VI-b', 'Infinity Pillar', 'OSCAL', 'zkML', 'S_sys', 'SGR-028-CFE'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'Infinity Pillar'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready supervisory brief and compliance report for GIEN Phase VI-δ and VI-b and related Infinity Pillar governance.

Ensure you include the following comprehensive components:
1. Stack Verification: Verification of Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and all ten GIEN control domains and constitutional invariants.
2. Machine-Readable Compliance: OSCAL 1.1.2 assessment-results and SSP JSON validation plus integrity checks for Merkle-anchored and PQC-signed artefacts.
3. Cryptographic & Risk Controls: zk-verified and zkML AI controls, systemic-risk telemetry indices (including S_sys), and hardware TEE attestation.
4. Regulatory Alignment: Cross-jurisdictional compliance across EU AI Act, NIST AI RMF, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4 and related regimes.
5. Transmission & Lineage (SGR-028-CFE-2026-07-001): Supervisory readiness analysis and transmission package design and walkthrough under filing SGR-028-CFE-2026-07-001. This must include Bundled Dispatch transmission protocol decisions, supervisory college distribution, sealed PQC-signed Merkle-anchored package lineage, OSCAL traceability, and replay-deterministic artefact corpus governance.
6. Deep-Time Horizons: Infinity Pillar readiness for GIEN Phases VI-δ through XIII and Ω-GAR.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-infinity-pillar-supervisory-brief',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready supervisory brief and compliance report for GIEN Phase VI-δ and VI-b and related Infinity Pillar governance.

Ensure you include the following comprehensive components:
1. Stack Verification: Verification of Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and all ten GIEN control domains and constitutional invariants.
2. Machine-Readable Compliance: OSCAL 1.1.2 assessment-results and SSP JSON validation plus integrity checks for Merkle-anchored and PQC-signed artefacts.
3. Cryptographic & Risk Controls: zk-verified and zkML AI controls, systemic-risk telemetry indices (including S_sys), and hardware TEE attestation.
4. Regulatory Alignment: Cross-jurisdictional compliance across EU AI Act, NIST AI RMF, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4 and related regimes.
5. Transmission & Lineage (SGR-028-CFE-2026-07-001): Supervisory readiness analysis and transmission package design and walkthrough under filing SGR-028-CFE-2026-07-001. This must include Bundled Dispatch transmission protocol decisions, supervisory college distribution, sealed PQC-signed Merkle-anchored package lineage, OSCAL traceability, and replay-deterministic artefact corpus governance.
6. Deep-Time Horizons: Infinity Pillar readiness for GIEN Phases VI-δ through XIII and Ω-GAR.`,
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

