import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-multiversal-devsecops-supervisory-brief',
    title: 'GIEN Multiversal DevSecOps Supervisory Brief',
    description: 'Daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief for GIEN Phase VI-δ and multiversal governance phases.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'multiversal', 'DevSecOps', 'Phase VI-δ', 'G-SRI', 'OSCAL', 'PQC', 'Ω-GAR'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh and related GIEN multiversal governance phases.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and executive leadership, for the most recent 24-hour cycle and forward-looking governance epochs (2026–2035 and 2035–2100+).\\n\\nEnsure you include the following comprehensive components:\\n1. Control & Risk Architecture: Assess the Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, GIEN control domains 01–10, and systemic risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel).\\n2. Cryptography & Attestation: Detail zero-trust and hardware TEE/vTPM attestation coherence, zkML and zk-SNARK/STARK proof pipeline health and liveness, and post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and PQC signatures.\\n3. Compliance & Stress Testing: Map OSCAL 1.1.2 / OPA-Rego compliance-as-code, Supervisory Digital Twin Panels 13–15 stress-test replay outcomes, and GIEN-ZTAI-02 vulnerability remediation.\\n4. Multi-Jurisdictional Alignment: Provide cross-jurisdictional regulatory and treaty-grade compliance matrices across EU AI Act (including Annex IV), NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, ICGC/GASO, and Interstellar / Galactic treaty frameworks.\\n5. Constitutional & Long-Horizon Governance: Verify constitutional invariants under CFE-1.0 and Protocol SGR-028, and synthesize the long-horizon governance architecture and Infinity Pillar / Ω-GAR dissolution arc.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-multiversal-devsecops-supervisory-brief',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN Phase VI-δ planetary governance mesh and related GIEN multiversal governance phases.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and executive leadership, for the most recent 24-hour cycle and forward-looking governance epochs (2026–2035 and 2035–2100+).\\n\\nEnsure you include the following comprehensive components:\\n1. Control & Risk Architecture: Assess the Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, GIEN control domains 01–10, and systemic risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel).\\n2. Cryptography & Attestation: Detail zero-trust and hardware TEE/vTPM attestation coherence, zkML and zk-SNARK/STARK proof pipeline health and liveness, and post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and PQC signatures.\\n3. Compliance & Stress Testing: Map OSCAL 1.1.2 / OPA-Rego compliance-as-code, Supervisory Digital Twin Panels 13–15 stress-test replay outcomes, and GIEN-ZTAI-02 vulnerability remediation.\\n4. Multi-Jurisdictional Alignment: Provide cross-jurisdictional regulatory and treaty-grade compliance matrices across EU AI Act (including Annex IV), NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, ICGC/GASO, and Interstellar / Galactic treaty frameworks.\\n5. Constitutional & Long-Horizon Governance: Verify constitutional invariants under CFE-1.0 and Protocol SGR-028, and synthesize the long-horizon governance architecture and Infinity Pillar / Ω-GAR dissolution arc.`,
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

