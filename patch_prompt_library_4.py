import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-devsecops-supervisory-phase-vi-delta',
    title: 'GIEN Phase VI-δ DevSecOps Supervisory Brief',
    description: 'Daily regulator-ready DevSecOps and AI governance supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Sentinel v2.4', 'Omni-Sentinel', 'Unified Supervisory Control Plane', 'G-SRI'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'DevSecOps'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps and AI governance supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.

Ensure you include the following components:
1. Core Metrics & Attestation: Systemic risk indices (S_sys, G-SRI, C-SRI), zero-trust TEE architecture, and attestation density.
2. Cryptography & Ledgers: zkML and zk-SNARK/STARK proof pipeline health, post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and ML-DSA-65 / CRYSTALS-Dilithium / SPHINCS+ signatures.
3. Compliance & Remediation: OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings, GIEN control domain 01–10 compliance, Supervisory Digital Twin Panels 13–15 stress-test replay outcomes, and GIEN-ZTAI-02 vulnerability remediation progress.
4. Regulatory Alignment: Cross-jurisdictional regulatory alignment across EU AI Act (including Annex IV and key Articles), NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
5. Timeframe: For the most recent 24-hour evaluation cycle and the 2026–2035 governance epoch.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-devsecops-supervisory-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps and AI governance supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.

Ensure you include the following components:
1. Core Metrics & Attestation: Systemic risk indices (S_sys, G-SRI, C-SRI), zero-trust TEE architecture, and attestation density.
2. Cryptography & Ledgers: zkML and zk-SNARK/STARK proof pipeline health, post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and ML-DSA-65 / CRYSTALS-Dilithium / SPHINCS+ signatures.
3. Compliance & Remediation: OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings, GIEN control domain 01–10 compliance, Supervisory Digital Twin Panels 13–15 stress-test replay outcomes, and GIEN-ZTAI-02 vulnerability remediation progress.
4. Regulatory Alignment: Cross-jurisdictional regulatory alignment across EU AI Act (including Annex IV and key Articles), NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
5. Timeframe: For the most recent 24-hour evaluation cycle and the 2026–2035 governance epoch.`,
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

