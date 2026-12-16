import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find = """                          const getVariableCategory = (variable: string) => {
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

                          const groupedVars: Record<string, string[]> = {
                            "Systems & Context Settings": [],
                            "Target Subject & Code": [],
                            "Styling, Tone & Formatting": [],
                            "Validation, Criteria & Outputs": [],
                            "General Context Variables": [],
                          };

                          // Load dynamic custom groups lists
                          customGroupsList.forEach((groupName) => {
                            if (!groupedVars[groupName]) {
                              groupedVars[groupName] = [];
                            }
                          });

                          // Load any template-specific assigned custom groups
                          const templateCustomMap = customVariableGroups[selectedTemplate.id] || {};
                          Object.values(templateCustomMap).forEach((groupName) => {
                            if (!groupedVars[groupName]) {
                              groupedVars[groupName] = [];
                            }
                          });

                          const filteredVariables = extractedVariables.filter((v) =>
                            v.toLowerCase().includes(variableSearchQuery.toLowerCase())
                          );

                          filteredVariables.forEach((variable) => {
                            const customGroupName = templateCustomMap[variable];
                            if (customGroupName && groupedVars[customGroupName] !== undefined) {
                              groupedVars[customGroupName].push(variable);
                            } else {
                              const category = getVariableCategory(variable);
                              groupedVars[category].push(variable);
                            }
                          });"""

if find in content:
    content = content.replace(find, "")

with open("src/App.tsx", "w") as f:
    f.write(content)
