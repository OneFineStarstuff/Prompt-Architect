import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-iccc-pan-epoch-constitutional-renewal',
    title: 'GIEN Phase VI-δ & ICCC Pan-Epoch Constitutional Renewal',
    description: 'Comprehensive analysis of GIEN Phase VI-δ supervisory architecture and ICCC Pan-Epoch Constitutional Renewal (2125+).',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Phase VI-δ', 'ICCC', 'Pan-Epoch', 'Constitutional Renewal', 'Supervisory Closure', '2125+'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'deep-time', 'constitutional'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Provide a comprehensive conceptual, technical, and formal analysis of the GIEN Phase VI-δ supervisory architecture and ICCC Pan-Epoch Constitutional Renewal governance framework (2125+).

Format the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and executive leadership.

Ensure you include the following comprehensive components:
1. AI Governance & Control Programs: Regulator-ready AI governance and supervisory control programs specifically tailored for financial institutions.
2. Epochal Supervisory Closure (2026): Detailed GIEN Phase VI-δ supervisory artefacts and explicit Epochal Supervisory Closure procedures for Annual Cycle 2026.
3. ICCC Pan-Epoch Constitutional Renewal (2125+): Analysis of the ICCC pan-epoch constitutional renewal, detailing treaty continuity and multi-civilizational governance mechanisms across epochs and civilizations.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-iccc-pan-epoch-constitutional-renewal',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Provide a comprehensive conceptual, technical, and formal analysis of the GIEN Phase VI-δ supervisory architecture and ICCC Pan-Epoch Constitutional Renewal governance framework (2125+).

Format the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and executive leadership.

Ensure you include the following comprehensive components:
1. AI Governance & Control Programs: Regulator-ready AI governance and supervisory control programs specifically tailored for financial institutions.
2. Epochal Supervisory Closure (2026): Detailed GIEN Phase VI-δ supervisory artefacts and explicit Epochal Supervisory Closure procedures for Annual Cycle 2026.
3. ICCC Pan-Epoch Constitutional Renewal (2125+): Analysis of the ICCC pan-epoch constitutional renewal, detailing treaty continuity and multi-civilizational governance mechanisms across epochs and civilizations.`,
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

