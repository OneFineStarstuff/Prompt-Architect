import re

new_prompts = """const INITIAL_PROMPT_LIBRARY: StructuredPromptItem[] = [
  {
    id: 'prompt-creative-writing', title: 'Creative Writing: Story Outline', description: 'Generates a detailed story outline.', userNotes: 'Used for world-building.', associatedAITask: 'Creative Writing', functionCategory: 'content-generation', keywords: ['story'], tags: ['fiction'], content: `You are an expert storyteller. Generate a detailed, 3-act story outline based on:\\n\\nGenre: {{genre}}\\nPremise: {{premise}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `You are an expert storyteller. Generate a detailed, 3-act story outline based on:\\n\\nGenre: {{genre}}\\nPremise: {{premise}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-code-gen', title: 'Code Generation: React Component', description: 'Generates a functional React component.', userNotes: 'Specify exact props.', associatedAITask: 'Code Generation', functionCategory: 'code-writing', keywords: ['react', 'component'], tags: ['frontend'], content: `Create a React component:\\n\\nName: {{component_name}}\\nProps: {{props}}\\nRequirements: {{requirements}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Create a React component:\\n\\nName: {{component_name}}\\nProps: {{props}}\\nRequirements: {{requirements}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-data-analysis', title: 'Data Analysis: Dataset Summary', description: 'Analyzes a dataset.', userNotes: 'Ensure format is specified.', associatedAITask: 'Data Analysis', functionCategory: 'data-analysis', keywords: ['data', 'analysis'], tags: ['data'], content: `Analyze this dataset:\\n\\nFormat: {{format}}\\nData: {{dataset}}\\nMetrics: {{metrics}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Analyze this dataset:\\n\\nFormat: {{format}}\\nData: {{dataset}}\\nMetrics: {{metrics}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-marketing-copy', title: 'Marketing: SEO Blog Post', description: 'Generates an SEO blog post.', userNotes: 'Include keywords.', associatedAITask: 'Marketing Copy', functionCategory: 'content-generation', keywords: ['marketing', 'seo'], tags: ['marketing'], content: `Write an SEO blog post:\\n\\nTopic: {{topic}}\\nAudience: {{audience}}\\nPrimary Keyword: {{primary_keyword}}\\nTone: {{tone}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Write an SEO blog post:\\n\\nTopic: {{topic}}\\nAudience: {{audience}}\\nPrimary Keyword: {{primary_keyword}}\\nTone: {{tone}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-customer-support', title: 'Customer Support: Email', description: 'Drafts a support response.', userNotes: 'Empathetic tone.', associatedAITask: 'Customer Support', functionCategory: 'content-generation', keywords: ['support'], tags: ['support'], content: `Draft a response:\\n\\nCustomer: {{customer_name}}\\nIssue: {{issue}}\\nResolution: {{resolution}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Draft a response:\\n\\nCustomer: {{customer_name}}\\nIssue: {{issue}}\\nResolution: {{resolution}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-summarization', title: 'Summarization: Executive Summary', description: 'Creates an executive summary.', userNotes: 'Keep it concise.', associatedAITask: 'Summarization', functionCategory: 'content-generation', keywords: ['summary'], tags: ['business'], content: `Summarize the following document into a 1-page executive summary:\\n\\nDocument: {{document_text}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Summarize the following document into a 1-page executive summary:\\n\\nDocument: {{document_text}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-translation', title: 'Translation: Technical Doc', description: 'Translates technical documentation.', userNotes: 'Preserve code blocks.', associatedAITask: 'Translation', functionCategory: 'content-generation', keywords: ['translation'], tags: ['technical'], content: `Translate the following technical text from {{source_lang}} to {{target_lang}}, preserving all markdown and code blocks:\\n\\nText: {{source_text}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Translate the following technical text from {{source_lang}} to {{target_lang}}, preserving all markdown and code blocks:\\n\\nText: {{source_text}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-brainstorm', title: 'Brainstorming: Product Ideas', description: 'Generates product ideas.', userNotes: 'Encourage out-of-the-box thinking.', associatedAITask: 'Brainstorming', functionCategory: 'brainstorming', keywords: ['ideas', 'product'], tags: ['ideation'], content: `Brainstorm {{num_ideas}} innovative product ideas for the following target market:\\n\\nTarget Market: {{target_market}}\\nConstraints: {{constraints}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Brainstorm {{num_ideas}} innovative product ideas for the following target market:\\n\\nTarget Market: {{target_market}}\\nConstraints: {{constraints}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-code-review', title: 'Code Review: Security Audit', description: 'Reviews code for security vulnerabilities.', userNotes: 'Focus on OWASP Top 10.', associatedAITask: 'Code Review', functionCategory: 'code-writing', keywords: ['security', 'review', 'code'], tags: ['security'], content: `Review the following {{language}} code for security vulnerabilities. Focus on OWASP top 10:\\n\\nCode:\\n{{code_snippet}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Review the following {{language}} code for security vulnerabilities. Focus on OWASP top 10:\\n\\nCode:\\n{{code_snippet}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-roleplay', title: 'Roleplay: Interview Prep', description: 'Simulates a job interview.', userNotes: 'Act as the hiring manager.', associatedAITask: 'Roleplay', functionCategory: 'custom', keywords: ['interview', 'roleplay'], tags: ['career'], content: `Act as a hiring manager for the role of {{job_title}} at a {{industry}} company. Ask me interview questions one by one and wait for my response.`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Act as a hiring manager for the role of {{job_title}} at a {{industry}} company. Ask me interview questions one by one and wait for my response.`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  }
];"""

with open("src/components/PromptLibrary.tsx", "r") as f:
    content = f.read()

start_idx = content.find("const INITIAL_PROMPT_LIBRARY: StructuredPromptItem[] = [")
end_idx = content.find("const INITIAL_EXECUTION_LOGS")

if start_idx != -1 and end_idx != -1:
    content = content[:start_idx] + new_prompts + "\\n\\n" + content[end_idx:]
    with open("src/components/PromptLibrary.tsx", "w") as f:
        f.write(content)
        print("Updated templates.")
else:
    print("Could not find bounds.")
