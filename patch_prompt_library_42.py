import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-guardian-attestation-dossier',
    title: 'GIEN Guardian Attestation & DevSecOps Brief',
    description: 'Comprehensive daily regulator-ready dossier aligning DevSecOps and AI governance with the Guardian Attestation readiness milestone.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Guardian Attestation', '2026-10-01', 'DevSecOps', 'G-SRI', 'OSCAL', 'PQC', 'zkML'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'attestation'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps and AI governance supervisory brief and technical specification for the fictional GIEN planetary governance mesh (Phase VI-δ through XIII and Ω-GAR) and associated Sentinel/Omni-Sentinel governance stacks.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Constitutional Operations & Validation: Verify GIEN control domains, constitutional invariants, and provide OSCAL 1.1.2-based SSP and assessment-results validation mapped against OPA/Rego compliance-as-code.\\n2. Risk & Simulation: Detail systemic-risk telemetry indices (S_sys, G-SRI, C-SRI, CCR-I, containment ring health), and assess replay determinism for Supervisory Digital Twin Panels 13–15.\\n3. Cryptography & Attestation: Report on hardware TEE/TPM/vTPM attestation density, PQC/Merkle WORM audit ledgers using NIST FIPS 203/204/205 primitives, and zk-verified AI controls (zkML/zk-SNARK/zk-STARK proof pipeline performance and liveness).\\n4. Multi-Jurisdictional Alignment: Supply cross-jurisdictional compliance matrices and treaty-grade alignment for EU AI Act (Annex IV, Articles 51, 35, 15, 17), NIST AI RMF 1.0, GenAI profile / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Articles 22/35), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.\\n5. Guardian Attestation & Horizon Synthesis: Detail supervisory readiness and treaty-grade submission packages, culminating in long-horizon GIEN constitutional and governance architecture synthesis, Guardian Attestation readiness around 2026-10-01, and a strategic roadmap for epochs 2026–2035 and 2035–2100+.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-guardian-attestation-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps and AI governance supervisory brief and technical specification for the fictional GIEN planetary governance mesh (Phase VI-δ through XIII and Ω-GAR) and associated Sentinel/Omni-Sentinel governance stacks.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Constitutional Operations & Validation: Verify GIEN control domains, constitutional invariants, and provide OSCAL 1.1.2-based SSP and assessment-results validation mapped against OPA/Rego compliance-as-code.\\n2. Risk & Simulation: Detail systemic-risk telemetry indices (S_sys, G-SRI, C-SRI, CCR-I, containment ring health), and assess replay determinism for Supervisory Digital Twin Panels 13–15.\\n3. Cryptography & Attestation: Report on hardware TEE/TPM/vTPM attestation density, PQC/Merkle WORM audit ledgers using NIST FIPS 203/204/205 primitives, and zk-verified AI controls (zkML/zk-SNARK/zk-STARK proof pipeline performance and liveness).\\n4. Multi-Jurisdictional Alignment: Supply cross-jurisdictional compliance matrices and treaty-grade alignment for EU AI Act (Annex IV, Articles 51, 35, 15, 17), NIST AI RMF 1.0, GenAI profile / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (Articles 22/35), FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.\\n5. Guardian Attestation & Horizon Synthesis: Detail supervisory readiness and treaty-grade submission packages, culminating in long-horizon GIEN constitutional and governance architecture synthesis, Guardian Attestation readiness around 2026-10-01, and a strategic roadmap for epochs 2026–2035 and 2035–2100+.`,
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
