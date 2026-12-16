import re

with open('src/contexts/PersonaContext.tsx', 'r') as f:
    content = f.read()

# Add to interface
if 'updateTemplate:' not in content:
    content = content.replace(
        "addHistoryRecord: (record: GenerationRecord) => void;",
        "addHistoryRecord: (record: GenerationRecord) => void;\n  addTemplate: (t: Partial<PromptTemplate>) => void;\n  updateTemplate: (t: Partial<PromptTemplate>) => void;"
    )

# Add to implementation
if 'const updateTemplate =' not in content:
    content = content.replace(
        "const addHistoryRecord = (r: GenerationRecord) => setHistory(prev => [r, ...prev]);",
        "const addHistoryRecord = (r: GenerationRecord) => setHistory(prev => [r, ...prev]);\n  const addTemplate = (t: Partial<PromptTemplate>) => setTemplates(prev => [t, ...prev]);\n  const updateTemplate = (t: Partial<PromptTemplate>) => setTemplates(prev => prev.map(ext => ext.id === t.id ? t : ext));"
    )

# Add to Provider value
if 'addTemplate,' not in content:
    content = content.replace(
        "addHistoryRecord, exportData, importData",
        "addHistoryRecord, addTemplate, updateTemplate, exportData, importData"
    )

with open('src/contexts/PersonaContext.tsx', 'w') as f:
    f.write(content)
