import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-analytical-governance-arc-phase-vi-to-xiii',
    title: 'GIEN Planetary-to-Multiversal Governance Arc Analysis',
    description: 'Comprehensive analytical explanation of the GIEN governance arc from Phase VI-δ through multiversal Phase X–XIII, Ω-GAR dissolution, and terminal memorials.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'multiversal', 'Phase VI-δ', 'Phase X-XIII', 'Ω-GAR', 'OSCAL', 'cryptographic lineages'],
    tags: ['governance', 'audit', 'analysis', 'multiversal', 'philosophy'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Provide a comprehensive analytical explanation and interpretation of the fictional GIEN planetary-to-multiversal governance arc from Phase VI-δ planetary governance through multiversal Phase X–XIII.

Ensure your analysis includes the following components:
1. Early Phases (VI-δ & VII): OSCAL 1.1.2 continuous monitoring and treaty-audit workflows; Phase VII foundational charter and civilizational mesh bootstrap with invariant stability modeling.
2. Intermediate Phases (VIII-IX): Cosmic and galactic governance charters, horizon scans, and Shadow Mesh Bootstraps.
3. Multiversal Phases (X-XIII): Multiversal governance architecture, recursive-proof scalability, and existential/universal risk indices.
4. Dissolution & Terminal Memorials (Ω-GAR): Ω-GAR dissolution rehearsals and reflections, the Unified Post-Dissolution Codex (GIEN-UNIFIED-CODEX-OMEGA), GIEN-EPITAPH-OMEGA, and GIEN-INVOCATION-OMEGA.
5. Philosophical & Cryptographic Context: Attention to governance architecture, cryptographic lineages, recursive-proof scalability, existential and universal risk indices, and the philosophical meaning of governance dissolution and terminal memorials for successor intelligences and treaty councils.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-analytical-governance-arc-phase-vi-to-xiii',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Provide a comprehensive analytical explanation and interpretation of the fictional GIEN planetary-to-multiversal governance arc from Phase VI-δ planetary governance through multiversal Phase X–XIII.

Ensure your analysis includes the following components:
1. Early Phases (VI-δ & VII): OSCAL 1.1.2 continuous monitoring and treaty-audit workflows; Phase VII foundational charter and civilizational mesh bootstrap with invariant stability modeling.
2. Intermediate Phases (VIII-IX): Cosmic and galactic governance charters, horizon scans, and Shadow Mesh Bootstraps.
3. Multiversal Phases (X-XIII): Multiversal governance architecture, recursive-proof scalability, and existential/universal risk indices.
4. Dissolution & Terminal Memorials (Ω-GAR): Ω-GAR dissolution rehearsals and reflections, the Unified Post-Dissolution Codex (GIEN-UNIFIED-CODEX-OMEGA), GIEN-EPITAPH-OMEGA, and GIEN-INVOCATION-OMEGA.
5. Philosophical & Cryptographic Context: Attention to governance architecture, cryptographic lineages, recursive-proof scalability, existential and universal risk indices, and the philosophical meaning of governance dissolution and terminal memorials for successor intelligences and treaty councils.`,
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

