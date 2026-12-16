import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-phase-xi-xv-paused-cadence',
    title: 'GIEN Phase XI–XV Paused Cadence Architecture',
    description: 'Constitutional mechanics of Phase XI–XV AI governance under a paused Phase XV cadence and fabrication prohibition.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Phase XV', 'paused cadence', 'fabrication prohibition', 'invariant spine', 'zk-SNARK'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'constitutional'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nProvide a comprehensive analysis of the constitutional mechanics and supervisory architecture of Phase XI–XV AI governance under a paused Phase XV cadence and fabrication prohibition.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly addressing regulators and internal governance engineers.\\n\\nEnsure you include the following comprehensive components:\\n1. Cross-Epoch Invariant Stability: Detail how the invariant spine and supervisory recursion maintain cross-epoch invariant stability.\\n2. Evidence Chain Preservation: Explain how the evidence chain Genesis → D1–D10 → WR1 and zk-SNARK epoch-boundary proofs are preserved without extension.\\n3. Fabrication Constraints: Analyze how the fabrication prohibition constrains telemetry, Merkle roots, state-roots, attestation meshes, and treaty-grade artefacts.\\n4. Grounded Non-Telemetry Artefacts: Define what grounded, non-telemetry artefacts (e.g., invariant-spine commentary, epoch-boundary proof explanation, treaty-grade abstraction commentary, paused-cadence constitutional posture) can be produced that do not advance Phase XV.\\n5. Resumption Conditions: Outline what conditions and real Phase XV Day 11+ telemetry would be required to safely resume cadence and extend governance beyond Phase XV without relying on new attestation data today.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-phase-xi-xv-paused-cadence',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nProvide a comprehensive analysis of the constitutional mechanics and supervisory architecture of Phase XI–XV AI governance under a paused Phase XV cadence and fabrication prohibition.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly addressing regulators and internal governance engineers.\\n\\nEnsure you include the following comprehensive components:\\n1. Cross-Epoch Invariant Stability: Detail how the invariant spine and supervisory recursion maintain cross-epoch invariant stability.\\n2. Evidence Chain Preservation: Explain how the evidence chain Genesis → D1–D10 → WR1 and zk-SNARK epoch-boundary proofs are preserved without extension.\\n3. Fabrication Constraints: Analyze how the fabrication prohibition constrains telemetry, Merkle roots, state-roots, attestation meshes, and treaty-grade artefacts.\\n4. Grounded Non-Telemetry Artefacts: Define what grounded, non-telemetry artefacts (e.g., invariant-spine commentary, epoch-boundary proof explanation, treaty-grade abstraction commentary, paused-cadence constitutional posture) can be produced that do not advance Phase XV.\\n5. Resumption Conditions: Outline what conditions and real Phase XV Day 11+ telemetry would be required to safely resume cadence and extend governance beyond Phase XV without relying on new attestation data today.`,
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
