import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find_logic = """                          const getVariableCategory = (variable: string) => {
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


if find_logic in content:
    content = content.replace(find_logic, "")
    
    # insert before <div className="flex items-center justify-between">
    # which is around 10300
    insert_target = '<div className="flex items-center justify-between">'
    
    if insert_target in content:
        idx = content.find(insert_target)
        # find the last occurrence of insert_target before line 10300
        # wait, let's just insert it by splitting at '<h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider flex items-center gap-2">'
        parts = content.split('<h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider flex items-center gap-2">')
        if len(parts) > 1:
            new_content = parts[0] + "{" + "(() => {\n" + find_logic + "\nreturn null;\n})()}" + '\n<h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider flex items-center gap-2">' + parts[1]
            
            # Wait, putting it inside a self-executing function in JSX won't expose groupedVars to the outer scope.
            pass

with open("src/App.tsx", "w") as f:
    f.write(content)
