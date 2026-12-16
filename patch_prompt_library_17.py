import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-devsecops-supervisory-specification-phase-vi-delta',
    title: 'GIEN Phase VI-δ DevSecOps & Governance Specification',
    description: 'Daily DevSecOps and AI governance supervisory brief and technical specification for GIEN Phase VI-δ, covering 24-hr and 2026-2035 epoch operations.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'DevSecOps', 'WORM', 'post-quantum', 'OSCAL'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'Phase VI-δ'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily DevSecOps and AI governance supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.

Ensure you include the following comprehensive components covering the most recent 24-hour evaluation cycle and the 2026–2035 governance epoch:
1. Systemic Risk & Controls: Systemic risk indices (S_sys, G-SRI, C-SRI) and GIEN control domain 01–10 compliance.
2. Trust & Attestation: Zero-trust TEE architecture and attestation density.
3. Cryptography & Ledgers: Post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and ML-DSA-65 / CRYSTALS-Dilithium / SPHINCS+ signatures.
4. zkML & Code Mappings: zkML and zk-SNARK/STARK proof pipeline health; OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings.
5. Stress Testing & Remediation: Supervisory Digital Twin Panels 13–15 stress-test replay outcomes and GIEN-ZTAI-02 vulnerability remediation progress.
6. Regulatory Alignment: Cross-jurisdictional regulatory alignment across EU AI Act (including Annex IV and key Articles), NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO treaty standards.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-devsecops-supervisory-specification-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily DevSecOps and AI governance supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.

Ensure you include the following comprehensive components covering the most recent 24-hour evaluation cycle and the 2026–2035 governance epoch:
1. Systemic Risk & Controls: Systemic risk indices (S_sys, G-SRI, C-SRI) and GIEN control domain 01–10 compliance.
2. Trust & Attestation: Zero-trust TEE architecture and attestation density.
3. Cryptography & Ledgers: Post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and ML-DSA-65 / CRYSTALS-Dilithium / SPHINCS+ signatures.
4. zkML & Code Mappings: zkML and zk-SNARK/STARK proof pipeline health; OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings.
5. Stress Testing & Remediation: Supervisory Digital Twin Panels 13–15 stress-test replay outcomes and GIEN-ZTAI-02 vulnerability remediation progress.
6. Regulatory Alignment: Cross-jurisdictional regulatory alignment across EU AI Act (including Annex IV and key Articles), NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO treaty standards.`,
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

