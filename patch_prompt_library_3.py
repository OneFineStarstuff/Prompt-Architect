import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-governance-phase-xi-xii',
    title: 'GIEN Phase XI/XII Supervisory Governance Briefing',
    description: 'Daily supervisory governance briefing on AI controls architecture for G-SIFIs, covering Phase XI/Phase XII supervisory dossiers, post-quantum WORM/Merkle logs, and cross-jurisdictional compliance.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase XI', 'Phase XII', 'G-SIFIs', 'post-quantum', 'WORM', 'zkML', 'OSCAL'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'DevSecOps'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory governance briefing on AI controls architecture for global systemically important financial institutions (G-SIFIs) and daily Phase XI/Phase XII supervisory dossiers.

Ensure you include the following components:
1. Core Architecture & Cryptography: Emphasis on post-quantum WORM and Merkle-based audit logging, zkML guardrails, and zk-verified AI control pipelines.
2. Compliance & OSCAL Mapping: OSCAL 1.1.2 machine-readable controls and assessment results, cross-jurisdictional regulatory compliance mappings across at least 14 frameworks (including EU AI Act Annex IV, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO).
3. Risk & Epochs: Systemic-risk monitoring and G-SRI indices, sealed supervisory status reports for the most recent 24-hour period, and forward-looking supervisory epochs (2026–2100+).
4. Output Format: Regulator-ready technical and submission package structures using <title>, <abstract>, and <content> tags tailored for regulators, internal governance engineers, and executive leadership.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-governance-phase-xi-xii',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory governance briefing on AI controls architecture for global systemically important financial institutions (G-SIFIs) and daily Phase XI/Phase XII supervisory dossiers.

Ensure you include the following components:
1. Core Architecture & Cryptography: Emphasis on post-quantum WORM and Merkle-based audit logging, zkML guardrails, and zk-verified AI control pipelines.
2. Compliance & OSCAL Mapping: OSCAL 1.1.2 machine-readable controls and assessment results, cross-jurisdictional regulatory compliance mappings across at least 14 frameworks (including EU AI Act Annex IV, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO).
3. Risk & Epochs: Systemic-risk monitoring and G-SRI indices, sealed supervisory status reports for the most recent 24-hour period, and forward-looking supervisory epochs (2026–2100+).
4. Output Format: Regulator-ready technical and submission package structures using <title>, <abstract>, and <content> tags tailored for regulators, internal governance engineers, and executive leadership.`,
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

