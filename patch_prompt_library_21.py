import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-weekly-supervisory-phase-vi-vii',
    title: 'GIEN Phase VI-δ/VII Weekly Supervisory Aggregation',
    description: 'Weekly supervisory aggregation and trend analysis of GIEN Phase VI-δ and Phase VII galactic-scale governance models.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase VII', 'weekly', 'Corpus Eternity', 'S_sys', 'DRILL-042'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'weekly', 'Phase VII'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a weekly supervisory aggregation and trend analysis of the GIEN Phase VI-δ planetary governance mesh and Phase VII galactic-scale governance models.

Ensure you include the following comprehensive components:
1. Systemic Risk & Coherence: Systemic-risk indices (G-SRI, C-SRI, CGR-I, CCR-I, S_sys), Composite Systemic Risk Index (S_sys), and CosmicCoherence.
2. zkML & Cryptography: zkML proof-pipeline latency, liveness, and performance; verification key rotation from vkFMv2 to vkFMv3.
3. Stress Testing & Remediation: Outcomes of stress-test drills DRILL-042 to DRILL-045; vulnerability GIEN-ZTAI-02 remediation status.
4. Compliance Drift: Cross-jurisdictional compliance-as-code mappings and compliance drift across AI and financial governance frameworks.
5. Phase VII Readiness: Readiness for Phase VII interstellar governance frameworks.
6. Deep-Time Attestation: Interpretive analysis of the Corpus Eternity Attestation governance saga and its forty-eight artefacts.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-weekly-supervisory-phase-vi-vii',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a weekly supervisory aggregation and trend analysis of the GIEN Phase VI-δ planetary governance mesh and Phase VII galactic-scale governance models.

Ensure you include the following comprehensive components:
1. Systemic Risk & Coherence: Systemic-risk indices (G-SRI, C-SRI, CGR-I, CCR-I, S_sys), Composite Systemic Risk Index (S_sys), and CosmicCoherence.
2. zkML & Cryptography: zkML proof-pipeline latency, liveness, and performance; verification key rotation from vkFMv2 to vkFMv3.
3. Stress Testing & Remediation: Outcomes of stress-test drills DRILL-042 to DRILL-045; vulnerability GIEN-ZTAI-02 remediation status.
4. Compliance Drift: Cross-jurisdictional compliance-as-code mappings and compliance drift across AI and financial governance frameworks.
5. Phase VII Readiness: Readiness for Phase VII interstellar governance frameworks.
6. Deep-Time Attestation: Interpretive analysis of the Corpus Eternity Attestation governance saga and its forty-eight artefacts.`,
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

