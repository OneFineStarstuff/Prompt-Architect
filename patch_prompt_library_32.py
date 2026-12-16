import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-daily-supervisory-constitutional-analysis',
    title: 'GIEN Daily Supervisory & Constitutional Analysis',
    description: 'Daily supervisory and constitutional analysis for GIEN and Successor Epoch systems over the most recent 24-hour cycle.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Successor Epoch', 'Constitutional Analysis', 'G-SRI', 'zkML', 'OSCAL', 'ICGC', 'Galactic Treaty'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'constitutional', 'daily'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nProvide a comprehensive daily supervisory and constitutional analysis report for GIEN and Successor Epoch governance systems over the most recent 24-hour cycle.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for supervisory colleges, federation oversight bodies, and internal governance engineers.\\n\\nEnsure you include the following comprehensive components:\\n1. Governance Status & Continuity: Detail the supervisory governance status and continuity for GIEN Phases VI-δ, XI, and XII.\\n2. Systemic Risk & Health Metrics: Report on systemic-risk indices (G-SRI, propagation delta, 72-hour predictive propagation) and zkML proof pipeline health (including proof success rate).\\n3. Coherence & Replay Determinism: Provide OSCAL/OPA attestation coherence and supervisory digital twin replay status/bundles alongside OSCAL 1.1.2 control mappings.\\n4. Regulatory & Treaty Compliance: Map alignment across EU AI Act Annex IV, NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7 / SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, ICGC/GASO, the Interstellar AI Governance Accord, and the Galactic Treaty Framework.\\n5. Continuity Verification & Cryptography: Verify continuity against CP-001…CP-010, track the continuity chain extension (beyond the current 16-cycle chain toward the 30-day threshold), and detail cryptographic attestations (Merkle roots, WORM log hashes, zk-proof attestations, replay receipts).\\n6. Supervisory Closure & Resilience: Assess status relative to the Eternal Treaty Anchor, Supreme Oversight Charter, Federation Accession Codex, Oversight Continuity Index, and related sealed supervisory artifacts.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-daily-supervisory-constitutional-analysis',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nProvide a comprehensive daily supervisory and constitutional analysis report for GIEN and Successor Epoch governance systems over the most recent 24-hour cycle.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for supervisory colleges, federation oversight bodies, and internal governance engineers.\\n\\nEnsure you include the following comprehensive components:\\n1. Governance Status & Continuity: Detail the supervisory governance status and continuity for GIEN Phases VI-δ, XI, and XII.\\n2. Systemic Risk & Health Metrics: Report on systemic-risk indices (G-SRI, propagation delta, 72-hour predictive propagation) and zkML proof pipeline health (including proof success rate).\\n3. Coherence & Replay Determinism: Provide OSCAL/OPA attestation coherence and supervisory digital twin replay status/bundles alongside OSCAL 1.1.2 control mappings.\\n4. Regulatory & Treaty Compliance: Map alignment across EU AI Act Annex IV, NIST AI RMF 1.0 / AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7 / SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030 AI², SEC Rule 17a-4, ICGC/GASO, the Interstellar AI Governance Accord, and the Galactic Treaty Framework.\\n5. Continuity Verification & Cryptography: Verify continuity against CP-001…CP-010, track the continuity chain extension (beyond the current 16-cycle chain toward the 30-day threshold), and detail cryptographic attestations (Merkle roots, WORM log hashes, zk-proof attestations, replay receipts).\\n6. Supervisory Closure & Resilience: Assess status relative to the Eternal Treaty Anchor, Supreme Oversight Charter, Federation Accession Codex, Oversight Continuity Index, and related sealed supervisory artifacts.`,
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
