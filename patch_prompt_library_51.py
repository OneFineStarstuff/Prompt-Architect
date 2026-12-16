import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-brief-v5-omnibus',
    title: 'GIEN Ultimate Omnibus Supervisory Dossier',
    description: 'Comprehensive daily regulator-ready multiversal DevSecOps and AI governance brief for GIEN Phases VI-δ through XIII and Ω-GAR, including deep compliance mappings and SDT Panels 13-15 outcomes.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Supervisory Brief', 'Phase VI-δ', 'G-SRI', 'OSCAL', 'Ω-GAR', 'TLA+', 'Multiversal', 'PQC', 'zkML'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'comprehensive', 'v5', 'omnibus'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing, technical dossier, and compliance report for the fictional GIEN planetary and multiversal governance mesh (Phases VI-δ through XIII and Ω-GAR).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for supervisory authorities, regulators, internal governance engineers, supervisory colleges, and executive leadership, covering the most recent 24-hour evaluation cycle and forward-looking governance epochs (2026–2035 and 2035–2100+).\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture & Telemetry: Focus on Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 01–10. Report systemic-risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel).\\n2. Attestation & Cryptography: Detail zero-trust and hardware TEE/TPM/vTPM attestation coherence and density. Validate zkML and zk-SNARK/STARK proof pipeline health and performance. Verify post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and PQC signatures.\\n3. Compliance as Code & Crosswalks: Detail OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings and validation results. Provide cross-/multi-jurisdictional regulatory and treaty-grade compliance mappings across EU AI Act (Annex IV, Articles 51, 35, 15, 17, 22), NIST AI RMF 1.0 / AI 600-1 / GenAI profile, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (incl. DPIA), MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, FCRA/ECOA, ICGC/GASO, Interstellar AI Governance Accord, and Galactic Treaty Framework.\\n4. Simulation & Stability: Provide Supervisory Digital Twin Panels 13–15 stress-test replay outcomes and deterministic Supervisory Digital Twin Replay Bundles. Report on GIEN-ZTAI-02 vulnerability remediation and StaR-MoE routing stabilization/Mixture-of-Experts stability.\\n5. Constitutional Operations: Detail verification of treaty-grade constitutional invariants under CFE-1.0 and Protocol SGR-028.\\n6. Strategic Synthesis: Provide long-horizon GIEN constitutional and governance architecture synthesis, along with strategic pathways and governance recommendations.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-brief-v5-omnibus',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing, technical dossier, and compliance report for the fictional GIEN planetary and multiversal governance mesh (Phases VI-δ through XIII and Ω-GAR).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for supervisory authorities, regulators, internal governance engineers, supervisory colleges, and executive leadership, covering the most recent 24-hour evaluation cycle and forward-looking governance epochs (2026–2035 and 2035–2100+).\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture & Telemetry: Focus on Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 01–10. Report systemic-risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel).\\n2. Attestation & Cryptography: Detail zero-trust and hardware TEE/TPM/vTPM attestation coherence and density. Validate zkML and zk-SNARK/STARK proof pipeline health and performance. Verify post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 primitives and PQC signatures.\\n3. Compliance as Code & Crosswalks: Detail OSCAL 1.1.2 / OPA-Rego compliance-as-code mappings and validation results. Provide cross-/multi-jurisdictional regulatory and treaty-grade compliance mappings across EU AI Act (Annex IV, Articles 51, 35, 15, 17, 22), NIST AI RMF 1.0 / AI 600-1 / GenAI profile, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (incl. DPIA), MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, FCRA/ECOA, ICGC/GASO, Interstellar AI Governance Accord, and Galactic Treaty Framework.\\n4. Simulation & Stability: Provide Supervisory Digital Twin Panels 13–15 stress-test replay outcomes and deterministic Supervisory Digital Twin Replay Bundles. Report on GIEN-ZTAI-02 vulnerability remediation and StaR-MoE routing stabilization/Mixture-of-Experts stability.\\n5. Constitutional Operations: Detail verification of treaty-grade constitutional invariants under CFE-1.0 and Protocol SGR-028.\\n6. Strategic Synthesis: Provide long-horizon GIEN constitutional and governance architecture synthesis, along with strategic pathways and governance recommendations.`,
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
