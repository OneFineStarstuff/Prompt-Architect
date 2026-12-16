import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-comprehensive-g-sifi-ai-controls-briefing',
    title: 'GIEN Comprehensive G-SIFI AI Controls Briefing',
    description: 'Daily DevSecOps and AI governance briefing on AI controls, zkML, OSCAL 1.1.2, and multi-epoch GIEN governance up to Ω-GAR for G-SIFIs.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'G-SIFI', 'zkML', 'OSCAL', 'Ω-GAR', 'S_sys', 'Phase XIII', 'DevSecOps', 'WORM'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'G-SIFI', 'deep-time'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory and DevSecOps governance briefing on AI controls architecture and GIEN planetary governance for global systemically important financial institutions (G-SIFIs).

Format the output using <title>, <abstract>, and <content> tags, specifically tailored for regulators, internal governance engineers, and executive leadership.

Ensure you include the following comprehensive components:
1. Core AI Controls & Cryptography: Post-quantum WORM and Merkle-based audit logging, zkML guardrails, and zk-verified AI control pipelines.
2. Stack Operational Status & Remediation: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0. Include GIEN control domains 01–10 compliance, GIEN-ZTAI-02 vulnerability remediation progress, and Supervisory Digital Twin Panels 13–15 stress-test replay outcomes.
3. Systemic Risk & Machine-Readable Compliance: OSCAL 1.1.2 machine-readable controls and assessment results, OSCAL/OPA-Rego compliance-as-code mappings, and systemic-risk monitoring indices (S_sys, G-SRI, C-SRI).
4. Cross-Jurisdictional Regulatory Mappings: Detailed coverage across EU AI Act (Annex IV), NIST AI RMF 1.0 & AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
5. Multi-Epoch Architecture & Ω-GAR: GIEN Phase VI-δ through Phase XIII supervisory dossiers and sealed supervisory status reports. Detail Infinity Pillar governance, Supervisory Corpus Manifest SGR-028-CFE-2026-07-001, and the multiversal governance arc Phases X–XIII (including Ω-GAR dissolution rehearsals, GIEN-UNIFIED-CODEX-OMEGA, GIEN-EPITAPH-OMEGA, and GIEN-INVOCATION-OMEGA).`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-comprehensive-g-sifi-ai-controls-briefing',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory and DevSecOps governance briefing on AI controls architecture and GIEN planetary governance for global systemically important financial institutions (G-SIFIs).

Format the output using <title>, <abstract>, and <content> tags, specifically tailored for regulators, internal governance engineers, and executive leadership.

Ensure you include the following comprehensive components:
1. Core AI Controls & Cryptography: Post-quantum WORM and Merkle-based audit logging, zkML guardrails, and zk-verified AI control pipelines.
2. Stack Operational Status & Remediation: Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0. Include GIEN control domains 01–10 compliance, GIEN-ZTAI-02 vulnerability remediation progress, and Supervisory Digital Twin Panels 13–15 stress-test replay outcomes.
3. Systemic Risk & Machine-Readable Compliance: OSCAL 1.1.2 machine-readable controls and assessment results, OSCAL/OPA-Rego compliance-as-code mappings, and systemic-risk monitoring indices (S_sys, G-SRI, C-SRI).
4. Cross-Jurisdictional Regulatory Mappings: Detailed coverage across EU AI Act (Annex IV), NIST AI RMF 1.0 & AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI², SEC Rule 17a-4, and ICGC/GASO.
5. Multi-Epoch Architecture & Ω-GAR: GIEN Phase VI-δ through Phase XIII supervisory dossiers and sealed supervisory status reports. Detail Infinity Pillar governance, Supervisory Corpus Manifest SGR-028-CFE-2026-07-001, and the multiversal governance arc Phases X–XIII (including Ω-GAR dissolution rehearsals, GIEN-UNIFIED-CODEX-OMEGA, GIEN-EPITAPH-OMEGA, and GIEN-INVOCATION-OMEGA).`,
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

