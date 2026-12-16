import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-devsecops-supervisory-phase-vi-xi-omega',
    title: 'GIEN Long-Horizon DevSecOps & Governance Brief',
    description: 'Daily supervisory DevSecOps and AI governance brief spanning Phase VI-δ through Phase XI and Ω-GAR, covering comprehensive risk, cryptographic, and regulatory indices.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase XI', 'Ω-GAR', 'systemic risk', 'OSCAL'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'brief', 'deep-time'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory DevSecOps and AI governance brief for GIEN Phase VI-δ through Phase XI and Ω-GAR.

Ensure you include the following comprehensive components:
1. Operational & Systemic Risk: Operational status of all ten GIEN control domains; systemic risk indices (S_sys, C-SRI, G-SRI) and governance-systemic risk trajectory.
2. Trust Architecture & zkML: Cryptographic trust architecture including post-quantum WORM/ML-DSA audit logging and post-quantum cryptographic sealing integrity; zero-trust deployment posture and RTEE/TEE/vTPM attestation coherence and health; zkML guardrails, compliance pipelines, and performance.
3. Machine-Readable Compliance: NIST OSCAL 1.1.2 machine-readable controls and OSCAL Assessment Results readiness; stress-test replay outcomes for Supervisory Digital Twin Panels 13–15.
4. Constitutional & Remediation Status: Constitutional invariants including SGR-028/CFE-1.0 and TLA+ verification status; remediation status of vulnerability GIEN-ZTAI-02 and other material issues.
5. Cross-Jurisdictional Regulatory Mapping: Compliance continuity across SR 11-7, SR 26-2, EU AI Act, DORA, NIS2, ISO/IEC 42001, Basel III/IV, GDPR (including Article 22), MAS FEAT, FCA SMCR, HKMA Fintech 2030, SEC Rule 17a-4, ECOA, and ICGC/GASO accords.
6. Multi-Epoch Roadmap & Horizon Scanning: Status of IMTA interstellar mesh topology (IMTA-1.0 to IMTA-2.0) and multi-epoch roadmap for GIEN Phase VI-δ, Phase XI, and Proto-Phase XII.
7. Early Warnings & Actions: Early warning indicators, existential risk P(doom) tiers, and recommended technical and supervisory actions for the next 24-hour cycle for global systemically important financial institutions (G-SIFIs).`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-devsecops-supervisory-phase-vi-xi-omega',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily supervisory DevSecOps and AI governance brief for GIEN Phase VI-δ through Phase XI and Ω-GAR.

Ensure you include the following comprehensive components:
1. Operational & Systemic Risk: Operational status of all ten GIEN control domains; systemic risk indices (S_sys, C-SRI, G-SRI) and governance-systemic risk trajectory.
2. Trust Architecture & zkML: Cryptographic trust architecture including post-quantum WORM/ML-DSA audit logging and post-quantum cryptographic sealing integrity; zero-trust deployment posture and RTEE/TEE/vTPM attestation coherence and health; zkML guardrails, compliance pipelines, and performance.
3. Machine-Readable Compliance: NIST OSCAL 1.1.2 machine-readable controls and OSCAL Assessment Results readiness; stress-test replay outcomes for Supervisory Digital Twin Panels 13–15.
4. Constitutional & Remediation Status: Constitutional invariants including SGR-028/CFE-1.0 and TLA+ verification status; remediation status of vulnerability GIEN-ZTAI-02 and other material issues.
5. Cross-Jurisdictional Regulatory Mapping: Compliance continuity across SR 11-7, SR 26-2, EU AI Act, DORA, NIS2, ISO/IEC 42001, Basel III/IV, GDPR (including Article 22), MAS FEAT, FCA SMCR, HKMA Fintech 2030, SEC Rule 17a-4, ECOA, and ICGC/GASO accords.
6. Multi-Epoch Roadmap & Horizon Scanning: Status of IMTA interstellar mesh topology (IMTA-1.0 to IMTA-2.0) and multi-epoch roadmap for GIEN Phase VI-δ, Phase XI, and Proto-Phase XII.
7. Early Warnings & Actions: Early warning indicators, existential risk P(doom) tiers, and recommended technical and supervisory actions for the next 24-hour cycle for global systemically important financial institutions (G-SIFIs).`,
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

