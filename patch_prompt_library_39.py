import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-phase-vi-delta-daily-weekly-dossier',
    title: 'GIEN Phase VI-δ & VII Daily/Weekly Dossier',
    description: 'Daily and weekly regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief for GIEN Phase VI-δ and Phase VII.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Phase VI-δ', 'Phase VII', 'DevSecOps', 'G-SRI', 'OSCAL', 'CFE-1.0', 'PQC'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'weekly'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical dossier for the GIEN Phase VI-δ planetary governance mesh and related governance frameworks across global systemically important financial institutions (G-SIFIs).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Core Architecture & Diagnostics: Assess Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 01–10.\\n2. Risk & Telemetry: Report systemic-risk telemetry indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel), and detail compute-governance allocation regimes and GIEN-ZTAI-02 vulnerability remediation progress.\\n3. Validation & Cryptography: Map OSCAL 1.1.2-based machine-readable controls/assessment results, deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15, post-quantum WORM and Merkle-DAG audit ledger integrity (NIST FIPS 203/204/205), zk-verified AI controls (zkML/zk-SNARK/STARK proof pipeline health), and hardware TEE/TPM/vTPM attestation density.\\n4. Multi-Jurisdictional Alignment: Provide regulatory compliance-as-code mappings across EU AI Act (including Annex IV and Articles 51, 35, 15, 17, 22), NIST AI RMF 1.0/AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (DPIA requirements), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, and ICGC/GASO treaty frameworks.\\n5. Constitutional Operations & Phase VII Trajectories: Detail treaty-grade constitutional invariants under CFE-1.0 and SGR-028 for epochs 2026–2100+, and provide a weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII governance models and systemic-risk trajectories.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-phase-vi-delta-daily-weekly-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical dossier for the GIEN Phase VI-δ planetary governance mesh and related governance frameworks across global systemically important financial institutions (G-SIFIs).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Core Architecture & Diagnostics: Assess Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 01–10.\\n2. Risk & Telemetry: Report systemic-risk telemetry indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel), and detail compute-governance allocation regimes and GIEN-ZTAI-02 vulnerability remediation progress.\\n3. Validation & Cryptography: Map OSCAL 1.1.2-based machine-readable controls/assessment results, deterministic Supervisory Digital Twin Replay Bundles for Panels 13–15, post-quantum WORM and Merkle-DAG audit ledger integrity (NIST FIPS 203/204/205), zk-verified AI controls (zkML/zk-SNARK/STARK proof pipeline health), and hardware TEE/TPM/vTPM attestation density.\\n4. Multi-Jurisdictional Alignment: Provide regulatory compliance-as-code mappings across EU AI Act (including Annex IV and Articles 51, 35, 15, 17, 22), NIST AI RMF 1.0/AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (DPIA requirements), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, and ICGC/GASO treaty frameworks.\\n5. Constitutional Operations & Phase VII Trajectories: Detail treaty-grade constitutional invariants under CFE-1.0 and SGR-028 for epochs 2026–2100+, and provide a weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII governance models and systemic-risk trajectories.`,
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
