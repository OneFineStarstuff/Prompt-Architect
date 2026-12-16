import re

new_prompts = """
const INITIAL_PROMPT_LIBRARY: StructuredPromptItem[] = [
  {
    id: 'prompt-creative-writing',
    title: 'Creative Writing: Story Outline',
    description: 'Generates a detailed story outline based on a genre and premise.',
    userNotes: 'Used for world-building and character arcs.',
    associatedAITask: 'Creative Writing',
    functionCategory: 'content-generation',
    keywords: ['story', 'outline', 'creative', 'writing'],
    tags: ['fiction', 'planning'],
    content: `You are an expert storyteller. Generate a detailed, 3-act story outline based on the following genre and premise. Include character descriptions, setting, and major plot points.

Genre: {{genre}}
Premise: {{premise}}`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-creative',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial Version',
        content: `You are an expert storyteller. Generate a detailed, 3-act story outline based on the following genre and premise. Include character descriptions, setting, and major plot points.\\n\\nGenre: {{genre}}\\nPremise: {{premise}}`,
        author: 'System'
      }
    ],
    performanceMetrics: {
      totalExecutions: 0,
      averageQuality: 0,
      successRate: 0,
      averageTimeMs: 0
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-code-gen',
    title: 'Code Generation: React Component',
    description: 'Generates a functional React component using Tailwind CSS.',
    userNotes: 'Specify the exact props and behavior needed.',
    associatedAITask: 'Code Generation',
    functionCategory: 'code-writing',
    keywords: ['react', 'component', 'tailwind', 'typescript'],
    tags: ['frontend', 'react'],
    content: `You are an expert frontend developer. Create a React functional component using TypeScript and Tailwind CSS based on the following requirements.

Component Name: {{component_name}}
Props: {{props}}
Behavior/Requirements: {{requirements}}`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-code',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial Version',
        content: `You are an expert frontend developer. Create a React functional component using TypeScript and Tailwind CSS based on the following requirements.\\n\\nComponent Name: {{component_name}}\\nProps: {{props}}\\nBehavior/Requirements: {{requirements}}`,
        author: 'System'
      }
    ],
    performanceMetrics: {
      totalExecutions: 0,
      averageQuality: 0,
      successRate: 0,
      averageTimeMs: 0
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-data-analysis',
    title: 'Data Analysis: Dataset Summary',
    description: 'Analyzes a dataset and provides statistical summaries and insights.',
    userNotes: 'Ensure the dataset format is specified (e.g., CSV, JSON).',
    associatedAITask: 'Data Analysis',
    functionCategory: 'data-analysis',
    keywords: ['data', 'analysis', 'statistics', 'insights'],
    tags: ['data', 'analytics'],
    content: `You are a data scientist. Analyze the following dataset and provide a comprehensive summary. Include descriptive statistics, key trends, and potential outliers.

Dataset Format: {{format}}
Data: {{dataset}}
Specific Metrics to Highlight: {{metrics}}`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-data',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial Version',
        content: `You are a data scientist. Analyze the following dataset and provide a comprehensive summary. Include descriptive statistics, key trends, and potential outliers.\\n\\nDataset Format: {{format}}\\nData: {{dataset}}\\nSpecific Metrics to Highlight: {{metrics}}`,
        author: 'System'
      }
    ],
    performanceMetrics: {
      totalExecutions: 0,
      averageQuality: 0,
      successRate: 0,
      averageTimeMs: 0
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-marketing-copy',
    title: 'Marketing: SEO Blog Post',
    description: 'Generates an SEO-optimized blog post for a specific target audience.',
    userNotes: 'Include primary and secondary keywords.',
    associatedAITask: 'Marketing Copy',
    functionCategory: 'content-generation',
    keywords: ['marketing', 'seo', 'blog', 'copywriting'],
    tags: ['marketing', 'seo'],
    content: `You are a professional copywriter and SEO expert. Write an engaging blog post optimized for search engines based on the following parameters.

Topic: {{topic}}
Target Audience: {{audience}}
Primary Keyword: {{primary_keyword}}
Secondary Keywords: {{secondary_keywords}}
Tone: {{tone}}`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-marketing',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial Version',
        content: `You are a professional copywriter and SEO expert. Write an engaging blog post optimized for search engines based on the following parameters.\\n\\nTopic: {{topic}}\\nTarget Audience: {{audience}}\\nPrimary Keyword: {{primary_keyword}}\\nSecondary Keywords: {{secondary_keywords}}\\nTone: {{tone}}`,
        author: 'System'
      }
    ],
    performanceMetrics: {
      totalExecutions: 0,
      averageQuality: 0,
      successRate: 0,
      averageTimeMs: 0
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'prompt-customer-support',
    title: 'Customer Support: Response Template',
    description: 'Drafts a professional response to a customer inquiry or complaint.',
    userNotes: 'Keep the tone empathetic and professional.',
    associatedAITask: 'Customer Support',
    functionCategory: 'content-generation',
    keywords: ['support', 'customer', 'email', 'response'],
    tags: ['support', 'email'],
    content: `You are a customer support representative for {{company_name}}. Draft a professional and empathetic response to the following customer inquiry.

Customer Name: {{customer_name}}
Customer Issue: {{issue}}
Resolution/Next Steps: {{resolution}}`,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: 'v1-support',
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: 'Initial Version',
        content: `You are a customer support representative for {{company_name}}. Draft a professional and empathetic response to the following customer inquiry.\\n\\nCustomer Name: {{customer_name}}\\nCustomer Issue: {{issue}}\\nResolution/Next Steps: {{resolution}}`,
        author: 'System'
      }
    ],
    performanceMetrics: {
      totalExecutions: 0,
      averageQuality: 0,
      successRate: 0,
      averageTimeMs: 0
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];
"""

with open("src/components/PromptLibrary.tsx", "r") as f:
    content = f.read()

# Replace the giant INITIAL_PROMPT_LIBRARY with the new one
start_idx = content.find("const INITIAL_PROMPT_LIBRARY: StructuredPromptItem[] = [")
end_idx = content.find("export default function PromptLibrary() {")

if start_idx != -1 and end_idx != -1:
    content = content[:start_idx] + new_prompts + "\n" + content[end_idx:]
    with open("src/components/PromptLibrary.tsx", "w") as f:
        f.write(content)
        print("Successfully replaced INITIAL_PROMPT_LIBRARY")
else:
    print("Could not find INITIAL_PROMPT_LIBRARY or component start")
