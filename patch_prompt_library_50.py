import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-brief-v4-gsifi',
    title: 'GIEN Comprehensive Supervisory Brief v4 (G-SIFI Readiness)',
    description: 'Updated comprehensive daily regulator-ready brief incorporating detailed zero-knowledge non-discrimination proofs, TLA+ invariant tracking, multi-region RTEE attestation, dynamic compute-governance, and specific G-SIFI readiness execution plans.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Supervisory Brief', 'Phase VI-δ', 'G-SRI', 'OSCAL', 'S_sys', 'Ω-GAR', 'TLA+', 'zkML', 'PQC', 'G-SIFI'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'comprehensive', 'v4', 'g-sifi'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical dossier for the GIEN Phase VI-δ planetary governance mesh and related phases (including Phase VII civilizational mesh and Ω-GAR), Omni-Sentinel Enterprise AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0. The brief must summarize the last 24-hour evaluation window ending at 09:00 UTC.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, executive leadership, and treaty secretariats.\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture & Telemetry: Report systemic risk telemetry and indices (S_sys, G-SRI, C-SRI, A-SRI, P-SRI, P(doom)_kernel, Δ_drift, Δ_OSCAL) over the most recent 24-hour cycle.\\n2. Constitutional Operations: Detail verification of constitutional invariants via TLA+ and ASA containment behavior across GIEN Control Domains 01–10.\\n3. Attestation & Remediation: Verify multi-region RTEE and hardware TEE/vTPM attestation coherence and density, including GIEN-ZTAI-02 remediation progress, vkFMv2→vkFMv3 key rotation, and gVisor sandbox performance.\\n4. Cryptographic Validation & Fairness: Detail zkML proof pipeline health, proving latency and fairness metrics including Disparate Impact Ratio (DI ≥ 0.800), migration from SNARKs to zk-STARKs, and zkML non-discrimination proofs for fair lending compliance. Verify post-quantum WORM/Merkle-DAG audit ledger integrity and PQC key rotation status (ML-DSA-87, Falcon-1024, SLH-DSA) under NIST FIPS 203/204/205.\\n5. Compliance as Code: Detail OSCAL 1.1.2-based cross-jurisdictional regulatory compliance and OSCAL-to-OPA policy automation (compliance-as-code mappings and crosswalk alignment across regulatory regimes such as EU AI Act, DORA, NIS2, GDPR, Basel III/IV, US Fed SR 26-2, SR 11-7, NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001:2023, MAS/HKMA FEAT, UK FCA SMCR & Consumer Duty, US FCRA/ECOA, SEC Rule 17a-4, ICGC/GASO accords).\\n6. Simulation & Strategy: Provide Supervisory Digital Twin stress-test and replay outcomes (Panels 13–15, DRILL-042..045, including DRILL-047 Black-Unicorn-7); dynamic compute-governance allocation between BASELINE and ELEVATED modes; early warning indicators; and recommended supervisory and technical actions and 24-hour execution plans for G-SIFIs, major financial entities, and treaty secretariats.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-brief-v4-gsifi',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical dossier for the GIEN Phase VI-δ planetary governance mesh and related phases (including Phase VII civilizational mesh and Ω-GAR), Omni-Sentinel Enterprise AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0. The brief must summarize the last 24-hour evaluation window ending at 09:00 UTC.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, executive leadership, and treaty secretariats.\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture & Telemetry: Report systemic risk telemetry and indices (S_sys, G-SRI, C-SRI, A-SRI, P-SRI, P(doom)_kernel, Δ_drift, Δ_OSCAL) over the most recent 24-hour cycle.\\n2. Constitutional Operations: Detail verification of constitutional invariants via TLA+ and ASA containment behavior across GIEN Control Domains 01–10.\\n3. Attestation & Remediation: Verify multi-region RTEE and hardware TEE/vTPM attestation coherence and density, including GIEN-ZTAI-02 remediation progress, vkFMv2→vkFMv3 key rotation, and gVisor sandbox performance.\\n4. Cryptographic Validation & Fairness: Detail zkML proof pipeline health, proving latency and fairness metrics including Disparate Impact Ratio (DI ≥ 0.800), migration from SNARKs to zk-STARKs, and zkML non-discrimination proofs for fair lending compliance. Verify post-quantum WORM/Merkle-DAG audit ledger integrity and PQC key rotation status (ML-DSA-87, Falcon-1024, SLH-DSA) under NIST FIPS 203/204/205.\\n5. Compliance as Code: Detail OSCAL 1.1.2-based cross-jurisdictional regulatory compliance and OSCAL-to-OPA policy automation (compliance-as-code mappings and crosswalk alignment across regulatory regimes such as EU AI Act, DORA, NIS2, GDPR, Basel III/IV, US Fed SR 26-2, SR 11-7, NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001:2023, MAS/HKMA FEAT, UK FCA SMCR & Consumer Duty, US FCRA/ECOA, SEC Rule 17a-4, ICGC/GASO accords).\\n6. Simulation & Strategy: Provide Supervisory Digital Twin stress-test and replay outcomes (Panels 13–15, DRILL-042..045, including DRILL-047 Black-Unicorn-7); dynamic compute-governance allocation between BASELINE and ELEVATED modes; early warning indicators; and recommended supervisory and technical actions and 24-hour execution plans for G-SIFIs, major financial entities, and treaty secretariats.`,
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
