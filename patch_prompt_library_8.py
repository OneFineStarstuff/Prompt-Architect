import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-weekly-supervisory-aggregation-phase-vi-vii',
    title: 'GIEN Weekly Supervisory Aggregation & Trend Analysis',
    description: 'Weekly supervisory aggregation and trend analysis for GIEN Phase VI-δ and Phase VII, covering systemic risk, stress tests, compliance drift, and the Corpus Eternity Attestation saga.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase VII', 'weekly', 'S_sys', 'Corpus Eternity Attestation'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'weekly', 'analysis'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Provide a weekly supervisory aggregation and trend analysis for the GIEN Phase VI-δ planetary governance mesh and Phase VII galactic-scale governance models.

Ensure you include the following components:
1. Risk Indices & Telemetry: Systemic-risk indices (G-SRI, C-SRI, CGR-I, CCR-I, S_sys) and zkML proof-pipeline performance.
2. Stress Testing: DRILL-042 to DRILL-045 stress-test outcomes.
3. Compliance Monitoring: Cross-jurisdictional compliance drift across AI and financial governance frameworks.
4. Future Governance Design: Design of Phase VII supervisory frameworks and deep-time succession protocols.
5. Corpus Eternity Analysis: Detailed interpretive analysis of the Corpus Eternity Attestation governance saga and its forty-eight artefacts.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-weekly-supervisory-aggregation-phase-vi-vii',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Provide a weekly supervisory aggregation and trend analysis for the GIEN Phase VI-δ planetary governance mesh and Phase VII galactic-scale governance models.

Ensure you include the following components:
1. Risk Indices & Telemetry: Systemic-risk indices (G-SRI, C-SRI, CGR-I, CCR-I, S_sys) and zkML proof-pipeline performance.
2. Stress Testing: DRILL-042 to DRILL-045 stress-test outcomes.
3. Compliance Monitoring: Cross-jurisdictional compliance drift across AI and financial governance frameworks.
4. Future Governance Design: Design of Phase VII supervisory frameworks and deep-time succession protocols.
5. Corpus Eternity Analysis: Detailed interpretive analysis of the Corpus Eternity Attestation governance saga and its forty-eight artefacts.`,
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

