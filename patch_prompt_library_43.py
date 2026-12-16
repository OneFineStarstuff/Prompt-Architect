import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-deep-future-interstellar-dossier',
    title: 'GIEN Deep-Future Interstellar Dossier',
    description: 'Daily sealed supervisory report and deep-future interstellar governance analysis spanning to 2250+ and the Galactic Governance Council.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'deep-future', 'interstellar', 'Ω-GAR', 'ICGC/GASO-II', 'Galactic Governance Council'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'daily', 'interstellar'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a comprehensive daily sealed supervisory status report and deep-future interstellar governance analysis for the GIEN governance mesh.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and the Galactic Governance Council.\\n\\nEnsure you include the following comprehensive components:\\n1. Current Cycle Telemetry (Phase VI-δ to XII): Detail systemic-risk indices (S_sys, G-SRI, C-SRI), TEE/vTPM attestation, zkML proof pipeline health, StaR-MoE routing stability, OSCAL 1.1.2 compliance scores, GIEN-ZTAI-02 remediations, and alignment across EU AI Act, NIST AI RMF, ISO/IEC 42001, Basel III/IV, SR 11-7/26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, HKMA Fintech 2030 AI², and ICGC/GASO.\\n2. Global Oversight to Ω-GAR (2081–2100+): Project continuous verification, audit cadences, ARI/IRRI metrics, and mandated hardening via the Global Audit Continuity Codex and Oversight Dashboards.\\n3. Supervisory Resilience Framework: Detail Safeguard Mode drills, recovery operations, the Supervisory Governance Atlas, stress-test catalogues, and recursive zk-proof validation of PQC-signed supervisory evidence chains.\\n4. Post-Ω-GAR Interstellar Governance (ICGC/GASO-II): Map the Galactic Supervisory Body Charter, referenda, legitimacy metrics (GLI, LIS), and long-term constitutional resilience.\\n5. Deep-Future Containment (2200-2250+): Analyze the Legitimacy Drift Register, Constitutional Health Continuity Codex, Deep-Future Treaty Codex, and superintelligence containment frameworks.\\n6. Interstellar Constitutional Blueprint: Design the Unified Deep-Future Containment & Alignment Blueprint governing multi-planetary, multi-species, superintelligent governance (GIEN + GGC) and its operations matrix.\\n7. Absolute Governance Control Plane: Synthesize codices (Duty, Obligation, Compliance, Validation, Accreditation, Charter, Constitutional, Supreme/Omega/Eternal/Infinite, Absolute, Singular, Prime, Origin), indices (CHI, GL, TA, AA, SR), enforcement cycles, and verification protocols ensuring quantum-safe, transparency-anchored constitutional stability beyond 2250.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-deep-future-interstellar-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a comprehensive daily sealed supervisory status report and deep-future interstellar governance analysis for the GIEN governance mesh.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for regulators, internal governance engineers, and the Galactic Governance Council.\\n\\nEnsure you include the following comprehensive components:\\n1. Current Cycle Telemetry (Phase VI-δ to XII): Detail systemic-risk indices (S_sys, G-SRI, C-SRI), TEE/vTPM attestation, zkML proof pipeline health, StaR-MoE routing stability, OSCAL 1.1.2 compliance scores, GIEN-ZTAI-02 remediations, and alignment across EU AI Act, NIST AI RMF, ISO/IEC 42001, Basel III/IV, SR 11-7/26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT, FCA SMCR, SEC Rule 17a-4, HKMA Fintech 2030 AI², and ICGC/GASO.\\n2. Global Oversight to Ω-GAR (2081–2100+): Project continuous verification, audit cadences, ARI/IRRI metrics, and mandated hardening via the Global Audit Continuity Codex and Oversight Dashboards.\\n3. Supervisory Resilience Framework: Detail Safeguard Mode drills, recovery operations, the Supervisory Governance Atlas, stress-test catalogues, and recursive zk-proof validation of PQC-signed supervisory evidence chains.\\n4. Post-Ω-GAR Interstellar Governance (ICGC/GASO-II): Map the Galactic Supervisory Body Charter, referenda, legitimacy metrics (GLI, LIS), and long-term constitutional resilience.\\n5. Deep-Future Containment (2200-2250+): Analyze the Legitimacy Drift Register, Constitutional Health Continuity Codex, Deep-Future Treaty Codex, and superintelligence containment frameworks.\\n6. Interstellar Constitutional Blueprint: Design the Unified Deep-Future Containment & Alignment Blueprint governing multi-planetary, multi-species, superintelligent governance (GIEN + GGC) and its operations matrix.\\n7. Absolute Governance Control Plane: Synthesize codices (Duty, Obligation, Compliance, Validation, Accreditation, Charter, Constitutional, Supreme/Omega/Eternal/Infinite, Absolute, Singular, Prime, Origin), indices (CHI, GL, TA, AA, SR), enforcement cycles, and verification protocols ensuring quantum-safe, transparency-anchored constitutional stability beyond 2250.`,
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
