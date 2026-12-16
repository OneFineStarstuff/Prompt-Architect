import re

with open("src/App.tsx", "r") as f:
    content = f.read()

grouped_logic = """
  const groupedVars = useMemo(() => {
    const getVariableCategory = (variable: string) => {
      const v = variable.toLowerCase();
      if (
        v.includes("setting") ||
        v.includes("config") ||
        v.includes("temp") ||
        v.includes("version") ||
        v.includes("model")
      ) {
        return "Systems & Context Settings";
      }
      if (v.includes("target") || v.includes("subject") || v.includes("code") || v.includes("repo") || v.includes("dataset")) {
        return "Target Subject & Code";
      }
      if (v.includes("style") || v.includes("tone") || v.includes("format") || v.includes("voice")) {
        return "Styling, Tone & Formatting";
      }
      if (v.includes("rule") || v.includes("constraint") || v.includes("criteria") || v.includes("output")) {
        return "Validation, Criteria & Outputs";
      }
      return "General Context Variables";
    };

    const groups: Record<string, string[]> = {
      "Systems & Context Settings": [],
      "Target Subject & Code": [],
      "Styling, Tone & Formatting": [],
      "Validation, Criteria & Outputs": [],
      "General Context Variables": [],
    };

    customGroupsList.forEach((groupName) => {
      if (!groups[groupName]) {
        groups[groupName] = [];
      }
    });

    const templateCustomMap = selectedTemplate ? (customVariableGroups[selectedTemplate.id] || {}) : {};
    Object.values(templateCustomMap).forEach((groupName) => {
      if (!groups[groupName]) {
        groups[groupName] = [];
      }
    });

    const filteredVariables = extractedVariables.filter((v) =>
      v.toLowerCase().includes(variableSearchQuery.toLowerCase())
    );

    filteredVariables.forEach((variable) => {
      const customGroupName = templateCustomMap[variable];
      if (customGroupName && groups[customGroupName] !== undefined) {
        groups[customGroupName].push(variable);
      } else {
        const category = getVariableCategory(variable);
        groups[category].push(variable);
      }
    });
    
    return groups;
  }, [extractedVariables, customGroupsList, customVariableGroups, selectedTemplate, variableSearchQuery]);
"""

if "const groupedVars = useMemo" not in content:
    content = content.replace(
        "const handlebarsError = useMemo(",
        grouped_logic + "\n  const handlebarsError = useMemo("
    )

with open("src/App.tsx", "w") as f:
    f.write(content)
