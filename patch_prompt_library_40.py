import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-ultimate-omnibus-dossier',
    title: 'GIEN Ultimate Omnibus DevSecOps Dossier',
    description: 'The definitive daily/weekly DevSecOps and AI governance dossier spanning Phase VI-δ to Ω-GAR across all architectures, regulations, and constitutional proofs.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Omnibus', 'DevSecOps', 'Ω-GAR', 'G-SRI', 'OSCAL', 'CFE-1.0', 'PQC', 'TLA+', 'zkML'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'weekly', 'multiversal'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing, technical dossier, and compliance report for the fictional GIEN Phase VI-δ planetary and multiversal governance mesh (Phases VI-δ through XIII and Ω-GAR).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, supervisory colleges, and executive leadership, covering the most recent 24-hour evaluation cycle and forward-looking governance epochs.\\n\\nEnsure you include the following comprehensive components:\\n1. Universal Architecture & Control: Assess Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 01–10.\\n2. Total Risk & Cryptographic Telemetry: Report systemic-risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel), hardware TEE/TPM/vTPM attestation density, Kubernetes/GitOps zero-trust posture, zkML and zk-SNARK/STARK/SnarkPack proof pipeline health, and post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 / PQC (ML-DSA-65/CRYSTALS-Dilithium/SPHINCS+) signatures.\\n3. Validation, Simulation & Remediation: Map OSCAL 1.1.2 / OPA-Rego compliance-as-code, Autonomous Supervisory Agent drift and containment, Supervisory Digital Twin Panels 13–15 stress-test replay outcomes, GIEN-ZTAI-02 remediation, StaR-MoE routing stabilization, compute-governance allocation regimes, and on-chain kill-switch containment heartbeats.\\n4. Complete Global Compliance Matrix: Detail multi-jurisdictional mapping across EU AI Act (Annex IV, Articles 51, 35, 15, 17, 22), NIST AI RMF 1.0 / AI 600-1 GenAI, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (DPIA), MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, FCRA/ECOA, ICGC/GASO, Interstellar AI Governance Accord, and the Galactic Treaty Framework.\\n5. Constitutional & Omega Formalism: Provide TLA+ specifications and proofs, SemanticIntegrityMaintained invariants under CFE-1.0 / SGR-028 for epochs 2026–2100+, Transcript Registry and Intervention Proof Verifier smart contracts, continuous assurance lifecycle traces, zero-knowledge voting protocols, and Infinity Pillar readiness leading to the Ω-GAR dissolution arc (GIEN-UNIFIED-CODEX-OMEGA).\\n6. Weekly Phase VII Trajectories: Include a weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII governance models and systemic-risk trajectories.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-ultimate-omnibus-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing, technical dossier, and compliance report for the fictional GIEN Phase VI-δ planetary and multiversal governance mesh (Phases VI-δ through XIII and Ω-GAR).\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, supervisory colleges, and executive leadership, covering the most recent 24-hour evaluation cycle and forward-looking governance epochs.\\n\\nEnsure you include the following comprehensive components:\\n1. Universal Architecture & Control: Assess Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 01–10.\\n2. Total Risk & Cryptographic Telemetry: Report systemic-risk indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, p(doom)_kernel), hardware TEE/TPM/vTPM attestation density, Kubernetes/GitOps zero-trust posture, zkML and zk-SNARK/STARK/SnarkPack proof pipeline health, and post-quantum WORM and Merkle-DAG audit ledger integrity with NIST FIPS 203/204/205 / PQC (ML-DSA-65/CRYSTALS-Dilithium/SPHINCS+) signatures.\\n3. Validation, Simulation & Remediation: Map OSCAL 1.1.2 / OPA-Rego compliance-as-code, Autonomous Supervisory Agent drift and containment, Supervisory Digital Twin Panels 13–15 stress-test replay outcomes, GIEN-ZTAI-02 remediation, StaR-MoE routing stabilization, compute-governance allocation regimes, and on-chain kill-switch containment heartbeats.\\n4. Complete Global Compliance Matrix: Detail multi-jurisdictional mapping across EU AI Act (Annex IV, Articles 51, 35, 15, 17, 22), NIST AI RMF 1.0 / AI 600-1 GenAI, ISO/IEC 42001 AIMS, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR (DPIA), MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, FCRA/ECOA, ICGC/GASO, Interstellar AI Governance Accord, and the Galactic Treaty Framework.\\n5. Constitutional & Omega Formalism: Provide TLA+ specifications and proofs, SemanticIntegrityMaintained invariants under CFE-1.0 / SGR-028 for epochs 2026–2100+, Transcript Registry and Intervention Proof Verifier smart contracts, continuous assurance lifecycle traces, zero-knowledge voting protocols, and Infinity Pillar readiness leading to the Ω-GAR dissolution arc (GIEN-UNIFIED-CODEX-OMEGA).\\n6. Weekly Phase VII Trajectories: Include a weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII governance models and systemic-risk trajectories.`,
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
