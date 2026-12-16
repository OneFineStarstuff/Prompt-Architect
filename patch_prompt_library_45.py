import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-publication-grade-supervisory-dossier',
    title: 'GIEN Publication-Grade Supervisory Dossier',
    description: 'Publication-grade daily DevSecOps report synthesizing systemic risk across Phases VI-δ through XIII and Ω-GAR.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Publication-Grade', 'Phase VI-δ', 'G-SRI-VII', 'PQC', 'OSCAL', 'SGR-028', 'Ω-GAR'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and publication-grade technical and governance specification for the GIEN planetary governance mesh across Phases VI-δ through XIII and Ω-GAR.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, governance engineers, and executive leadership, emphasizing the most recent 24-hour evaluation cycle and emerging systemic-risk trends.\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture: Verify Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.\\n2. Advanced Telemetry: Report systemic-risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, G-SRI-VII, A-SRI, P-SRI, p(doom)), and evaluate StaR-MoE routing coherence and hardware attestation status.\\n3. Cryptographic Validation: Verify post-quantum cryptographic and zk-proof pipelines (ML-DSA-65, CRYSTALS-Dilithium, SPHINCS+, Merkle WORM ledgers, zkML, zk-SNARK, zk-STARK) and GIEN-ZTAI-02 vulnerability remediation.\\n4. Compliance as Code: Detail OSCAL/OPA-Rego validation results and provide cross-jurisdictional compliance mappings to EU AI Act Annex IV, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Articles 22/35), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO treaty frameworks.\\n5. Constitutional Operations: Anchor all analysis under constitutional invariants CFE-1.0 and Protocol SGR-028 for supervisory epochs 2026–2100+.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-publication-grade-supervisory-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and publication-grade technical and governance specification for the GIEN planetary governance mesh across Phases VI-δ through XIII and Ω-GAR.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, governance engineers, and executive leadership, emphasizing the most recent 24-hour evaluation cycle and emerging systemic-risk trends.\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture: Verify Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.\\n2. Advanced Telemetry: Report systemic-risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, G-SRI-VII, A-SRI, P-SRI, p(doom)), and evaluate StaR-MoE routing coherence and hardware attestation status.\\n3. Cryptographic Validation: Verify post-quantum cryptographic and zk-proof pipelines (ML-DSA-65, CRYSTALS-Dilithium, SPHINCS+, Merkle WORM ledgers, zkML, zk-SNARK, zk-STARK) and GIEN-ZTAI-02 vulnerability remediation.\\n4. Compliance as Code: Detail OSCAL/OPA-Rego validation results and provide cross-jurisdictional compliance mappings to EU AI Act Annex IV, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Articles 22/35), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO treaty frameworks.\\n5. Constitutional Operations: Anchor all analysis under constitutional invariants CFE-1.0 and Protocol SGR-028 for supervisory epochs 2026–2100+.`,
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
