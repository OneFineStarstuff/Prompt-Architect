import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-omega-multiversal-master-spec',
    title: 'GIEN Ω-GAR Multiversal Master Specification',
    description: 'All-encompassing multiversal DevSecOps and AI governance specification spanning GIEN Phases VI-δ through XIII and Ω-GAR.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase XIII', 'Ω-GAR', 'multiversal', 'OSCAL', 'S_sys', 'G-SIFI'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'deep-time', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design the ultimate supervisory governance specifications for GIEN Phase VI-δ through Phase XIII and Ω-GAR.

Format the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and executive leadership.

Ensure you include the following comprehensive components:
1. Weekly Aggregation & Trend Analysis: Planetary and galactic-scale governance models, systemic-risk indices (G-SRI, C-SRI, CGR-I, CCR-I, S_sys), zkML proof-pipeline performance, DRILL-042 to DRILL-045 outcomes, Phase VII deep-time succession, and Corpus Eternity Attestation saga.
2. Phase VI-δ Submission Package: Sealed Supervisory College Submission Package (XML wrapper, OSCAL JSON, deterministic replay bundles, PQC signatures) supporting cross-jurisdictional compliance (EU AI Act Annex IV, NIST AI RMF, ISO/IEC 42001, Basel III/IV, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030, SEC Rule 17a-4, ICGC/GASO).
3. Unified SCP v3.0 Daily Cycle: Status for GIEN Phase VI-δ (08:00 UTC archive transmission, Merkle/PQC validation, exception handling, 23:59 UTC Cycle Closure) and design of the Unified SCP v3.0 ledger suite.
4. Long-Horizon Interstellar Frameworks (Phases VII-XIII & X): Sentinel AI Governance Stack, Ω-GAR treaty engine, deep-time continuity metrics (CESI, Cosmological Drift Score, UCSI, UCI, Entanglement-Bound Coherence), and Eternal Corpus transmission.
5. Phase VII Daily DevSecOps Brief: Verification of constitutional invariants, updated systemic-risk indices (G-SRI-VII, A-SRI, P-SRI), multi-region attestation, PQC-anchored WORM chain integrity, and OSCAL-baseline compliance.
6. Master DevSecOps & Governance Brief (Phase VI-δ to XI & Ω-GAR): GIEN control domains, zero-trust deployment posture, existential risk P(doom) tiers, IMTA interstellar mesh topology, early warning indicators, and recommended technical/supervisory actions for the next 24-hour cycle for G-SIFIs.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-omega-multiversal-master-spec',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design the ultimate supervisory governance specifications for GIEN Phase VI-δ through Phase XIII and Ω-GAR.

Format the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and executive leadership.

Ensure you include the following comprehensive components:
1. Weekly Aggregation & Trend Analysis: Planetary and galactic-scale governance models, systemic-risk indices (G-SRI, C-SRI, CGR-I, CCR-I, S_sys), zkML proof-pipeline performance, DRILL-042 to DRILL-045 outcomes, Phase VII deep-time succession, and Corpus Eternity Attestation saga.
2. Phase VI-δ Submission Package: Sealed Supervisory College Submission Package (XML wrapper, OSCAL JSON, deterministic replay bundles, PQC signatures) supporting cross-jurisdictional compliance (EU AI Act Annex IV, NIST AI RMF, ISO/IEC 42001, Basel III/IV, DORA, NIS2, GDPR, FCRA/ECOA, MAS/HKMA FEAT, FCA SMCR, HKMA Fintech 2030, SEC Rule 17a-4, ICGC/GASO).
3. Unified SCP v3.0 Daily Cycle: Status for GIEN Phase VI-δ (08:00 UTC archive transmission, Merkle/PQC validation, exception handling, 23:59 UTC Cycle Closure) and design of the Unified SCP v3.0 ledger suite.
4. Long-Horizon Interstellar Frameworks (Phases VII-XIII & X): Sentinel AI Governance Stack, Ω-GAR treaty engine, deep-time continuity metrics (CESI, Cosmological Drift Score, UCSI, UCI, Entanglement-Bound Coherence), and Eternal Corpus transmission.
5. Phase VII Daily DevSecOps Brief: Verification of constitutional invariants, updated systemic-risk indices (G-SRI-VII, A-SRI, P-SRI), multi-region attestation, PQC-anchored WORM chain integrity, and OSCAL-baseline compliance.
6. Master DevSecOps & Governance Brief (Phase VI-δ to XI & Ω-GAR): GIEN control domains, zero-trust deployment posture, existential risk P(doom) tiers, IMTA interstellar mesh topology, early warning indicators, and recommended technical/supervisory actions for the next 24-hour cycle for G-SIFIs.`,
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

