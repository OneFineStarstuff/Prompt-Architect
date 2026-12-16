import re

with open("src/components/VariableDependencyGraph.tsx", "r") as f:
    content = f.read()

find = """                      let typeLabel = "Direct Input";
                      if (v.type === "linked_var") {
                        bg = "#eff6ff"; // blue
                        border = "#2563eb";
                        iconColor = "#1d4ed8";
                        typeLabel = "Linked Field";
                      } else if (v.type === "api") {
                        bg = "#ecfdf5"; // emerald
                        border = "#059669";
                        iconColor = "#047857";
                        typeLabel = "REST API Stream";
                      } else if (v.type === "template") {
                        bg = "#faf5ff"; // purple
                        border = "#9333ea";
                        iconColor = "#7e22ce";
                        typeLabel = "Template Ref";
                      }"""

repl = """                      let typeLabel = "Direct Input";
                      if (v.type === "linked_var") {
                        bg = "#eff6ff"; // blue
                        border = "#2563eb";
                        iconColor = "#1d4ed8";
                        typeLabel = "Linked Field";
                      } else if (v.type === "api") {
                        bg = "#ecfdf5"; // emerald
                        border = "#059669";
                        iconColor = "#047857";
                        typeLabel = "REST API Stream";
                      } else if (v.type === "template") {
                        bg = "#faf5ff"; // purple
                        border = "#9333ea";
                        iconColor = "#7e22ce";
                        typeLabel = "Template Ref";
                      }

                      // Override with Custom Color if set
                      if (customVariableColors && customVariableColors[v.name]) {
                        bg = customVariableColors[v.name] + "1A"; // 10% opacity
                        border = customVariableColors[v.name];
                        iconColor = customVariableColors[v.name];
                      }"""

content = content.replace(find, repl)
with open("src/components/VariableDependencyGraph.tsx", "w") as f:
    f.write(content)
