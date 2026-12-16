import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-supervisory-college-galactic-accession-codex',
    title: 'Supervisory College Opening Brief: Galactic Accession',
    description: 'Supervisory College Opening Brief for Galactic Accession Codex staging, including long-horizon roadmap milestones and treaty-grade meta-governance.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Galactic Accession Codex', 'SGR-028', 'OSCAL', 'Ω-GAR'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'Accession Codex'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a Supervisory College Opening Brief for Galactic Accession Codex staging, focusing on a treaty-grade meta-governance roadmap and best practices.

Ensure you include the following components:
1. Long-Horizon Milestones: Long-horizon supervisory roadmap milestones for GIEN Phase VI-δ (epochs 2038–2100+).
2. Treaty Engine Readiness: Readiness of Inter-Civilizational Treaty Engines and Ω-GAR treaty engines.
3. Invariants & Proofs: OSCAL-anchored invariants mapped into treaty-engine clauses with replay-determinism proofs from Panels 13–15.
4. Framework Alignment: Compliance-mesh alignment across 14+ governance frameworks (EU AI Act, NIST AI RMF, DORA, ISO/IEC 42001, Basel, etc.).
5. Filings & Cross-References: Cross-references to SGR-028-CFE constitutional filings.
6. Best Practices: Best practices for structuring, sealing, archiving, and distributing regulator-ready opening briefs.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-supervisory-college-galactic-accession-codex',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a Supervisory College Opening Brief for Galactic Accession Codex staging, focusing on a treaty-grade meta-governance roadmap and best practices.

Ensure you include the following components:
1. Long-Horizon Milestones: Long-horizon supervisory roadmap milestones for GIEN Phase VI-δ (epochs 2038–2100+).
2. Treaty Engine Readiness: Readiness of Inter-Civilizational Treaty Engines and Ω-GAR treaty engines.
3. Invariants & Proofs: OSCAL-anchored invariants mapped into treaty-engine clauses with replay-determinism proofs from Panels 13–15.
4. Framework Alignment: Compliance-mesh alignment across 14+ governance frameworks (EU AI Act, NIST AI RMF, DORA, ISO/IEC 42001, Basel, etc.).
5. Filings & Cross-References: Cross-references to SGR-028-CFE constitutional filings.
6. Best Practices: Best practices for structuring, sealing, archiving, and distributing regulator-ready opening briefs.`,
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

