import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-g-sifi-ai-controls-dossier',
    title: 'GIEN G-SIFI AI Controls & Supervisory Dossier',
    description: 'Daily supervisory governance briefing and technical dossier on AI controls architecture for G-SIFIs, covering zkML, OSCAL, Phase XI/XII, and 14+ regulatory frameworks.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'G-SIFI', 'AI controls', 'zkML', 'OSCAL', 'WORM', 'Phase XI', 'Phase XII'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory governance briefing and technical dossier on AI controls architecture for global systemically important financial institutions (G-SIFIs).

Format the output using <title>, <abstract>, and <content> tags for regulators, internal governance engineers, and executive leadership.

Ensure you include the following comprehensive components:
1. Cryptographic Audit & Logging: Post-quantum WORM and Merkle-based audit logging, hardware TEE attestation density, and post-quantum WORM ledger integrity.
2. zkML & AI Control Pipelines: zkML guardrails, zk-verified AI control pipelines, and zkML proving pipeline health.
3. Machine-Readable Compliance: OSCAL 1.1.2 machine-readable controls and assessment results.
4. Cross-Jurisdictional Regulatory Mappings: Detailed alignment across at least 14 frameworks, including EU AI Act Annex IV, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
5. Systemic Risk & GIEN Controls: Systemic-risk monitoring and G-SRI indices, S_sys systemic risk posture, and GIEN control domains.
6. Autonomous Oversight & Safeguards: Autonomous supervisory agent drift and kill-switch readiness.
7. Multi-Epoch Dossiers: Daily Phase XI/Phase XII supervisory dossiers and sealed supervisory status reports for the most recent 24-hour period and forward-looking supervisory epochs (2026–2100+).`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-g-sifi-ai-controls-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory governance briefing and technical dossier on AI controls architecture for global systemically important financial institutions (G-SIFIs).

Format the output using <title>, <abstract>, and <content> tags for regulators, internal governance engineers, and executive leadership.

Ensure you include the following comprehensive components:
1. Cryptographic Audit & Logging: Post-quantum WORM and Merkle-based audit logging, hardware TEE attestation density, and post-quantum WORM ledger integrity.
2. zkML & AI Control Pipelines: zkML guardrails, zk-verified AI control pipelines, and zkML proving pipeline health.
3. Machine-Readable Compliance: OSCAL 1.1.2 machine-readable controls and assessment results.
4. Cross-Jurisdictional Regulatory Mappings: Detailed alignment across at least 14 frameworks, including EU AI Act Annex IV, NIST AI RMF 1.0 and AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR and Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
5. Systemic Risk & GIEN Controls: Systemic-risk monitoring and G-SRI indices, S_sys systemic risk posture, and GIEN control domains.
6. Autonomous Oversight & Safeguards: Autonomous supervisory agent drift and kill-switch readiness.
7. Multi-Epoch Dossiers: Daily Phase XI/Phase XII supervisory dossiers and sealed supervisory status reports for the most recent 24-hour period and forward-looking supervisory epochs (2026–2100+).`,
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

