import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-submission-package-phase-vi-delta',
    title: 'GIEN Phase VI-δ Supervisory Submission Package & SCP v3.0 Brief',
    description: 'Daily regulator-ready supervisory brief covering the sealed Supervisory College Submission Package, cross-jurisdictional compliance derivation, and unified SCP v3.0 daily cycle.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Submission Package', 'SCP v3.0', 'OSCAL', 'PQC'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'SCP v3.0'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready GIEN Phase VI-δ planetary governance mesh supervisory brief.

Ensure you cover the following components:
1. Supervisory College Submission Package: Status of constructing and maintaining the sealed package (XML wrapper, embedded OSCAL JSON evidence, deterministic replay bundles for Panels 13–15, cryptographic artefact chain with Merkle root and lattice-based post-quantum signatures, treaty-grade attestations under CFE-1.0 and SGR-028).
2. Cross-Jurisdictional Compliance: Explanation of how the package supports compliance across EU AI Act Annex IV, NIST AI RMF 1.0 with GenAI profile/AI 600-1, ISO/IEC 42001, Basel III/IV, DORA, NIS2, GDPR Articles 22 & 35, FCRA/ECOA, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO treaty frameworks, and how it enables derivation of a clean Cross-Jurisdictional Compliance Bundle after validation.
3. Unified SCP v3.0 Daily Cycle: Unified SCP v3.0 daily supervisory cycle status, including 08:00 UTC archive transmission and supervisory college receipt, Merkle root/PQC validation, exception handling, and end-of-day 23:59 UTC Cycle Closure & Archive Seal.
4. Supervisory Ledger Suite: Design and documentation details for the Unified SCP v3.0 supervisory ledger suite (Cycle Closure & Archive Seal, Trend-Analysis Annex, Supervisory College Dashboard Specification) focusing on XML schemas, Merkle-chained attestation model, PQC signing, WORM archive protocol, telemetry indices (G-SRI, C-SRI, CCR-I), zkML proof liveness, OSCAL assessment consistency, and the daily 08:00 UTC supervisory cycle execution status and operations.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-submission-package-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready GIEN Phase VI-δ planetary governance mesh supervisory brief.

Ensure you cover the following components:
1. Supervisory College Submission Package: Status of constructing and maintaining the sealed package (XML wrapper, embedded OSCAL JSON evidence, deterministic replay bundles for Panels 13–15, cryptographic artefact chain with Merkle root and lattice-based post-quantum signatures, treaty-grade attestations under CFE-1.0 and SGR-028).
2. Cross-Jurisdictional Compliance: Explanation of how the package supports compliance across EU AI Act Annex IV, NIST AI RMF 1.0 with GenAI profile/AI 600-1, ISO/IEC 42001, Basel III/IV, DORA, NIS2, GDPR Articles 22 & 35, FCRA/ECOA, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO treaty frameworks, and how it enables derivation of a clean Cross-Jurisdictional Compliance Bundle after validation.
3. Unified SCP v3.0 Daily Cycle: Unified SCP v3.0 daily supervisory cycle status, including 08:00 UTC archive transmission and supervisory college receipt, Merkle root/PQC validation, exception handling, and end-of-day 23:59 UTC Cycle Closure & Archive Seal.
4. Supervisory Ledger Suite: Design and documentation details for the Unified SCP v3.0 supervisory ledger suite (Cycle Closure & Archive Seal, Trend-Analysis Annex, Supervisory College Dashboard Specification) focusing on XML schemas, Merkle-chained attestation model, PQC signing, WORM archive protocol, telemetry indices (G-SRI, C-SRI, CCR-I), zkML proof liveness, OSCAL assessment consistency, and the daily 08:00 UTC supervisory cycle execution status and operations.`,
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

