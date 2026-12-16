import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# I will find the heatmap div and the inserted content up to the actual end of the section and replace it with just the heatmap div and the linter console.
# Since my previous `restore` added a bunch of tags, let's revert that.

# The bad injection starts exactly after: 
# {showUsageHeatmap ? '🔥 Heatmap Active' : 'Show Usage Heatmap'}
# </button>
# </div>
# </div>
# 
# {handlebarsError && (
bad_part = """                            </div>

                        {handlebarsError && (
                          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>
                              <strong>Syntax Error:</strong> {handlebarsError}
                            </span>
                          </div>
                        )}
                        {variableConflicts.length > 0 && (
                          <div className="mt-2 text-sm text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200 flex flex-col gap-1.5 shadow-sm font-sans">
                            <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider">
                              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                              <span>Variable Mapping & Naming Conflicts</span>
                            </div>
                            <ul className="list-disc ml-5 text-xs space-y-1">
                              {variableConflicts.map((conflict, i) => (
                                <li key={i}>{conflict}</li>
                              ))}
                            </ul>
                          </div>
                        )}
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
                      </div>
                    </div>
                  </section>
                </>
              );
            })()}
          </div>
        )}"""

content = content.replace(bad_part, "")

with open("src/App.tsx", "w") as f:
    f.write(content)
