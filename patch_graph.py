import re

with open("src/components/VariableDependencyGraph.tsx", "r") as f:
    content = f.read()

# Add to interface
interface_repl = """interface VariableDependencyGraphProps {
  templates: PromptTemplate[];
  onLinkVariable: (
    templateId: string,
    dependentVar: string,
    target: string | { type: 'api', url: string, path: string } | { type: 'template', templateId: string, variable: string } | null
  ) => void;
  activeTemplateId: string | null;
  onSelectTemplate: (id: string) => void;
  generationHistory: GenerationRecord[];
  customVariableColors?: Record<string, string>;
}"""

content = re.sub(r"interface VariableDependencyGraphProps \{.*?\n\}", interface_repl, content, flags=re.DOTALL)

# Add to destructured props
content = content.replace("generationHistory = []\n}: VariableDependencyGraphProps)", "generationHistory = [],\n  customVariableColors = {}\n}: VariableDependencyGraphProps)")

# Use it in the rendering of variables. We need to find where variable colors are hardcoded.
# Typically in visual mode or list mode.
# I'll search for styling of variables in visual mode.
# "const getThemeColors = (varName: string) => {" if it exists? Let's check where the nodes are rendered.
