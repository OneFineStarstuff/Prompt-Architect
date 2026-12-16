import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-treaty-grade-day-n-brief',
    title: 'GIEN Treaty-Grade Day +N DevSecOps Brief',
    description: 'Deterministic, treaty-grade daily supervisory DevSecOps brief for GIEN (Phases VI-δ to Ω-GAR) at Day +N.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Treaty-Grade', 'Day +N', 'CFE-1.0', 'SGR-028', 'PQC', 'OSCAL', 'G-SRI'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily Supervisory and DevSecOps governance brief for the GIEN Planetary Governance Mesh, providing a specification-grade, deterministic, treaty-level status report for the latest day (Day +N) in the supervisory cadence.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, structuring the content as an extremely formal specification-grade, deterministic, treaty-grade governance report.\\n\\nEnsure you include the following comprehensive components:\\n1. Constitutional Operations: Detail stability of constitutional invariants under CFE-1.0 / SGR-028 across Phases VI-δ through XIII and Ω-GAR for constitutional epochs 2026–2035 and 2035–2100+.\\n2. Risk & Cryptography: Report systemic-risk telemetry indices (G-SRI, C-SRI, CGR-I, CCR-I, S_sys), and verify post-quantum cryptographic lineage continuity and integrity (CRYSTALS-Dilithium, Falcon, Merkle-anchored evidence chains, WORM ledgers).\\n3. Validation & Governance Controls: Map OSCAL 1.1.2-mapped SSP and assessment-results validation, zk-verified AI governance controls, and zkML / zk-SNARKs pipeline health (via Sentinel AI Governance Stack v2.4, Omni-Sentinel v4.0, Unified Supervisory Control Plane v3.0).\\n4. Multi-Jurisdictional Alignment: Provide cross-jurisdictional compliance status and matrices for EU AI Act Annex IV, NIST AI RMF 1.0 + GenAI Profile / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV (including SR 11-7/SR 26-2), DORA, NIS2, GDPR (Articles 22/35), FCRA/ECOA, MAS/HKMA FEAT, HKMA Fintech 2030 AI², FCA SMCR + Consumer Duty, SEC Rule 17a-4, and ICGC/GASO.\\n5. Replay & Strategic Alignment: Assess the readiness of constitutional filings and Guardian quarterly attestations, and detail deterministic Supervisory Digital Twin replay for the latest day (Day +N), including status, metrics, detected anomalies, and recommended governance actions.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-treaty-grade-day-n-brief',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a daily Supervisory and DevSecOps governance brief for the GIEN Planetary Governance Mesh, providing a specification-grade, deterministic, treaty-level status report for the latest day (Day +N) in the supervisory cadence.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, structuring the content as an extremely formal specification-grade, deterministic, treaty-grade governance report.\\n\\nEnsure you include the following comprehensive components:\\n1. Constitutional Operations: Detail stability of constitutional invariants under CFE-1.0 / SGR-028 across Phases VI-δ through XIII and Ω-GAR for constitutional epochs 2026–2035 and 2035–2100+.\\n2. Risk & Cryptography: Report systemic-risk telemetry indices (G-SRI, C-SRI, CGR-I, CCR-I, S_sys), and verify post-quantum cryptographic lineage continuity and integrity (CRYSTALS-Dilithium, Falcon, Merkle-anchored evidence chains, WORM ledgers).\\n3. Validation & Governance Controls: Map OSCAL 1.1.2-mapped SSP and assessment-results validation, zk-verified AI governance controls, and zkML / zk-SNARKs pipeline health (via Sentinel AI Governance Stack v2.4, Omni-Sentinel v4.0, Unified Supervisory Control Plane v3.0).\\n4. Multi-Jurisdictional Alignment: Provide cross-jurisdictional compliance status and matrices for EU AI Act Annex IV, NIST AI RMF 1.0 + GenAI Profile / AI 600-1, ISO/IEC 42001 AIMS, Basel III/IV (including SR 11-7/SR 26-2), DORA, NIS2, GDPR (Articles 22/35), FCRA/ECOA, MAS/HKMA FEAT, HKMA Fintech 2030 AI², FCA SMCR + Consumer Duty, SEC Rule 17a-4, and ICGC/GASO.\\n5. Replay & Strategic Alignment: Assess the readiness of constitutional filings and Guardian quarterly attestations, and detail deterministic Supervisory Digital Twin replay for the latest day (Day +N), including status, metrics, detected anomalies, and recommended governance actions.`,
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
