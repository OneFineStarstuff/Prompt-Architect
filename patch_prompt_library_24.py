import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-phase-vi-delta-master-supervisory-specification',
    title: 'GIEN Phase VI-δ Master Supervisory Specification',
    description: 'Comprehensive daily regulator-ready DevSecOps, AI governance, and systemic-risk brief for GIEN Phase VI-δ through Ω-GAR.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'G-SIFI', 'OSCAL', 'zkML', 'CFE-1.0', 'SGR-028'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'Phase VI-δ', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh and related governance frameworks across global systemically important financial institutions (G-SIFIs) and large financial institutions (LFIs).

Format the output using <title>, <abstract>, and <content> tags. Define prioritized regulatory frameworks and jurisdictions for initial implementation, required technical depth and cryptographic complexity, and inclusion level of operational status reporting.

Ensure you include the following comprehensive components:
1. Operational & Stack Verification: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 operational status reporting. Include OSCAL-mapped controls and deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15.
2. Cross-Jurisdictional Compliance Matrices: Mapping for EU AI Act (including Annex IV and Arts 51, 35, 15, and 17), NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Arts 22, 35, DPIA), FCRA/ECOA, MAS/HKMA FEAT & 2025 AI Risk Guidelines, FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
3. Cryptographic & ZK Proofs: zk-verified AI controls, zkML/zk-SNARK proof pipelines, Merkle-anchored and post-quantum cryptography signed artefacts, and WORM audit ledgers.
4. Constitutional Invariants & Deep-Time Architecture: Treaty-grade constitutional invariants under CFE-1.0 and SGR-028 for epochs 2026–2035 and 2035–2100+. Outline the GIEN constitutional and governance architectures across phases VI-δ through XIII and Ω-GAR.
5. Phase VI-δ Technical Summary & Implications: Provide a specific technical summary and supervisory implications of the GIEN Phase VI-δ mesh, covering its 10 GIEN control domains, systemic risk indices (S_sys and C-SRI), SGR-028/CFE-1.0 constitutional invariants, zkML evidence pipeline, and multi-jurisdictional alignment across SR 26-2, EU AI Act, DORA, NIS2, HKMA Fintech 2030, GDPR, and ECOA.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-phase-vi-delta-master-supervisory-specification',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh and related governance frameworks across global systemically important financial institutions (G-SIFIs) and large financial institutions (LFIs).

Format the output using <title>, <abstract>, and <content> tags. Define prioritized regulatory frameworks and jurisdictions for initial implementation, required technical depth and cryptographic complexity, and inclusion level of operational status reporting.

Ensure you include the following comprehensive components:
1. Operational & Stack Verification: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 operational status reporting. Include OSCAL-mapped controls and deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15.
2. Cross-Jurisdictional Compliance Matrices: Mapping for EU AI Act (including Annex IV and Arts 51, 35, 15, and 17), NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Arts 22, 35, DPIA), FCRA/ECOA, MAS/HKMA FEAT & 2025 AI Risk Guidelines, FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
3. Cryptographic & ZK Proofs: zk-verified AI controls, zkML/zk-SNARK proof pipelines, Merkle-anchored and post-quantum cryptography signed artefacts, and WORM audit ledgers.
4. Constitutional Invariants & Deep-Time Architecture: Treaty-grade constitutional invariants under CFE-1.0 and SGR-028 for epochs 2026–2035 and 2035–2100+. Outline the GIEN constitutional and governance architectures across phases VI-δ through XIII and Ω-GAR.
5. Phase VI-δ Technical Summary & Implications: Provide a specific technical summary and supervisory implications of the GIEN Phase VI-δ mesh, covering its 10 GIEN control domains, systemic risk indices (S_sys and C-SRI), SGR-028/CFE-1.0 constitutional invariants, zkML evidence pipeline, and multi-jurisdictional alignment across SR 26-2, EU AI Act, DORA, NIS2, HKMA Fintech 2030, GDPR, and ECOA.`,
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

