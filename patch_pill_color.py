import re

with open("src/App.tsx", "r") as f:
    content = f.read()

replacement = """                                            const validationError = validateSingleVariable(
                                              curVal,
                                              selectedTemplate.variableValidations?.[variable]
                                            );
                                            const vTheme = selectedTemplate.variableValidations?.[variable]?.colorTheme || 'zinc';
                                            const vThemeClass = vTheme === 'rose' ? 'bg-rose-50/40 border-rose-200' : vTheme === 'emerald' ? 'bg-emerald-50/40 border-emerald-200' : vTheme === 'amber' ? 'bg-amber-50/40 border-amber-200' : vTheme === 'indigo' ? 'bg-indigo-50/40 border-indigo-200' : vTheme === 'purple' ? 'bg-purple-50/40 border-purple-200' : vTheme === 'sky' ? 'bg-sky-50/40 border-sky-200' : 'bg-white border-zinc-200';
                              return (
                                <div
                                  key={variable}
                                  className={`space-y-1.5 p-3 rounded-lg border shadow-sm transition-all variable-container ${validationError ? "border-l-4 border-l-red-500 border-red-200 bg-red-50/15" : (hoveredVariable && isVarInChain(variable)) ? "ring-2 ring-indigo-400 bg-indigo-50/70 border-indigo-300" : isLinked ? "bg-indigo-50/50 border-indigo-100" : vThemeClass}`}"""

target = """                                            const validationError = validateSingleVariable(
                                              curVal,
                                              selectedTemplate.variableValidations?.[variable]
                                            );
                              return (
                                <div
                                  key={variable}
                                  className={`space-y-1.5 p-3 rounded-lg border shadow-sm transition-all variable-container ${validationError ? "border-l-4 border-l-red-500 border-red-200 bg-red-50/15" : (hoveredVariable && isVarInChain(variable)) ? "ring-2 ring-indigo-400 bg-indigo-50/70 border-indigo-300" : isLinked ? "bg-indigo-50/50 border-indigo-100" : "bg-white border-zinc-200"}`}"""

content = content.replace(target, replacement)
with open("src/App.tsx", "w") as f:
    f.write(content)
