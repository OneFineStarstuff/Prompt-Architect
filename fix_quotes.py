import re

with open('src/contexts/PersonaContext.tsx', 'r') as f:
    content = f.read()

# Replace the single quotes around draftContent with backticks
content = re.sub(r"draftContent:\s*'([^']*)'", r"draftContent: `\1`", content)

with open('src/contexts/PersonaContext.tsx', 'w') as f:
    f.write(content)
