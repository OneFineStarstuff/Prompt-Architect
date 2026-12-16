import re

with open("src/components/VariableDependencyGraph.tsx", "r") as f:
    content = f.read()

content = content.replace(
    "interface VariableDependencyGraphProps {",
    "interface VariableDependencyGraphProps {\n  customVariableColors?: Record<string, string>;"
)

# Fix the component signature to include it
content = content.replace(
    "export default function VariableDependencyGraph({ templates, onLinkVariable, activeTemplateId, onSelectTemplate, generationHistory }: VariableDependencyGraphProps) {",
    "export default function VariableDependencyGraph({ templates, onLinkVariable, activeTemplateId, onSelectTemplate, generationHistory, customVariableColors = {} }: VariableDependencyGraphProps) {"
)

with open("src/components/VariableDependencyGraph.tsx", "w") as f:
    f.write(content)
