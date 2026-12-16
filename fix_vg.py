import re

with open("src/components/VariableDependencyGraph.tsx", "r") as f:
    content = f.read()

find = """export default function VariableDependencyGraph({
  templates,
  onLinkVariable,
  activeTemplateId,
  onSelectTemplate,
  generationHistory = []
}: VariableDependencyGraphProps) {"""

repl = """export default function VariableDependencyGraph({
  templates,
  onLinkVariable,
  activeTemplateId,
  onSelectTemplate,
  generationHistory = [],
  customVariableColors = {}
}: VariableDependencyGraphProps) {"""

if find in content:
    content = content.replace(find, repl)
else:
    print("Could not find the signature to replace.")
    
with open("src/components/VariableDependencyGraph.tsx", "w") as f:
    f.write(content)
