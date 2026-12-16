import os

with open('src/types.ts', 'r') as f:
    content = f.read()

if 'colorTheme?: string;' not in content.split('export interface Persona')[1].split('}')[0]:
    content = content.replace('examplePrompts?: string[];', 'examplePrompts?: string[];\n  colorTheme?: string;')

if 'personaId?: string;' not in content.split('export interface GenerationRecord')[1].split('}')[0]:
    content = content.replace('aiResponse?: string;', 'aiResponse?: string;\n  personaId?: string;\n  personaName?: string;')

with open('src/types.ts', 'w') as f:
    f.write(content)
print("Updated types.ts")
