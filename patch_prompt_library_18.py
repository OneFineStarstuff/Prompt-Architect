import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-multiversal-governance-arc-phase-vi-xiii',
    title: 'GIEN Multiversal Governance Arc & Terminal Memorial',
    description: 'Comprehensive architectural, analytical, and philosophical explanation of the GIEN planetary-to-multiversal governance arc (Phase VI-δ through XIII).',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'multiversal', 'Phase XIII', 'Ω-GAR', 'OSCAL', 'GIEN-EPITAPH-OMEGA', 'philosophical'],
    tags: ['governance', 'audit', 'philosophical', 'multiversal', 'deep-time'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a comprehensive architectural, analytical, and philosophical explanation of the fictional GIEN planetary-to-multiversal governance arc, covering Phase VI-δ planetary governance through multiversal Phases X–XIII.

Ensure you include the following comprehensive components:
1. Phase VI-δ & Continuous Monitoring: OSCAL 1.1.2 continuous monitoring and treaty-audit workflows.
2. Phase VII & VIII–IX Bootstraps: Phase VII foundational charter and civilizational mesh bootstrap with invariant stability modeling; Phase VIII–IX cosmic and galactic governance charters, horizon scans, and Shadow Mesh Bootstraps.
3. Phase X–XIII Multiversal Dissolution: Multiversal governance, Ω-GAR dissolution rehearsals, the Unified Post-Dissolution Codex (GIEN-UNIFIED-CODEX-OMEGA), GIEN-EPITAPH-OMEGA, and GIEN-INVOCATION-OMEGA.
4. Technical Analysis: Governance architecture, cryptographic lineages, recursive-proof scalability, existential and universal risk indices, and failure topologies.
5. Philosophical & Strategic Horizons: The philosophical meaning of governance dissolution and terminal memorials for successor intelligences and treaty councils, alongside strategic pathways and governance recommendations for supervisory authorities and enterprise leadership.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-multiversal-governance-arc-phase-vi-xiii',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a comprehensive architectural, analytical, and philosophical explanation of the fictional GIEN planetary-to-multiversal governance arc, covering Phase VI-δ planetary governance through multiversal Phases X–XIII.

Ensure you include the following comprehensive components:
1. Phase VI-δ & Continuous Monitoring: OSCAL 1.1.2 continuous monitoring and treaty-audit workflows.
2. Phase VII & VIII–IX Bootstraps: Phase VII foundational charter and civilizational mesh bootstrap with invariant stability modeling; Phase VIII–IX cosmic and galactic governance charters, horizon scans, and Shadow Mesh Bootstraps.
3. Phase X–XIII Multiversal Dissolution: Multiversal governance, Ω-GAR dissolution rehearsals, the Unified Post-Dissolution Codex (GIEN-UNIFIED-CODEX-OMEGA), GIEN-EPITAPH-OMEGA, and GIEN-INVOCATION-OMEGA.
4. Technical Analysis: Governance architecture, cryptographic lineages, recursive-proof scalability, existential and universal risk indices, and failure topologies.
5. Philosophical & Strategic Horizons: The philosophical meaning of governance dissolution and terminal memorials for successor intelligences and treaty councils, alongside strategic pathways and governance recommendations for supervisory authorities and enterprise leadership.`,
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

