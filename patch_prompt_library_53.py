import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-brief-v7-weekly-aggregation',
    title: 'GIEN Master Multiversal Dossier v7 (Weekly Aggregation)',
    description: 'The ultimate DevSecOps and AI governance brief for GIEN, now incorporating weekly supervisory aggregation and trend analysis for Phase VI-δ and Phase VII systemic-risk trajectories.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Supervisory Brief', 'Phase VI-δ', 'Phase VII', 'G-SRI', 'OSCAL', 'Ω-GAR', 'TLA+', 'Multiversal', 'PQC', 'zkML', 'SnarkPack', 'Weekly Aggregation'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'weekly', 'comprehensive', 'v7', 'crypto-attestation'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing, technical roadmap, and compliance dossier for the fictional GIEN planetary and multiversal governance mesh and Omni-Sentinel Enterprise AI Governance Stack (including Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 01–10). Summarize the most recent 24-hour evaluation window ending at 09:00 UTC, plus weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII systemic-risk trajectories.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, supervisory authorities, governance engineers, supervisory colleges, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Systemic Risk, Liveness & Weekly Trends: Report systemic-risk telemetry and indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, G-SRI-VII, A-SRI, P-SRI, p(doom), p(doom)_kernel, Δ_drift, Δ_OSCAL). Explicitly include weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII systemic-risk trajectories.\\n2. Security & Network Posture: Detail GIEN-ZTAI-02 vulnerability remediation, StaR-MoE routing stabilization, Mixture-of-Experts stability, and Kubernetes/GitOps zero-trust deployment posture.\\n3. Deep Cryptography & Verification: Report zk-verified AI controls and zkML/zk-SNARK/STARK/SnarkPack proof pipeline health, performance, and liveness. Detail Merkle-anchored and post-quantum cryptography signed artefacts with NIST FIPS 203/204/205 primitives and PQC signatures (including ML-DSA-65, ML-DSA-87, CRYSTALS-Dilithium, SPHINCS+, Falcon-1024, SLH-DSA). Confirm WORM and Merkle-DAG audit ledger integrity.\\n4. Attestation & Invariants: Detail hardware and RTEE TEE/TPM/vTPM attestation coherence and density and PQC ledger continuity across all RTEE nodes. Detail verification of treaty-grade constitutional invariants under CFE-1.0 and Protocol SGR-028 via TLA+ specifications and proofs.\\n5. Simulation & Containment: Report on Autonomous Supervisory Agent drift and containment, and deterministic Supervisory Digital Twin Panels 13–15 stress-test and replay outcomes.\\n6. Compliance as Code: Provide OSCAL 1.1.2 and OPA-Rego compliance-as-code mappings and validation across fourteen regulatory and treaty-grade frameworks (EU AI Act, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, FCRA/ECOA, ICGC/GASO, Interstellar AI Governance Accord, Galactic Treaty Framework).\\n7. Advanced Governance Contracts & Strategy: Detail supervisory stress-test drills and choreography, Transcript Registry and Intervention Proof Verifier smart contracts, continuous assurance lifecycle traces, zero-knowledge voting protocols, and treaty audit readiness. Provide long-horizon GIEN constitutional and governance architecture synthesis for epochs 2026–2035 and 2035–2100+, along with strategic pathways and recommendations.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-brief-v7-weekly-aggregation',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory briefing, technical roadmap, and compliance dossier for the fictional GIEN planetary and multiversal governance mesh and Omni-Sentinel Enterprise AI Governance Stack (including Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN control domains 01–10). Summarize the most recent 24-hour evaluation window ending at 09:00 UTC, plus weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII systemic-risk trajectories.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, supervisory authorities, governance engineers, supervisory colleges, and executive leadership.\\n\\nEnsure you include the following comprehensive components:\\n1. Systemic Risk, Liveness & Weekly Trends: Report systemic-risk telemetry and indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, G-SRI-VII, A-SRI, P-SRI, p(doom), p(doom)_kernel, Δ_drift, Δ_OSCAL). Explicitly include weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII systemic-risk trajectories.\\n2. Security & Network Posture: Detail GIEN-ZTAI-02 vulnerability remediation, StaR-MoE routing stabilization, Mixture-of-Experts stability, and Kubernetes/GitOps zero-trust deployment posture.\\n3. Deep Cryptography & Verification: Report zk-verified AI controls and zkML/zk-SNARK/STARK/SnarkPack proof pipeline health, performance, and liveness. Detail Merkle-anchored and post-quantum cryptography signed artefacts with NIST FIPS 203/204/205 primitives and PQC signatures (including ML-DSA-65, ML-DSA-87, CRYSTALS-Dilithium, SPHINCS+, Falcon-1024, SLH-DSA). Confirm WORM and Merkle-DAG audit ledger integrity.\\n4. Attestation & Invariants: Detail hardware and RTEE TEE/TPM/vTPM attestation coherence and density and PQC ledger continuity across all RTEE nodes. Detail verification of treaty-grade constitutional invariants under CFE-1.0 and Protocol SGR-028 via TLA+ specifications and proofs.\\n5. Simulation & Containment: Report on Autonomous Supervisory Agent drift and containment, and deterministic Supervisory Digital Twin Panels 13–15 stress-test and replay outcomes.\\n6. Compliance as Code: Provide OSCAL 1.1.2 and OPA-Rego compliance-as-code mappings and validation across fourteen regulatory and treaty-grade frameworks (EU AI Act, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, FCRA/ECOA, ICGC/GASO, Interstellar AI Governance Accord, Galactic Treaty Framework).\\n7. Advanced Governance Contracts & Strategy: Detail supervisory stress-test drills and choreography, Transcript Registry and Intervention Proof Verifier smart contracts, continuous assurance lifecycle traces, zero-knowledge voting protocols, and treaty audit readiness. Provide long-horizon GIEN constitutional and governance architecture synthesis for epochs 2026–2035 and 2035–2100+, along with strategic pathways and recommendations.`,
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
