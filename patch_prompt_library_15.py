import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-comprehensive-supervisory-specification-phase-vi-delta',
    title: 'GIEN Phase VI-δ Comprehensive Supervisory Specification',
    description: 'Daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'G-SIFI', 'S_sys', 'OSCAL', 'EU AI Act', 'zkML'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh and related governance frameworks.

Format the output using <title>, <abstract>, and <content> tags.

Ensure you include the following comprehensive components:
1. Operational Status: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 1–10.
2. Systemic Risk & Invariants: Systemic risk indices (G-SRI, C-SRI, S_sys) and CFE-1.0/SGR-028 temporal logic invariants.
3. Cryptographic & Evidence Pipelines: zkML/zk-SNARK proof pipelines, Merkle-anchored and post-quantum cryptography signed artefacts, WORM audit ledgers, and OSCAL-mapped controls.
4. Stress Testing: Deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15.
5. Cross-Jurisdictional Compliance Mappings: Detailed alignment for SR 26-2, EU AI Act (Annex IV and Articles 51, 35, 15, 17), DORA, NIS2, ISO/IEC 42001 AIMS, NIST AI RMF 1.0 / AI 600-1 GenAI profile, Basel III/IV, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, GDPR (Articles 22, 35 and DPIA), FCRA/ECOA, and ICGC/GASO.
6. Package Structure: Regulator-ready technical and submission package structures, specifying required technical depth and cryptographic complexity.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-comprehensive-supervisory-specification-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh and related governance frameworks.

Format the output using <title>, <abstract>, and <content> tags.

Ensure you include the following comprehensive components:
1. Operational Status: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 1–10.
2. Systemic Risk & Invariants: Systemic risk indices (G-SRI, C-SRI, S_sys) and CFE-1.0/SGR-028 temporal logic invariants.
3. Cryptographic & Evidence Pipelines: zkML/zk-SNARK proof pipelines, Merkle-anchored and post-quantum cryptography signed artefacts, WORM audit ledgers, and OSCAL-mapped controls.
4. Stress Testing: Deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15.
5. Cross-Jurisdictional Compliance Mappings: Detailed alignment for SR 26-2, EU AI Act (Annex IV and Articles 51, 35, 15, 17), DORA, NIS2, ISO/IEC 42001 AIMS, NIST AI RMF 1.0 / AI 600-1 GenAI profile, Basel III/IV, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, GDPR (Articles 22, 35 and DPIA), FCRA/ECOA, and ICGC/GASO.
6. Package Structure: Regulator-ready technical and submission package structures, specifying required technical depth and cryptographic complexity.`,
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

