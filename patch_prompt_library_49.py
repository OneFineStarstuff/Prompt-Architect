import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-brief-v3-guardian',
    title: 'GIEN Comprehensive Supervisory Brief v3 (Guardian Attestation)',
    description: 'Updated comprehensive daily regulator-ready brief incorporating Guardian Attestation readiness, expanded continuity protocols, SnarkPack aggregation, and phase XV horizon.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Supervisory Brief', 'Phase XV', 'G-SRI', 'OSCAL', 'S_sys', 'Ω-GAR', 'TLA+', 'SnarkPack', 'Guardian Attestation'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'comprehensive', 'v3'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical dossier summarizing GIEN planetary governance mesh Phases VI-δ through XV and Ω-GAR.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, executive leadership, and treaty secretariats.\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture & Telemetry: Report systemic risk telemetry indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, A-SRI, P-SRI, Δ_prop, kernel p(doom)) over the most recent cycle.\\n2. Constitutional & Continuity Operations: Detail verification of constitutional invariants under CFE-1.0 and Protocol SGR-028, and verify execution of continuity protocols CP-001 through CP-010.\\n3. Attestation & Remediation: Verify hardware TEE/vTPM attestation density across RTEE nodes and vulnerability remediation status for GIEN-ZTAI-02. Confirm Guardian Attestation readiness for 2026-10-01 (including dossier SGR-030-CFE-2026-10-01-XII).\\n4. Cryptographic Validation & Fairness: Detail zkML proving pipeline performance, SnarkPack aggregation efficiency, and post-quantum PQC WORM Merkle-DAG audit ledger integrity.\\n5. Compliance as Code: Detail OSCAL 1.1.2 / OPA Rego compliance-as-code mappings and cross-jurisdictional regulatory alignment (EU AI Act, US Fed SR 26-2 and SR 11-7, Basel III/IV, NIST AI RMF and NIST AI 600-1, ISO/IEC 42001, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, FCRA/ECOA, Interstellar AI Governance Accord, ICGC/GASO).\\n6. Simulation & Strategy: Provide SDT stress drills and Supervisory Digital Twin results (including DRILL-042 to DRILL-047 and Panels 13–15 scenarios). Output recommended supervisory actions and operational directives for the upcoming 24-hour cycle.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-brief-v3-guardian',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and technical dossier summarizing GIEN planetary governance mesh Phases VI-δ through XV and Ω-GAR.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for regulators, internal governance engineers, executive leadership, and treaty secretariats.\\n\\nEnsure you include the following comprehensive components:\\n1. Sentinel Architecture & Telemetry: Report systemic risk telemetry indices (S_sys, G-SRI, C-SRI, CGR-I, CCR-I, A-SRI, P-SRI, Δ_prop, kernel p(doom)) over the most recent cycle.\\n2. Constitutional & Continuity Operations: Detail verification of constitutional invariants under CFE-1.0 and Protocol SGR-028, and verify execution of continuity protocols CP-001 through CP-010.\\n3. Attestation & Remediation: Verify hardware TEE/vTPM attestation density across RTEE nodes and vulnerability remediation status for GIEN-ZTAI-02. Confirm Guardian Attestation readiness for 2026-10-01 (including dossier SGR-030-CFE-2026-10-01-XII).\\n4. Cryptographic Validation & Fairness: Detail zkML proving pipeline performance, SnarkPack aggregation efficiency, and post-quantum PQC WORM Merkle-DAG audit ledger integrity.\\n5. Compliance as Code: Detail OSCAL 1.1.2 / OPA Rego compliance-as-code mappings and cross-jurisdictional regulatory alignment (EU AI Act, US Fed SR 26-2 and SR 11-7, Basel III/IV, NIST AI RMF and NIST AI 600-1, ISO/IEC 42001, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, FCRA/ECOA, Interstellar AI Governance Accord, ICGC/GASO).\\n6. Simulation & Strategy: Provide SDT stress drills and Supervisory Digital Twin results (including DRILL-042 to DRILL-047 and Panels 13–15 scenarios). Output recommended supervisory actions and operational directives for the upcoming 24-hour cycle.`,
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
