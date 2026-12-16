with open('src/components/ui/PromptTemplates.tsx', 'r') as f:
    content = f.read()

import re

old_filter = "const filtered = templates.filter(t => t.name?.toLowerCase().includes(search.toLowerCase()) || t.category?.toLowerCase().includes(search.toLowerCase()));"
new_filter = """const searchLower = search.toLowerCase();
  const filtered = templates.filter(t => 
    t.name?.toLowerCase().includes(searchLower) || 
    t.category?.toLowerCase().includes(searchLower) ||
    t.tags?.some(tag => tag.toLowerCase().includes(searchLower))
  );"""

content = content.replace(old_filter, new_filter)

with open('src/components/ui/PromptTemplates.tsx', 'w') as f:
    f.write(content)
