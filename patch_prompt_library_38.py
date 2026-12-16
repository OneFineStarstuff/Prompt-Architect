import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-phase-vi-delta-devsecops-spec',
    title: 'GIEN Phase VI-δ DevSecOps Tech Spec',
    description: 'Daily regulator-ready DevSecOps and AI governance brief and technical specification for GIEN Phase VI-δ.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Phase VI-δ', 'DevSecOps', 'OSCAL', 'CFE-1.0', 'SGR-028', 'PQC', 'zkML'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing and technical specification for the GIEN Phase VI-δ planetary governance mesh, focusing on Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly defining primary audiences (regulators, internal governance engineers, executive leadership) and primary deliverable formats.\\n\\nEnsure you include the following comprehensive components:\\n1. Regulatory Alignment: Map alignment with prioritized regulatory frameworks, including EU AI Act (Annex IV, Articles 51, 35, 15, 17, 22), NIST AI RMF 1.0, AI 600-1 GenAI profile, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (including DPIA obligations), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.\\n2. Technical & Cryptographic Depth: Detail systemic risk metrics (S_sys, G-SRI, C-SRI), zero-trust deployment posture, hardware TEE/RTEE/vTPM attestation coherence, post-quantum WORM and Merkle-DAG audit ledger integrity (NIST FIPS 203/204/205 primitives, ML-DSA-65/CRYSTALS-Dilithium/SPHINCS+), zkML/zk-SNARK/STARK proof pipeline health, OSCAL 1.1.2/OPA-Rego compliance-as-code, and deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15.\\n3. Operational Status & Telemetry: Define operational reporting and systemic-risk telemetry for the 24-hour cycle and the 2026–2035 governance epoch under CFE-1.0 and Protocol SGR-028.\\n4. Constitutional Coverage: Address GIEN control domains 1–10, constitutional invariants (SGR-028/CFE-1.0), corpus governance, Infinity Pillar readiness, and cross-jurisdictional compliance drift.\\n5. Supervisory Implications: Summarize actionable implications for global systemically important financial institutions (G-SIFIs) and large financial institutions.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-phase-vi-delta-devsecops-spec',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing and technical specification for the GIEN Phase VI-δ planetary governance mesh, focusing on Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly defining primary audiences (regulators, internal governance engineers, executive leadership) and primary deliverable formats.\\n\\nEnsure you include the following comprehensive components:\\n1. Regulatory Alignment: Map alignment with prioritized regulatory frameworks, including EU AI Act (Annex IV, Articles 51, 35, 15, 17, 22), NIST AI RMF 1.0, AI 600-1 GenAI profile, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (including DPIA obligations), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.\\n2. Technical & Cryptographic Depth: Detail systemic risk metrics (S_sys, G-SRI, C-SRI), zero-trust deployment posture, hardware TEE/RTEE/vTPM attestation coherence, post-quantum WORM and Merkle-DAG audit ledger integrity (NIST FIPS 203/204/205 primitives, ML-DSA-65/CRYSTALS-Dilithium/SPHINCS+), zkML/zk-SNARK/STARK proof pipeline health, OSCAL 1.1.2/OPA-Rego compliance-as-code, and deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15.\\n3. Operational Status & Telemetry: Define operational reporting and systemic-risk telemetry for the 24-hour cycle and the 2026–2035 governance epoch under CFE-1.0 and Protocol SGR-028.\\n4. Constitutional Coverage: Address GIEN control domains 1–10, constitutional invariants (SGR-028/CFE-1.0), corpus governance, Infinity Pillar readiness, and cross-jurisdictional compliance drift.\\n5. Supervisory Implications: Summarize actionable implications for global systemically important financial institutions (G-SIFIs) and large financial institutions.`,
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
