import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-daily-devsecops-supervisory-brief',
    title: 'GIEN Daily DevSecOps Supervisory Brief',
    description: 'Daily DevSecOps and AI governance supervisory brief for GIEN Phases VI-δ through XI and Ω-GAR, covering S_sys, zkML, and multi-jurisdictional mapping.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Ω-GAR', 'G-SIFI', 'OSCAL', 'zkML', 'PQC', 'S_sys', 'DevSecOps'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps and AI governance supervisory brief and technical specification for the GIEN planetary governance mesh Phases VI-δ through XI and Ω-GAR and the Omni-Sentinel Enterprise AI Governance Stack v2.4.

Format the output using <title>, <abstract>, and <content> tags, explicitly addressing global systemically important financial institutions (G-SIFIs) for the current filing day.

Ensure you include the following comprehensive components:
1. Operational & Control Domain Status: Detail the operational status of the 10 GIEN control domains and provide governance recommendations for G-SIFIs for the current filing day.
2. Systemic Risk & Vulnerability Remediation: Report on systemic risk indices (S_sys and auxiliary indices) and provide the explicit remediation status of vulnerability GIEN-ZTAI-02.
3. Cryptography & Hardware Security: Detail the health and performance of zero-knowledge compliance pipelines, post-quantum WORM audit logging, hardware TEE/vTPM attestation coherence, and zkML proof pipeline performance and latency.
4. Validation & Stress Testing: Include NIST OSCAL 1.1.2 machine-readable assessment-results validation and Supervisory Digital Twin Panels 13–15 stress-test replay outcomes.
5. Cross-Jurisdictional Regulatory Mapping: Provide complete compliance mapping across the EU AI Act, Fed SR 26-2, DORA, NIS2, ISO/IEC 42001, NIST AI RMF 1.0/AI 600-1, Basel III/IV, MAS/HKMA FEAT, FCA SMCR/Consumer Duty, SEC Rule 17a-4, GDPR, FCRA/ECOA, and ICGC/GASO accords.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-daily-devsecops-supervisory-brief',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps and AI governance supervisory brief and technical specification for the GIEN planetary governance mesh Phases VI-δ through XI and Ω-GAR and the Omni-Sentinel Enterprise AI Governance Stack v2.4.

Format the output using <title>, <abstract>, and <content> tags, explicitly addressing global systemically important financial institutions (G-SIFIs) for the current filing day.

Ensure you include the following comprehensive components:
1. Operational & Control Domain Status: Detail the operational status of the 10 GIEN control domains and provide governance recommendations for G-SIFIs for the current filing day.
2. Systemic Risk & Vulnerability Remediation: Report on systemic risk indices (S_sys and auxiliary indices) and provide the explicit remediation status of vulnerability GIEN-ZTAI-02.
3. Cryptography & Hardware Security: Detail the health and performance of zero-knowledge compliance pipelines, post-quantum WORM audit logging, hardware TEE/vTPM attestation coherence, and zkML proof pipeline performance and latency.
4. Validation & Stress Testing: Include NIST OSCAL 1.1.2 machine-readable assessment-results validation and Supervisory Digital Twin Panels 13–15 stress-test replay outcomes.
5. Cross-Jurisdictional Regulatory Mapping: Provide complete compliance mapping across the EU AI Act, Fed SR 26-2, DORA, NIS2, ISO/IEC 42001, NIST AI RMF 1.0/AI 600-1, Basel III/IV, MAS/HKMA FEAT, FCA SMCR/Consumer Duty, SEC Rule 17a-4, GDPR, FCRA/ECOA, and ICGC/GASO accords.`,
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

