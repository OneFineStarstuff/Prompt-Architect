import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-phase-vi-delta-daily-dossier',
    title: 'GIEN Phase VI-δ Daily DevSecOps Dossier',
    description: 'Daily DevSecOps, AI governance, and systemic-risk supervisory briefing and technical dossier for GIEN Phase VI-δ and Omni-Sentinel v4.0.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Phase VI-δ', 'DevSecOps', 'G-SRI', 'zkML', 'OSCAL', 'PQC', 'FIPS 203'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily DevSecOps, AI governance, and systemic-risk supervisory briefing and technical dossier for the GIEN Phase VI-δ planetary governance mesh and associated AI controls architecture (including Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0) for global systemically important and large financial institutions.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and executive leadership for the current filing day and the 2026–2035 governance epoch.\\n\\nEnsure you include the following comprehensive components:\\n1. Operational Status & Controls: GIEN control domains 1–10, autonomous supervisory agent drift, and kill-switch readiness.\\n2. Systemic Risk & Security: Systemic risk indices (S_sys, G-SRI, C-SRI), Global Systemic Risk Index posture, zero-trust TEE architecture, and attestation density.\\n3. Cryptography & Compliance: zkML and zk-SNARK/STARK guardrails, proof pipeline performance, post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and ML-DSA-65 / CRYSTALS-Dilithium / SPHINCS+ signatures.\\n4. Validation & Stress Testing: OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings and validation results, NIST OSCAL 1.1.2 machine-readable controls, deterministic Supervisory Digital Twin Replay Bundles, Panels 13–15 stress-test outcomes, and GIEN-ZTAI-02 vulnerability remediation progress.\\n5. Cross-Jurisdictional Mapping: Regulatory alignment across SR 11-7, SR 26-2, EU AI Act (including Annex IV and Articles 51, 35, 15, 17 and Annex IV tech docs), DORA, NIS2, ISO/IEC 42001 AIMS, NIST AI RMF 1.0 and AI 600-1 GenAI profile, Basel III/IV, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, GDPR (Articles 22/35/DPIA), FCRA/ECOA, and ICGC/GASO.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-phase-vi-delta-daily-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily DevSecOps, AI governance, and systemic-risk supervisory briefing and technical dossier for the GIEN Phase VI-δ planetary governance mesh and associated AI controls architecture (including Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0) for global systemically important and large financial institutions.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and executive leadership for the current filing day and the 2026–2035 governance epoch.\\n\\nEnsure you include the following comprehensive components:\\n1. Operational Status & Controls: GIEN control domains 1–10, autonomous supervisory agent drift, and kill-switch readiness.\\n2. Systemic Risk & Security: Systemic risk indices (S_sys, G-SRI, C-SRI), Global Systemic Risk Index posture, zero-trust TEE architecture, and attestation density.\\n3. Cryptography & Compliance: zkML and zk-SNARK/STARK guardrails, proof pipeline performance, post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and ML-DSA-65 / CRYSTALS-Dilithium / SPHINCS+ signatures.\\n4. Validation & Stress Testing: OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings and validation results, NIST OSCAL 1.1.2 machine-readable controls, deterministic Supervisory Digital Twin Replay Bundles, Panels 13–15 stress-test outcomes, and GIEN-ZTAI-02 vulnerability remediation progress.\\n5. Cross-Jurisdictional Mapping: Regulatory alignment across SR 11-7, SR 26-2, EU AI Act (including Annex IV and Articles 51, 35, 15, 17 and Annex IV tech docs), DORA, NIS2, ISO/IEC 42001 AIMS, NIST AI RMF 1.0 and AI 600-1 GenAI profile, Basel III/IV, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, GDPR (Articles 22/35/DPIA), FCRA/ECOA, and ICGC/GASO.`,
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
