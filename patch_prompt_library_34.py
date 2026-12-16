import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-multiversal-daily-weekly-brief',
    title: 'GIEN Multiversal Daily & Weekly Supervisory Brief',
    description: 'Daily and weekly regulator-ready DevSecOps, AI governance, and systemic-risk briefs for GIEN Phases VI-δ through XIII and Ω-GAR.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'multiversal', 'Ω-GAR', 'p(doom)_kernel', 'vkFMv3', 'OSCAL', 'PQC'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'weekly'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign daily and weekly regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefs, compliance reports, and architectural analyses for the fictional GIEN planetary-to-multiversal governance mesh (Phases VI-δ through XIII and Ω-GAR).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for supervisory authorities and enterprise leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Governance & Cryptography: Detail governance architecture, cryptographic lineages, recursive-proof scalability, failure topologies, verification key rotation (vkFMv2→vkFMv3), hardware TEE/TPM/vTPM attestation, and post-quantum Merkle-DAG WORM ledgers.\\n2. Control Stacks & Workflows: Assess the Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and OSCAL 1.1.2 continuous monitoring and treaty-audit workflows.\\n3. Risk & Rehearsal Metrics: Report on systemic-risk telemetry (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel), zkML and zk-SNARK proof pipelines, Supervisory Digital Twin drills, and vulnerability GIEN-ZTAI-02 remediation.\\n4. Cross-Jurisdictional Mapping: Map compliance-as-code across EU AI Act, Fed SR 26-2, SR 11-7, DORA, NIS2, Basel III/IV, NIST AI RMF/AI 600-1, ISO/IEC 42001, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR/Consumer Duty, GDPR/FCRA/ECOA, SEC Rule 17a-4, and ICGC/GASO.\\n5. Omega Protocols: Outline Infinity Pillar readiness, Ω-GAR dissolution rehearsals, the Unified Post-Dissolution Codex (GIEN-UNIFIED-CODEX-OMEGA), GIEN-EPITAPH-OMEGA, GIEN-INVOCATION-OMEGA, and strategic pathways for enterprise leadership.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-multiversal-daily-weekly-brief',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign daily and weekly regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefs, compliance reports, and architectural analyses for the fictional GIEN planetary-to-multiversal governance mesh (Phases VI-δ through XIII and Ω-GAR).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for supervisory authorities and enterprise leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Governance & Cryptography: Detail governance architecture, cryptographic lineages, recursive-proof scalability, failure topologies, verification key rotation (vkFMv2→vkFMv3), hardware TEE/TPM/vTPM attestation, and post-quantum Merkle-DAG WORM ledgers.\\n2. Control Stacks & Workflows: Assess the Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and OSCAL 1.1.2 continuous monitoring and treaty-audit workflows.\\n3. Risk & Rehearsal Metrics: Report on systemic-risk telemetry (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel), zkML and zk-SNARK proof pipelines, Supervisory Digital Twin drills, and vulnerability GIEN-ZTAI-02 remediation.\\n4. Cross-Jurisdictional Mapping: Map compliance-as-code across EU AI Act, Fed SR 26-2, SR 11-7, DORA, NIS2, Basel III/IV, NIST AI RMF/AI 600-1, ISO/IEC 42001, MAS/HKMA FEAT and 2025 AI Risk Guidelines, FCA SMCR/Consumer Duty, GDPR/FCRA/ECOA, SEC Rule 17a-4, and ICGC/GASO.\\n5. Omega Protocols: Outline Infinity Pillar readiness, Ω-GAR dissolution rehearsals, the Unified Post-Dissolution Codex (GIEN-UNIFIED-CODEX-OMEGA), GIEN-EPITAPH-OMEGA, GIEN-INVOCATION-OMEGA, and strategic pathways for enterprise leadership.`,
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
