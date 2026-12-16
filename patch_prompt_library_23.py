import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-ultimate-strategic-roadmap-dossier',
    title: 'GIEN Ultimate Strategic Roadmap & Supervisory Dossier',
    description: 'Publication-grade DevSecOps brief, strategic roadmap (2026-2100), and AI governance specifications for GIEN Phases VI-δ through XII and Ω-GAR.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'supervisory', 'Phase VI-δ', 'Phase XII', 'Ω-GAR', 'strategic roadmap', 'StaR-MoE', 'WORM', 'zkML'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'dossier', 'deep-time', 'G-SIFI'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps and AI governance supervisory brief, strategic roadmap, and publication-grade technical and governance specifications for the GIEN planetary governance mesh (Phases VI-δ through XII and Ω-GAR) and the Omni-Sentinel Enterprise AI Governance Stack and Sentinel AI Governance Suite across global systemically important financial institutions (2026–2100).

Format the output using <title>, <abstract>, and <content> tags, explicitly defining primary audiences (regulators, internal governance engineers, executive leadership), use cases, deliverable formats, and required technical depth.

Ensure you include the following comprehensive components:
1. Supervisory Governance & Strategic Roadmap (2026–2035): Guidance for GIEN Phase VI-δ, Sentinel AI Governance Stack v2.4, Omni-Sentinel v4.0, and Unified SCP v3.0. Include OSCAL 1.1.2 controls/assessment results, zk-verified AI controls, zkML proof pipelines, G-SRI/systemic-risk indices, and post-quantum WORM/Merkle audit logging.
2. Deep-Time Dossiers (Phase XI): Generation of daily Phase XI supervisory dossiers and sealed status reports for the most recent 24-hour period plus upcoming Phase XI epochs (2026–2100+).
3. Multiversal Extensions: Daily GIEN Phase XI and Phase XII supervisory governance and systemic-risk dossiers.
4. Technical Verification & Remediation: Verification covering GIEN control domains 01–10, GIEN-ZTAI-02 vulnerability remediation, S_sys, G-SRI, C-SRI indices, hardware TEE/vTPM attestation, StaR-MoE routing stabilization, zkML/zk-SNARK/STARK health, post-quantum WORM Merkle-DAG integrity using NIST FIPS 203/204/205, and SDT Panels 13–15 stress drill replays.
5. Cross-Jurisdictional Framework Mappings: Complete OSCAL 1.1.2 / OPA-Rego compliance-as-code mapping across EU AI Act (Annex IV, Arts 22/35/51/15/17), NIST AI RMF / AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT & 2025 AI Risk Guidelines, FCA SMCR & Consumer Duty, ECOA/FCRA, SEC Rule 17a-4, HKMA Fintech 2030 AI², and ICGC/GASO.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-ultimate-strategic-roadmap-dossier',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.
Design a daily regulator-ready DevSecOps and AI governance supervisory brief, strategic roadmap, and publication-grade technical and governance specifications for the GIEN planetary governance mesh (Phases VI-δ through XII and Ω-GAR) and the Omni-Sentinel Enterprise AI Governance Stack and Sentinel AI Governance Suite across global systemically important financial institutions (2026–2100).

Format the output using <title>, <abstract>, and <content> tags, explicitly defining primary audiences (regulators, internal governance engineers, executive leadership), use cases, deliverable formats, and required technical depth.

Ensure you include the following comprehensive components:
1. Supervisory Governance & Strategic Roadmap (2026–2035): Guidance for GIEN Phase VI-δ, Sentinel AI Governance Stack v2.4, Omni-Sentinel v4.0, and Unified SCP v3.0. Include OSCAL 1.1.2 controls/assessment results, zk-verified AI controls, zkML proof pipelines, G-SRI/systemic-risk indices, and post-quantum WORM/Merkle audit logging.
2. Deep-Time Dossiers (Phase XI): Generation of daily Phase XI supervisory dossiers and sealed status reports for the most recent 24-hour period plus upcoming Phase XI epochs (2026–2100+).
3. Multiversal Extensions: Daily GIEN Phase XI and Phase XII supervisory governance and systemic-risk dossiers.
4. Technical Verification & Remediation: Verification covering GIEN control domains 01–10, GIEN-ZTAI-02 vulnerability remediation, S_sys, G-SRI, C-SRI indices, hardware TEE/vTPM attestation, StaR-MoE routing stabilization, zkML/zk-SNARK/STARK health, post-quantum WORM Merkle-DAG integrity using NIST FIPS 203/204/205, and SDT Panels 13–15 stress drill replays.
5. Cross-Jurisdictional Framework Mappings: Complete OSCAL 1.1.2 / OPA-Rego compliance-as-code mapping across EU AI Act (Annex IV, Arts 22/35/51/15/17), NIST AI RMF / AI 600-1, ISO/IEC 42001, Basel III/IV, SR 11-7, SR 26-2, DORA, NIS2, GDPR, MAS/HKMA FEAT & 2025 AI Risk Guidelines, FCA SMCR & Consumer Duty, ECOA/FCRA, SEC Rule 17a-4, HKMA Fintech 2030 AI², and ICGC/GASO.`,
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

