import re

with open('src/components/PromptLibrary.tsx', 'r') as f:
    content = f.read()

replacement = """    performanceMetrics: { totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-omni-sentinel-cognitive-execution-roadmap',
    title: 'Omni-Sentinel AI Safety & Governance Roadmap',
    description: 'Enterprise AI safety and governance roadmap detailing the Omni-Sentinel Cognitive Execution Environment, AGI containment, and RAG assurance.',
    functionCategory: 'governance-audit',
    keywords: ['Omni-Sentinel', 'AI Safety', 'AGI Containment', 'EU AI Act', 'NIST AI RMF', 'RAG'],
    tags: ['governance', 'safety', 'compliance', 'architecture', 'roadmap'],
    content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a comprehensive Omni-Sentinel Cognitive Execution Environment and enterprise AI safety and governance roadmap.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for enterprise leadership, AI safety researchers, and internal governance engineers.\\n\\nEnsure you include the following comprehensive components:\\n1. Global AI Governance Integration: Detail the integration of the EU AI Act, NIST AI RMF, and ISO 42001 into enterprise AI reference architectures.\\n2. AI Safety Research & Trajectories: Synthesize roadmaps for alignment, robustness, interpretability, adversarial attack defenses, and existential risk mitigation.\\n3. Omni-Sentinel Cognitive Execution: Outline the architecture and governance programs required for high-assurance Retrieval-Augmented Generation (RAG) systems.\\n4. Active Learning & Workflows: Design AI-driven workflow recommendation engines and active learning loops aligned with safety parameters.\\n5. AGI/ASI Containment: Provide a formal AGI/ASI containment risk assessment, detailing containment rings, systemic telemetry, and catastrophic failure mitigation protocols.`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-omni-sentinel-cognitive-execution-roadmap',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial creation',
        content: `You are the Lead Arch-Synthesist and Chief Supervisory Officer for the Galactic Sentinel Interstellar Mesh.\\nGenerate a comprehensive Omni-Sentinel Cognitive Execution Environment and enterprise AI safety and governance roadmap.\\n\\nFormat the output using <title>, <abstract>, and <content> tags, explicitly tailored for enterprise leadership, AI safety researchers, and internal governance engineers.\\n\\nEnsure you include the following comprehensive components:\\n1. Global AI Governance Integration: Detail the integration of the EU AI Act, NIST AI RMF, and ISO 42001 into enterprise AI reference architectures.\\n2. AI Safety Research & Trajectories: Synthesize roadmaps for alignment, robustness, interpretability, adversarial attack defenses, and existential risk mitigation.\\n3. Omni-Sentinel Cognitive Execution: Outline the architecture and governance programs required for high-assurance Retrieval-Augmented Generation (RAG) systems.\\n4. Active Learning & Workflows: Design AI-driven workflow recommendation engines and active learning loops aligned with safety parameters.\\n5. AGI/ASI Containment: Provide a formal AGI/ASI containment risk assessment, detailing containment rings, systemic telemetry, and catastrophic failure mitigation protocols.`,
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
