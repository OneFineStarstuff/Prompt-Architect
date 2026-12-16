import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-daily-supervisory-brief-full',
    title: 'GIEN Comprehensive Daily Supervisory Brief',
    description: 'Comprehensive daily regulator-ready DevSecOps and AI governance brief for the GIEN planetary governance mesh across Phases VI-δ through XIII and Ω-GAR.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Supervisory Brief', 'Phase VI-δ', 'G-SRI', 'OSCAL', 'SGR-028', 'Ω-GAR'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'comprehensive'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN planetary governance mesh Phases VI-δ through XIII and Ω-GAR.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture & Telemetry: Verify Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0, and report systemic-risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, G-SRI-VII, A-SRI, P-SRI, p(doom)) over the most recent 24-hour cycle.\\n2. Cryptographic Validation: Validate post-quantum cryptographic and zk-proof pipelines (ML-DSA-65, CRYSTALS-Dilithium, SPHINCS+, Merkle WORM ledgers, zkML, zk-SNARK, zk-STARK).\\n3. Compliance as Code: Detail OSCAL/OPA-Rego compliance-as-code mappings to EU AI Act, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, FCRA/ECOA, and ICGC/GASO.\\n4. Constitutional Operations & Readiness: Detail verification of constitutional invariants under CFE-1.0 and SGR-028, and preparation of regulator-ready briefs, compliance artefacts, and strategic roadmap updates for epochs 2026–2100+.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-daily-supervisory-brief-full',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical specification for the GIEN planetary governance mesh Phases VI-δ through XIII and Ω-GAR.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture & Telemetry: Verify Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0, and report systemic-risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, G-SRI-VII, A-SRI, P-SRI, p(doom)) over the most recent 24-hour cycle.\\n2. Cryptographic Validation: Validate post-quantum cryptographic and zk-proof pipelines (ML-DSA-65, CRYSTALS-Dilithium, SPHINCS+, Merkle WORM ledgers, zkML, zk-SNARK, zk-STARK).\\n3. Compliance as Code: Detail OSCAL/OPA-Rego compliance-as-code mappings to EU AI Act, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, FCRA/ECOA, and ICGC/GASO.\\n4. Constitutional Operations & Readiness: Detail verification of constitutional invariants under CFE-1.0 and SGR-028, and preparation of regulator-ready briefs, compliance artefacts, and strategic roadmap updates for epochs 2026–2100+.`,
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
