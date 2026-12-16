import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-systemic-risk-telemetry-phase-vi-delta',
    title: 'GIEN Phase VI-δ Systemic Risk Telemetry & Governance Status',
    description: 'Daily supervisory status and systemic risk telemetry summary for the GIEN Phase VI-δ Planetary Governance Mesh, aligned with 2026-2035 epoch regulatory frameworks.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'telemetry', 'systemic risk', 'S_sys', 'DevSecOps', 'WORM'],
    tags: ['governance', 'audit', 'compliance', 'telemetry', 'brief', 'Phase VI-δ'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory status and systemic risk telemetry summary for the GIEN Phase VI-δ Planetary Governance Mesh.

Ensure you include the following comprehensive components:
1. Core Governance Brief: Detailed regulator-ready DevSecOps and AI governance brief and technical specification for Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.
2. Cross-Jurisdictional Alignment: Alignment with prioritized regulatory frameworks and jurisdictions (EU AI Act, NIST AI RMF 1.0, ISO/IEC 42001, Basel III/IV, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, Consumer Duty, SEC Rule 17a-4, and related governance frameworks).
3. Technical & Cryptographic Depth: Specification of required technical depth and cryptographic complexity, including S_{sys} systemic risk metrics, zero-trust deployment posture, post-quantum WORM ledger integrity, hardware TEE attestation coherence, and zkML compliance proofs.
4. Operational Reporting (2026–2035 Epoch): Operational status reporting across the 2026–2035 governance epoch for cross-jurisdictional regulatory alignment under CFE-1.0 and Protocol SGR-028.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-systemic-risk-telemetry-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory status and systemic risk telemetry summary for the GIEN Phase VI-δ Planetary Governance Mesh.

Ensure you include the following comprehensive components:
1. Core Governance Brief: Detailed regulator-ready DevSecOps and AI governance brief and technical specification for Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.
2. Cross-Jurisdictional Alignment: Alignment with prioritized regulatory frameworks and jurisdictions (EU AI Act, NIST AI RMF 1.0, ISO/IEC 42001, Basel III/IV, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, Consumer Duty, SEC Rule 17a-4, and related governance frameworks).
3. Technical & Cryptographic Depth: Specification of required technical depth and cryptographic complexity, including S_{sys} systemic risk metrics, zero-trust deployment posture, post-quantum WORM ledger integrity, hardware TEE attestation coherence, and zkML compliance proofs.
4. Operational Reporting (2026–2035 Epoch): Operational status reporting across the 2026–2035 governance epoch for cross-jurisdictional regulatory alignment under CFE-1.0 and Protocol SGR-028.`,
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

