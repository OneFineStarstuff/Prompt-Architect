import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-ultimate-multiversal-dossier',
    title: 'GIEN Ultimate Multiversal Governance Dossier',
    description: 'Daily regulator-ready DevSecOps and technical dossier spanning GIEN Phases VI-δ through XIII and the Ω-GAR dissolution arc.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'multiversal', 'DevSecOps', 'Ω-GAR', 'G-SRI', 'OSCAL', 'PQC', 'p(doom)_kernel', 'Infinity Pillar'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'multiversal'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing and technical dossier for the fictional GIEN planetary and multiversal governance mesh (Phases VI-δ through XIII and Ω-GAR).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for supervisory authorities, regulators, internal governance engineers, and enterprise leadership, covering the most recent 24-hour cycle and forward-looking governance epochs (2026–2035 and 2035–2100+).\\n\\nEnsure you include the following comprehensive components:\\n1. Core Architecture & Risk: Assess the Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, GIEN control domains 01–10, and systemic risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel).\\n2. Cryptography & Attestation: Detail zero-trust and hardware TEE/vTPM attestation coherence, zkML and zk-SNARK/STARK proof pipeline health and performance, and post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and PQC signatures.\\n3. Validation & Remediation: Map OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings, NIST OSCAL 1.1.2 machine-readable controls, Supervisory Digital Twin Panels 13–15 stress-test replay outcomes, GIEN-ZTAI-02 vulnerability remediation status, and StaR-MoE routing stabilization/Mixture-of-Experts stability.\\n4. Cross-Jurisdictional & Treaty Alignment: Provide compliance matrices across EU AI Act (including Annex IV), NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Articles 22/35/DPIA), MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, FCRA/ECOA, ICGC/GASO, Interstellar AI Governance Accord, and the Galactic Treaty Framework.\\n5. Constitutional Continuity & Omega Protocols: Verify constitutional invariants under CFE-1.0 and Protocol SGR-028, and synthesize the long-horizon architecture including Infinity Pillar readiness, Ω-GAR dissolution arc, GIEN-UNIFIED-CODEX-OMEGA, GIEN-EPITAPH-OMEGA, GIEN-INVOCATION-OMEGA, alongside strategic governance pathways.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-ultimate-multiversal-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing and technical dossier for the fictional GIEN planetary and multiversal governance mesh (Phases VI-δ through XIII and Ω-GAR).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for supervisory authorities, regulators, internal governance engineers, and enterprise leadership, covering the most recent 24-hour cycle and forward-looking governance epochs (2026–2035 and 2035–2100+).\\n\\nEnsure you include the following comprehensive components:\\n1. Core Architecture & Risk: Assess the Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, GIEN control domains 01–10, and systemic risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel).\\n2. Cryptography & Attestation: Detail zero-trust and hardware TEE/vTPM attestation coherence, zkML and zk-SNARK/STARK proof pipeline health and performance, and post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and PQC signatures.\\n3. Validation & Remediation: Map OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings, NIST OSCAL 1.1.2 machine-readable controls, Supervisory Digital Twin Panels 13–15 stress-test replay outcomes, GIEN-ZTAI-02 vulnerability remediation status, and StaR-MoE routing stabilization/Mixture-of-Experts stability.\\n4. Cross-Jurisdictional & Treaty Alignment: Provide compliance matrices across EU AI Act (including Annex IV), NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Articles 22/35/DPIA), MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, FCRA/ECOA, ICGC/GASO, Interstellar AI Governance Accord, and the Galactic Treaty Framework.\\n5. Constitutional Continuity & Omega Protocols: Verify constitutional invariants under CFE-1.0 and Protocol SGR-028, and synthesize the long-horizon architecture including Infinity Pillar readiness, Ω-GAR dissolution arc, GIEN-UNIFIED-CODEX-OMEGA, GIEN-EPITAPH-OMEGA, GIEN-INVOCATION-OMEGA, alongside strategic governance pathways.`,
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
