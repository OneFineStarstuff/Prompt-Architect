import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-comprehensive-phase-vi-delta',
    title: 'GIEN Phase VI-δ DevSecOps Supervisory Brief & Specifications',
    description: 'Comprehensive daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'brief', 'Phase VI-δ', 'G-SIFIs', 'Sentinel v2.4', 'Omni-Sentinel', 'OSCAL'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'DevSecOps'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh and related governance frameworks across global systemically important financial institutions (G-SIFIs) and large financial institutions.

Ensure you include the following components:
1. Core Systems & Architecture: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and 10 GIEN control domains.
2. Compliance & OSCAL Mapping: OSCAL-mapped controls, multi-jurisdictional regulatory alignment across frameworks such as EU AI Act (Annex IV, Articles 51, 35, 15, 17), NIST AI RMF 1.0 (GenAI profile / AI 600-1), ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Articles 22, 35 and DPIA), FCRA/ECOA, MAS/HKMA FEAT & 2025 Guidelines, FCA SMCR, Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, ICGC/GASO.
3. Cryptography & Evidence: zk-verified AI controls, zkML/zk-SNARK proof pipelines, Merkle-anchored and post-quantum cryptography signed artefacts, and WORM audit ledgers.
4. Stress Testing & Digital Twins: Deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15.
5. Invariants & Treaties: Treaty-grade constitutional invariants under CFE-1.0 and SGR-028 for epochs 2026–2035 and 2035–2100+, GIEN constitutional and governance architectures across phases VI-δ through XIII and Ω-GAR.
6. Systemic Risk & Reporting: Systemic risk indices (S_sys and C-SRI), inclusion level of operational status reporting, and technical summary and supervisory implications.
7. Output Format: Regulator-ready technical and submission package structures using <title>, <abstract>, and <content> tags.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-comprehensive-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh and related governance frameworks across global systemically important financial institutions (G-SIFIs) and large financial institutions.

Ensure you include the following components:
1. Core Systems & Architecture: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and 10 GIEN control domains.
2. Compliance & OSCAL Mapping: OSCAL-mapped controls, multi-jurisdictional regulatory alignment across frameworks such as EU AI Act (Annex IV, Articles 51, 35, 15, 17), NIST AI RMF 1.0 (GenAI profile / AI 600-1), ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Articles 22, 35 and DPIA), FCRA/ECOA, MAS/HKMA FEAT & 2025 Guidelines, FCA SMCR, Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, ICGC/GASO.
3. Cryptography & Evidence: zk-verified AI controls, zkML/zk-SNARK proof pipelines, Merkle-anchored and post-quantum cryptography signed artefacts, and WORM audit ledgers.
4. Stress Testing & Digital Twins: Deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15.
5. Invariants & Treaties: Treaty-grade constitutional invariants under CFE-1.0 and SGR-028 for epochs 2026–2035 and 2035–2100+, GIEN constitutional and governance architectures across phases VI-δ through XIII and Ω-GAR.
6. Systemic Risk & Reporting: Systemic risk indices (S_sys and C-SRI), inclusion level of operational status reporting, and technical summary and supervisory implications.
7. Output Format: Regulator-ready technical and submission package structures using <title>, <abstract>, and <content> tags.`,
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

