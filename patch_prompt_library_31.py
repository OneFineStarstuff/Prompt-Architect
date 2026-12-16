import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-gien-guardian-attestation-2026-10-01',
    title: 'GIEN Phase XI–XII Guardian Attestation (2026-10-01)',
    description: 'Phase XI–XII Guardian Attestation readiness and supervisory continuity status for the 2026-10-01 Guardian Attestation.',
    functionCategory: 'governance-audit',
    keywords: ['GIEN', 'Phase XI', 'Phase XII', 'Guardian Attestation', '2026-10-01', 'OSCAL', 'ICGC', 'GASO'],
    tags: ['governance', 'audit', 'compliance', 'supervisory', 'attestation'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nProvide a comprehensive analysis of the Phase XI–XII Guardian Attestation readiness and supervisory continuity status for the 2026-10-01 Guardian Attestation.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for supervisory colleges and treaty bodies.\\n\\nEnsure you include the following comprehensive components:\\n1. Supervisory Action Memo: Formalize motions XII-DS-015+, XII-EXP-005, and pre-attestation stress cycles SCN-CMPS-02, SCN-FAL-02, SCN-IECCI-02.\\n2. Readiness & Integrity Status: Detail current invariant integrity, systemic-risk indices (G-SRI and containment rings), attestation coherence across 72 RTEE nodes, OSCAL-aligned compliance posture, digital twin replay determinism, and governance continuity into Proto-Phase XII.\\n3. Guardian Attestation Preparation Synopsis: Include OSCAL scaffolds, replay logs, audit annexes, and a treaty-grade continuity narrative aligned with the 2026-10-01 Guardian Attestation and governance calendars XI-CAL-002/003, XII-CAL-002/003.\\n4. ICGC/GASO Status: Report on Phase XI–XII supervisory continuity and Guardian Attestation readiness under ICGC/GASO frameworks, including EvidenceChain integrity and treaty-grade submission readiness.\\n5. Pre-Attestation Transmission: Provide a pre-attestation final review checklist and supervisory transmission preparation steps.\\n6. Guardian Audit Readiness Confirmation: Verify countersignatures, attestation success, and final regulator-ready archive status on 2026-10-01 for the supervisory transmission package.\\n7. Activation Milestone & Procedures: Detail the Guardian Attestation milestone and procedural steps for activating the Phase XI–XII Guardian Audit Readiness Confirmation on 2026-10-01, including activation conditions, updated supervisory or compliance requirements, countersignature requirements, and issuance workflow.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-gien-guardian-attestation-2026-10-01',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nProvide a comprehensive analysis of the Phase XI–XII Guardian Attestation readiness and supervisory continuity status for the 2026-10-01 Guardian Attestation.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, tailored for supervisory colleges and treaty bodies.\\n\\nEnsure you include the following comprehensive components:\\n1. Supervisory Action Memo: Formalize motions XII-DS-015+, XII-EXP-005, and pre-attestation stress cycles SCN-CMPS-02, SCN-FAL-02, SCN-IECCI-02.\\n2. Readiness & Integrity Status: Detail current invariant integrity, systemic-risk indices (G-SRI and containment rings), attestation coherence across 72 RTEE nodes, OSCAL-aligned compliance posture, digital twin replay determinism, and governance continuity into Proto-Phase XII.\\n3. Guardian Attestation Preparation Synopsis: Include OSCAL scaffolds, replay logs, audit annexes, and a treaty-grade continuity narrative aligned with the 2026-10-01 Guardian Attestation and governance calendars XI-CAL-002/003, XII-CAL-002/003.\\n4. ICGC/GASO Status: Report on Phase XI–XII supervisory continuity and Guardian Attestation readiness under ICGC/GASO frameworks, including EvidenceChain integrity and treaty-grade submission readiness.\\n5. Pre-Attestation Transmission: Provide a pre-attestation final review checklist and supervisory transmission preparation steps.\\n6. Guardian Audit Readiness Confirmation: Verify countersignatures, attestation success, and final regulator-ready archive status on 2026-10-01 for the supervisory transmission package.\\n7. Activation Milestone & Procedures: Detail the Guardian Attestation milestone and procedural steps for activating the Phase XI–XII Guardian Audit Readiness Confirmation on 2026-10-01, including activation conditions, updated supervisory or compliance requirements, countersignature requirements, and issuance workflow.`,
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
