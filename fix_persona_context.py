import re

with open('src/contexts/PersonaContext.tsx', 'r') as f:
    content = f.read()

# We just need to fix the multi-line strings
# Actually it's easier to rewrite the defaultTemplates block cleanly.
# I will use triple quotes in JS if needed or just escape the newlines properly.

fixed_templates = """const defaultTemplates: Partial<PromptTemplate>[] = [
  { id: 't1', name: 'Code Review', category: 'Coding', draftContent: 'Please review the following code for security vulnerabilities, performance bottlenecks, and style improvements:\\n\\n{{CODE}}', description: 'Comprehensive code review prompt.', tags: ['Code', 'Review'] },
  { id: 't2', name: 'Executive Brief', category: 'Summarization', draftContent: 'Summarize the following report for an executive audience. Focus on key metrics, risks, and recommended actions.\\n\\n{{REPORT}}', description: 'High-level executive summary.', tags: ['Summary', 'Exec'] },
  { id: 't3', name: 'Brainstorming Session', category: 'Ideation', draftContent: 'Generate 10 innovative ideas for a new product feature focusing on user engagement and retention. Context:\\n\\n{{CONTEXT}}', description: 'Creative brainstorming for product features.', tags: ['Brainstorm'] },
  { id: 't4', name: 'Code Explanation', category: 'Coding', draftContent: 'Explain the following code block step-by-step to a junior developer. Ensure you clarify the purpose of any complex algorithms or built-in functions used:\\n\\n{{CODE}}', description: 'Step-by-step code explanation.', tags: ['Code', 'Explain'] },
  { id: 't5', name: 'Blog Post Outline', category: 'Content', draftContent: 'Create a comprehensive outline for a blog post titled "{{TITLE}}". The target audience is {{AUDIENCE}}. Include an introduction, 3-4 main body sections with bullet points for sub-topics, and a conclusion.', description: 'Structured blog post outline.', tags: ['Content', 'Blog'] }
];"""

content = re.sub(r'const defaultTemplates: Partial<PromptTemplate>\[\] = \[.*?\];', fixed_templates, content, flags=re.DOTALL)

with open('src/contexts/PersonaContext.tsx', 'w') as f:
    f.write(content)

