import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-g-sifi-devsecops-supervisory-phase-vi-delta',
    title: 'GIEN G-SIFI DevSecOps & Governance Status Report',
    description: 'Daily DevSecOps and AI governance supervisory status report on GIEN Phase VI-δ and Sentinel v2.4 for G-SIFIs.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'G-SIFI', 'S_sys', 'OSCAL', 'POA&M'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily DevSecOps and AI governance supervisory status report on the GIEN Phase VI-δ planetary governance mesh and Sentinel AI Governance Stack v2.4 for global systemically important financial institutions (G-SIFIs).

Ensure you include the following comprehensive components:
1. Operational & Systemic Risk: Operational status across all ten GIEN control domains, current Global Systemic Risk Index (S_sys) value and thresholds, and systemic risk telemetry.
2. Cryptographic Integrity: Post-quantum WORM audit integrity, TEE/vTPM attestation coherence, and cryptographic trust architecture status.
3. zkML & OSCAL Compliance: zkML proof pipeline performance, and NIST OSCAL 1.1.2 validation and compliance results.
4. Stress Testing & Remediation: Active POA&M items, and Supervisory Digital Twin Panels 13–15 stress-test replay outcomes.
5. Regulatory Alignment: Cross-jurisdictional regulatory alignment for the current filing day.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-g-sifi-devsecops-supervisory-phase-vi-delta',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily DevSecOps and AI governance supervisory status report on the GIEN Phase VI-δ planetary governance mesh and Sentinel AI Governance Stack v2.4 for global systemically important financial institutions (G-SIFIs).

Ensure you include the following comprehensive components:
1. Operational & Systemic Risk: Operational status across all ten GIEN control domains, current Global Systemic Risk Index (S_sys) value and thresholds, and systemic risk telemetry.
2. Cryptographic Integrity: Post-quantum WORM audit integrity, TEE/vTPM attestation coherence, and cryptographic trust architecture status.
3. zkML & OSCAL Compliance: zkML proof pipeline performance, and NIST OSCAL 1.1.2 validation and compliance results.
4. Stress Testing & Remediation: Active POA&M items, and Supervisory Digital Twin Panels 13–15 stress-test replay outcomes.
5. Regulatory Alignment: Cross-jurisdictional regulatory alignment for the current filing day.`,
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

