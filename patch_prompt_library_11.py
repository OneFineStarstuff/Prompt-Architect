import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-devsecops-supervisory-phase-vii',
    title: 'Phase VII GIEN Supervisory & Systemic-Risk Brief',
    description: 'Phase VII Daily Regulator-Ready DevSecOps, AI Governance, and Systemic-Risk Supervisory Brief.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VII', 'DevSecOps', 'systemic-risk', 'G-SRI-VII'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'Phase VII'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a Phase VII Daily Regulator-Ready DevSecOps, AI Governance, and Systemic-Risk Supervisory Brief for the Phase VII GIEN Governance Mesh.

Ensure you include the following components:
1. Constitutional & Risk Indices: Verification of all twelve constitutional invariants; updated systemic-risk indices (G-SRI-VII, A-SRI, P-SRI) with advisory and critical thresholds.
2. Attestation & zk-Proofs: Multi-region attestation coherence metrics across all RTEE nodes under Phase VII PCR policies; zk-proof pipeline health and latency (including zkMLProofLiveness-VII status and recursive aggregation performance).
3. Cryptographic Evidence: PQC-anchored WORM evidence chain integrity and Merkle anchoring to the Phase VII genesis root.
4. Regulatory Compliance: OSCAL-baseline compliance across global frameworks (ICGC, ICGC/GASO amendments, EU AI Act Annex IV, Basel III/IV SR 11-7 & SR 26-2, DORA, NIS2, GDPR Art. 22 & 35, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, ISO/IEC 42001, NIST AI RMF).
5. Stress Tests & DevSecOps: Supervisory Digital Twin replay and adversarial/perturbation scenarios; DevSecOps pipeline verification (pre-commit checks, PQC signing, OPA/Rego enforcement, attestation gates, Merkle commits).
6. Operational Outcomes: GIEN dashboard supervisory view; cross-jurisdictional compliance matrix status; and regulator-ready sealed daily submission package for the current supervisory day in Phase VII.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-devsecops-supervisory-phase-vii',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a Phase VII Daily Regulator-Ready DevSecOps, AI Governance, and Systemic-Risk Supervisory Brief for the Phase VII GIEN Governance Mesh.

Ensure you include the following components:
1. Constitutional & Risk Indices: Verification of all twelve constitutional invariants; updated systemic-risk indices (G-SRI-VII, A-SRI, P-SRI) with advisory and critical thresholds.
2. Attestation & zk-Proofs: Multi-region attestation coherence metrics across all RTEE nodes under Phase VII PCR policies; zk-proof pipeline health and latency (including zkMLProofLiveness-VII status and recursive aggregation performance).
3. Cryptographic Evidence: PQC-anchored WORM evidence chain integrity and Merkle anchoring to the Phase VII genesis root.
4. Regulatory Compliance: OSCAL-baseline compliance across global frameworks (ICGC, ICGC/GASO amendments, EU AI Act Annex IV, Basel III/IV SR 11-7 & SR 26-2, DORA, NIS2, GDPR Art. 22 & 35, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, ISO/IEC 42001, NIST AI RMF).
5. Stress Tests & DevSecOps: Supervisory Digital Twin replay and adversarial/perturbation scenarios; DevSecOps pipeline verification (pre-commit checks, PQC signing, OPA/Rego enforcement, attestation gates, Merkle commits).
6. Operational Outcomes: GIEN dashboard supervisory view; cross-jurisdictional compliance matrix status; and regulator-ready sealed daily submission package for the current supervisory day in Phase VII.`,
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

