import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-devsecops-supervisory-dossier-phase-vi-delta',
    title: 'GIEN Phase VI-δ DevSecOps & Supervisory Dossier',
    description: 'Daily DevSecOps and AI governance supervisory brief, systemic risk telemetry, and technical dossier for GIEN Phase VI-δ.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'DevSecOps', 'telemetry', 'OSCAL', 'zkML', 'WORM', 'p(doom)_kernel'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'Phase VI-δ'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily DevSecOps and AI governance supervisory brief, systemic risk telemetry, and regulator-ready technical dossier for the GIEN Phase VI-δ planetary governance mesh and Omni-Sentinel/Sentinel governance stacks.

Ensure you include the following comprehensive components for the current filing day:
1. Operational & Systemic Risk: GIEN control domains 1–10; systemic risk indices (S_sys, G-SRI, C-SRI, p(doom)_kernel); compute-governance allocation regimes.
2. Trust & Cryptography: Hardware TEE/vTPM attestation density and coherence; post-quantum WORM Merkle-DAG ledger integrity; key rotation status (vkFMv2→vkFMv3).
3. zkML & Compliance: zkML proof pipeline latency and liveness; NIST OSCAL 1.1.2 zero-knowledge compliance pipelines; CFE-1.0/SGR-028 temporal logic invariants.
4. Stress Testing & Remediation: Supervisory Digital Twin stress drills and named scenarios (Red Dawn, Attestation Split, Cascading-06, Black-Unicorn-7, SDT Panels 13–15); vulnerability GIEN-ZTAI-02 remediation progress; active POA&M items.
5. Regulatory Alignment: Multi-/cross-jurisdictional regulatory compliance mapping across major global frameworks (EU AI Act, Fed SR 26-2, DORA, NIS2, Basel III/IV, NIST AI RMF/AI 600-1, MAS/HKMA FEAT, FCA SMCR/Consumer Duty, GDPR/FCRA/ECOA, SEC Rule 17a-4, ISO/IEC 42001, ICGC/GASO).`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-devsecops-supervisory-dossier-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily DevSecOps and AI governance supervisory brief, systemic risk telemetry, and regulator-ready technical dossier for the GIEN Phase VI-δ planetary governance mesh and Omni-Sentinel/Sentinel governance stacks.

Ensure you include the following comprehensive components for the current filing day:
1. Operational & Systemic Risk: GIEN control domains 1–10; systemic risk indices (S_sys, G-SRI, C-SRI, p(doom)_kernel); compute-governance allocation regimes.
2. Trust & Cryptography: Hardware TEE/vTPM attestation density and coherence; post-quantum WORM Merkle-DAG ledger integrity; key rotation status (vkFMv2→vkFMv3).
3. zkML & Compliance: zkML proof pipeline latency and liveness; NIST OSCAL 1.1.2 zero-knowledge compliance pipelines; CFE-1.0/SGR-028 temporal logic invariants.
4. Stress Testing & Remediation: Supervisory Digital Twin stress drills and named scenarios (Red Dawn, Attestation Split, Cascading-06, Black-Unicorn-7, SDT Panels 13–15); vulnerability GIEN-ZTAI-02 remediation progress; active POA&M items.
5. Regulatory Alignment: Multi-/cross-jurisdictional regulatory compliance mapping across major global frameworks (EU AI Act, Fed SR 26-2, DORA, NIS2, Basel III/IV, NIST AI RMF/AI 600-1, MAS/HKMA FEAT, FCA SMCR/Consumer Duty, GDPR/FCRA/ECOA, SEC Rule 17a-4, ISO/IEC 42001, ICGC/GASO).`,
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

