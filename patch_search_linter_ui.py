import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Add Global Search Modal
search_ui = """
      {/* Global Search Modal */}
      {isGlobalSearchOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-start pt-[15vh]" onClick={() => setIsGlobalSearchOpen(false)}>
          <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden border border-zinc-200" onClick={e => e.stopPropagation()}>
            <div className="flex items-center px-4 py-3 border-b border-zinc-100">
              <Search className="w-5 h-5 text-zinc-400 mr-3" />
              <input
                autoFocus
                type="text"
                className="w-full bg-transparent text-zinc-800 text-lg outline-none placeholder:text-zinc-400"
                placeholder="Search templates, contents, variables..."
                value={globalSearchQuery}
                onChange={e => setGlobalSearchQuery(e.target.value)}
              />
              <button className="text-[10px] font-bold text-zinc-400 border border-zinc-200 rounded px-1.5 py-0.5 bg-zinc-50 ml-2" onClick={() => setIsGlobalSearchOpen(false)}>ESC</button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {globalSearchQuery.length > 1 ? (
                (() => {
                  const query = globalSearchQuery.toLowerCase();
                  const results = templates.flatMap(t => {
                    const matchName = t.name.toLowerCase().includes(query);
                    const matchDesc = t.description?.toLowerCase().includes(query);
                    const content = t.draftContent ?? t.versions?.find(v => v.id === t.currentVersionId)?.content ?? "";
                    const matchContent = content.toLowerCase().includes(query);
                    const matchVar = Object.keys(t.variableDescriptions || {}).some(v => v.toLowerCase().includes(query) || t.variableDescriptions![v].toLowerCase().includes(query));
                    
                    if (matchName || matchDesc || matchContent || matchVar) {
                      return [{
                        template: t,
                        reason: matchName ? 'Title' : matchDesc ? 'Description' : matchVar ? 'Variable' : 'Content'
                      }];
                    }
                    return [];
                  });

                  if (results.length === 0) return <div className="p-4 text-sm text-zinc-500 text-center">No results found for "{globalSearchQuery}"</div>;

                  return results.map((res, i) => (
                    <div
                      key={res.template.id + i}
                      className="flex items-center justify-between p-3 hover:bg-zinc-50 rounded-lg cursor-pointer border-b border-zinc-50 last:border-0"
                      onClick={() => {
                        setSelectedTemplate(res.template);
                        setIsGlobalSearchOpen(false);
                        setGlobalSearchQuery("");
                      }}
                    >
                      <div>
                        <h4 className="text-sm font-bold text-zinc-800">{res.template.name}</h4>
                        <p className="text-xs text-zinc-500 truncate max-w-md">{res.template.description || "No description"}</p>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full border border-indigo-100">
                        In {res.reason}
                      </span>
                    </div>
                  ));
                })()
              ) : (
                <div className="p-4 text-xs text-zinc-400 text-center uppercase tracking-widest font-bold">Type to search the workspace...</div>
              )}
            </div>
          </div>
        </div>
      )}
"""

content = content.replace("{/* MAIN CONTENT AREA */}", search_ui + "\n      {/* MAIN CONTENT AREA */}")

# Add Linter Console
linter_ui = """
                        {/* Linter Console */}
                        {linterDiagnostics.length > 0 && (
                          <div className="mt-4 border border-zinc-200 rounded-lg overflow-hidden bg-white shadow-sm">
                            <div className="bg-zinc-50 border-b border-zinc-200 px-3 py-2 flex items-center justify-between">
                              <h4 className="text-xs font-bold text-zinc-700 flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-500" />
                                Prompt Linter Diagnostics
                                <span className="bg-zinc-200 text-zinc-800 px-1.5 py-0.5 rounded-full text-[9px]">{linterDiagnostics.length}</span>
                              </h4>
                            </div>
                            <div className="divide-y divide-zinc-100 max-h-48 overflow-y-auto">
                              {linterDiagnostics.map((diag, i) => (
                                <div key={i} className={`p-3 text-xs flex items-start gap-2 ${diag.type === 'error' ? 'bg-red-50/30' : 'hover:bg-zinc-50'}`}>
                                  {diag.type === 'error' ? (
                                    <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                  ) : (
                                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                  )}
                                  <div>
                                    <p className={`${diag.type === 'error' ? 'text-red-800' : 'text-zinc-700'}`}>{diag.message}</p>
                                    {diag.variable && (
                                      <button 
                                        className="mt-1 text-[10px] font-bold text-indigo-600 hover:underline"
                                        onClick={() => {
                                          if (diag.message.includes('missing a description')) {
                                            setHoveredVariable(diag.variable!);
                                            const el = document.getElementById(`var-panel-${diag.variable}`);
                                            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                          }
                                        }}
                                      >
                                        Inspect Variable: {`{{${diag.variable}}}`}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
"""

content = content.replace("</div>\n                      </div>\n\n                      {/* Toolbar & Meta Settings */}", "</div>\n                      </div>\n" + linter_ui + "\n                      {/* Toolbar & Meta Settings */}")

with open("src/App.tsx", "w") as f:
    f.write(content)
