import re

with open("src/App.tsx", "r") as f:
    content = f.read()

linter_logic = """
  // Compute linter diagnostics
  useEffect(() => {
    if (!selectedTemplate) return;
    const diags: { type: 'error' | 'warning', message: string, variable?: string, fixType?: 'remove_unused' | 'add_missing_desc' }[] = [];
    
    // Check unused variables (in settings but not in content)
    const definedVars = new Set([
      ...Object.keys(selectedTemplate.variableValidations || {}),
      ...Object.keys(selectedTemplate.variableDescriptions || {})
    ]);
    const usedVars = new Set(extractedVariables);
    
    for (const v of definedVars) {
      if (!usedVars.has(v) && v !== 'SYSTEM_PROMPT' && v !== 'AI_GUIDELINES') {
        diags.push({
          type: 'warning',
          message: `Variable '{{${v}}}' is defined in settings but not used in the template content.`,
          variable: v,
          fixType: 'remove_unused'
        });
      }
    }
    
    // Check missing descriptions for used variables
    for (const v of extractedVariables) {
      if (!selectedTemplate.variableDescriptions?.[v]) {
        diags.push({
          type: 'warning',
          message: `Variable '{{${v}}}' is used but lacks a description.`,
          variable: v,
          fixType: 'add_missing_desc'
        });
      }
    }
    
    setLinterDiagnostics(diags);
  }, [selectedTemplate, extractedVariables]);

"""

if "setLinterDiagnostics(diags)" not in content:
    # insert before "const handleCreateTemplate = () => {"
    find = "const handleCreateTemplate = () => {"
    content = content.replace(find, linter_logic + "\n  " + find)

linter_ui = """
                        {linterDiagnostics.length > 0 && (
                          <div className="mt-2 text-sm text-amber-700 bg-amber-50/50 p-2.5 rounded-lg border border-amber-200/50 flex flex-col gap-1.5 shadow-sm font-sans">
                            <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider">
                              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                              <span>Real-Time Linter Diagnostics</span>
                            </div>
                            <ul className="list-disc ml-5 text-xs space-y-2">
                              {linterDiagnostics.map((diag, i) => (
                                <li key={i} className="flex items-center justify-between group">
                                  <span>{diag.message}</span>
                                  {diag.fixType === 'remove_unused' && diag.variable && (
                                    <button 
                                      onClick={() => {
                                        setTemplates(prev => prev.map(t => {
                                          if (t.id !== selectedTemplate.id) return t;
                                          const newValidations = { ...t.variableValidations };
                                          const newDescriptions = { ...t.variableDescriptions };
                                          delete newValidations[diag.variable!];
                                          delete newDescriptions[diag.variable!];
                                          return {
                                            ...t,
                                            variableValidations: newValidations,
                                            variableDescriptions: newDescriptions
                                          };
                                        }));
                                      }}
                                      className="opacity-0 group-hover:opacity-100 transition-opacity bg-amber-100 hover:bg-amber-200 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold"
                                    >
                                      Auto-Fix (Remove)
                                    </button>
                                  )}
                                  {diag.fixType === 'add_missing_desc' && diag.variable && (
                                    <button 
                                      onClick={() => {
                                        setTemplates(prev => prev.map(t => {
                                          if (t.id !== selectedTemplate.id) return t;
                                          return {
                                            ...t,
                                            variableDescriptions: {
                                              ...(t.variableDescriptions || {}),
                                              [diag.variable!]: `Description for ${diag.variable}`
                                            }
                                          };
                                        }));
                                      }}
                                      className="opacity-0 group-hover:opacity-100 transition-opacity bg-amber-100 hover:bg-amber-200 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold"
                                    >
                                      Auto-Fix (Add Placeholder)
                                    </button>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
"""

if "Real-Time Linter Diagnostics" not in content:
    find2 = "{handlebarsError && ("
    content = content.replace(find2, linter_ui + "\n                        " + find2)

# Fix linter diagnostics state type
find3 = "const [linterDiagnostics, setLinterDiagnostics] = useState<{ type: 'error' | 'warning', message: string, variable?: string }[]>([]);"
repl3 = "const [linterDiagnostics, setLinterDiagnostics] = useState<{ type: 'error' | 'warning', message: string, variable?: string, fixType?: string }[]>([]);"
content = content.replace(find3, repl3)

with open("src/App.tsx", "w") as f:
    f.write(content)
