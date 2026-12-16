import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-cosmic-attestation-dossier',
    title: 'GIEN Cosmic Attestation & Governance Dossier',
    description: 'Daily regulator-ready DevSecOps and AI governance report spanning Phase VI-δ to Ω-GAR, CFE-1.0, and Cosmic Attestation.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Cosmic Attestation Registry', 'CFE-1.0', 'TLA+', 'OSCAL', 'PQC', 'Ω-GAR', 'SGR-028'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'multiversal'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps and AI governance supervisory dossier, technical specification, and compliance report for the GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 across G-SIFIs, Global 2000, and Fortune 500 financial institutions from 2026 through 2100.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, supervisory colleges, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Operational & Systemic Risk: Verify all 10 GIEN control domains, systemic-risk telemetry (G-SRI and related indices), Autonomous Supervisory Agent drift and containment, and on-chain kill-switch and GIEN containment heartbeats.\\n2. Cryptography & Attestation: Detail post-quantum WORM/Merkle/PQC audit logging integrity, TPM/TEE/vTPM attestation coherence, zk-SNARK/SnarkPack and zkML proof pipeline health, and Kubernetes/GitOps zero-trust deployment posture.\\n3. Validation & Compliance Mappings: Map zero-trust AI governance architectures with OPA/Rego and OSCAL, Terraform multi-region deployment integrity, OSCAL 1.1.2-based assessment results and SSP JSON validation, and cross-jurisdictional alignment across EU AI Act (Annex IV, Articles 51, 35, 15, 17), NIST AI RMF 1.0, AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, and ICGC/GASO.\\n4. Constitutional & Cryptographic Governance: Provide treaty-grade analysis under the CFE-1.0 framework and SGR-028 protocol, including SemanticIntegrityMaintained invariants, TLA+ specifications and proofs, zk-proof transcript structures, supervisory stress-test drills, Transcript Registry and Intervention Proof Verifier smart contracts, continuous assurance lifecycle traces, zero-knowledge voting protocols, and treaty audit readiness.\\n5. Long-Horizon Architecture & Cosmic Archival: Synthesize GIEN constitutional architectures across phases VI-δ through XIII and Ω-GAR, including planetary/interstellar/civilizational compute-governance mechanisms, kill-switch hierarchies, recursive proof integrity, and archival status in the Cosmic Attestation Registry.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-cosmic-attestation-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nDesign a daily regulator-ready DevSecOps and AI governance supervisory dossier, technical specification, and compliance report for the GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 across G-SIFIs, Global 2000, and Fortune 500 financial institutions from 2026 through 2100.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, supervisory colleges, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Operational & Systemic Risk: Verify all 10 GIEN control domains, systemic-risk telemetry (G-SRI and related indices), Autonomous Supervisory Agent drift and containment, and on-chain kill-switch and GIEN containment heartbeats.\\n2. Cryptography & Attestation: Detail post-quantum WORM/Merkle/PQC audit logging integrity, TPM/TEE/vTPM attestation coherence, zk-SNARK/SnarkPack and zkML proof pipeline health, and Kubernetes/GitOps zero-trust deployment posture.\\n3. Validation & Compliance Mappings: Map zero-trust AI governance architectures with OPA/Rego and OSCAL, Terraform multi-region deployment integrity, OSCAL 1.1.2-based assessment results and SSP JSON validation, and cross-jurisdictional alignment across EU AI Act (Annex IV, Articles 51, 35, 15, 17), NIST AI RMF 1.0, AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, and ICGC/GASO.\\n4. Constitutional & Cryptographic Governance: Provide treaty-grade analysis under the CFE-1.0 framework and SGR-028 protocol, including SemanticIntegrityMaintained invariants, TLA+ specifications and proofs, zk-proof transcript structures, supervisory stress-test drills, Transcript Registry and Intervention Proof Verifier smart contracts, continuous assurance lifecycle traces, zero-knowledge voting protocols, and treaty audit readiness.\\n5. Long-Horizon Architecture & Cosmic Archival: Synthesize GIEN constitutional architectures across phases VI-δ through XIII and Ω-GAR, including planetary/interstellar/civilizational compute-governance mechanisms, kill-switch hierarchies, recursive proof integrity, and archival status in the Cosmic Attestation Registry.`,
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
