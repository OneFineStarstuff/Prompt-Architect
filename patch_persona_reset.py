with open('src/contexts/PersonaContext.tsx', 'r') as f:
    content = f.read()

# Add to interface
content = content.replace(
    "  importData: (jsonData: string) => void;\n}",
    "  importData: (jsonData: string) => void;\n  resetTemplatesToDefault: () => void;\n}"
)

# Update useState and add resetTemplatesToDefault
old_state = """  const [templates, setTemplates] = useState<Partial<PromptTemplate>[]>(() => {
    const saved = localStorage.getItem('omni_templates');
    return saved ? JSON.parse(saved) : defaultTemplates;
  });"""

new_state = """  const [templates, setTemplates] = useState<Partial<PromptTemplate>[]>(() => {
    const saved = localStorage.getItem('omni_templates');
    if (!saved) return defaultTemplates;
    try {
      const parsed = JSON.parse(saved);
      const hasGovernance = Array.isArray(parsed) && parsed.some((t: any) => t.draftContent?.includes('Negative Constraints'));
      return hasGovernance ? parsed : defaultTemplates;
    } catch {
      return defaultTemplates;
    }
  });

  const resetTemplatesToDefault = () => {
    setTemplates(defaultTemplates);
    localStorage.setItem('omni_templates', JSON.stringify(defaultTemplates));
  };"""

content = content.replace(old_state, new_state)

content = content.replace(
    "exportData, importData }}",
    "exportData, importData, resetTemplatesToDefault }}"
)

with open('src/contexts/PersonaContext.tsx', 'w') as f:
    f.write(content)

print("Updated PersonaContext with resetTemplatesToDefault and auto-migration")
