import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-interstellar-supervisory-framework-phase-vi-xiii',
    title: 'GIEN Long-Horizon Interstellar AI Supervisory Framework',
    description: 'Design and technical governance specification for a long-horizon, interstellar AI supervisory framework across Phases VI-δ through XIII and the Eternal Corpus.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase XIII', 'Eternal Corpus', 'Ω-GAR', 'interstellar'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'interstellar', 'deep-time'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a technical governance specification for a long-horizon, interstellar AI supervisory and constitutional framework.

Ensure you cover the following components in detail:
1. Treaty Governance & Codex Inscription: Sentinel AI Governance Stack and Treaty Council Codex supervisory closure, Codex inscription mechanics, Ω-GAR treaty engine divergence resolution, Meta-Treaty Consultation Guide, and Treaty Council Quorum Dashboard.
2. Deep-Time Artefacts (XXII–XXIX): Epochal Retrospective Volume, Frontier Consolidation Monograph, Eternal Treaty Anchor, Supervisory College Reference Atlas, Supervisory College Cycle Closure Seal, and Trend-Analysis Annex.
3. Phase VI-δ & VII Treaty-Grade Governance: Cross-Artefact Dependency Matrix, Regulatory Panel Verification Protocol, Civilisational Continuity Protocol, Succession Charter, and Phase VII governance artefact analysis.
4. Phase VII–IX Interstellar Governance: Quorum dashboards, resilience annexes, succession and foundational charters, accession protocols, and epochal review governance across multi-epoch continuity.
5. Phase X Universal-Timescale Governance: Deep-time continuity metrics (CESI, Cosmological Drift Score, UCSI, UCI, Entanglement-Bound Coherence, Omega-Partition Resilience, Universal Drift Stability, Cosmological Horizon Resilience) and cryptographic sealing suitable for multi-galactic governance.
6. Phase XI–XIII Eschatological Governance: Eschatological options, succession protocols, reborn-cosmos governance (PESI, ESS resilience, Eternal Corpus integration), Terminal Archival Root Manifest, Eternal Corpus Discovery Guide and Preservation Codex, and Eternal Corpus Transmission Protocol.
7. Eternal Corpus Transmission & Beacon Signatures: Sealed, immutable archival corpus broadcast across causal remnants, rebirth cycles, entanglement-only channels, terminal physics, inter-universal substrates, and successor-era meta-corpus extensions.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-interstellar-supervisory-framework-phase-vi-xiii',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a technical governance specification for a long-horizon, interstellar AI supervisory and constitutional framework.

Ensure you cover the following components in detail:
1. Treaty Governance & Codex Inscription: Sentinel AI Governance Stack and Treaty Council Codex supervisory closure, Codex inscription mechanics, Ω-GAR treaty engine divergence resolution, Meta-Treaty Consultation Guide, and Treaty Council Quorum Dashboard.
2. Deep-Time Artefacts (XXII–XXIX): Epochal Retrospective Volume, Frontier Consolidation Monograph, Eternal Treaty Anchor, Supervisory College Reference Atlas, Supervisory College Cycle Closure Seal, and Trend-Analysis Annex.
3. Phase VI-δ & VII Treaty-Grade Governance: Cross-Artefact Dependency Matrix, Regulatory Panel Verification Protocol, Civilisational Continuity Protocol, Succession Charter, and Phase VII governance artefact analysis.
4. Phase VII–IX Interstellar Governance: Quorum dashboards, resilience annexes, succession and foundational charters, accession protocols, and epochal review governance across multi-epoch continuity.
5. Phase X Universal-Timescale Governance: Deep-time continuity metrics (CESI, Cosmological Drift Score, UCSI, UCI, Entanglement-Bound Coherence, Omega-Partition Resilience, Universal Drift Stability, Cosmological Horizon Resilience) and cryptographic sealing suitable for multi-galactic governance.
6. Phase XI–XIII Eschatological Governance: Eschatological options, succession protocols, reborn-cosmos governance (PESI, ESS resilience, Eternal Corpus integration), Terminal Archival Root Manifest, Eternal Corpus Discovery Guide and Preservation Codex, and Eternal Corpus Transmission Protocol.
7. Eternal Corpus Transmission & Beacon Signatures: Sealed, immutable archival corpus broadcast across causal remnants, rebirth cycles, entanglement-only channels, terminal physics, inter-universal substrates, and successor-era meta-corpus extensions.`,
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

