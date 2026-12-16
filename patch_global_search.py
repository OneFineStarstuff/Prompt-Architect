import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find = """      {/* Keyboard Shortcuts Modal */}
      {isKeyboardShortcutsOpen && ("""

repl = """      {/* Global Search Modal */}
      {isGlobalSearchOpen && (
        <div 
          className="fixed inset-0 bg-zinc-950/40 backdrop-blur-sm z-[9999] flex items-start justify-center pt-[10vh] px-4 font-sans"
          onClick={() => setIsGlobalSearchOpen(false)}
        >
          <div 
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-zinc-200/50 flex flex-col max-h-[80vh]"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-100 bg-zinc-50/50">
              <Search className="w-5 h-5 text-indigo-500 shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Search templates, content, variables..."
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none text-zinc-800 font-medium placeholder:text-zinc-400"
              />
              <kbd className="hidden sm:inline-block border border-zinc-200 bg-white rounded px-2 py-1 text-[10px] font-sans font-bold text-zinc-400 shrink-0">ESC</kbd>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {(() => {
                if (!globalSearchQuery.trim()) {
                  return (
                    <div className="py-12 text-center">
                      <p className="text-sm text-zinc-400 font-medium">Type to start searching your workspace...</p>
                    </div>
                  );
                }

                const query = globalSearchQuery.toLowerCase();
                const results = templates.flatMap(tpl => {
                  const matches = [];
                  const nameMatch = tpl.name.toLowerCase().includes(query);
                  const descMatch = tpl.description?.toLowerCase().includes(query);
                  const catMatch = tpl.category?.toLowerCase().includes(query);
                  
                  // Check current content
                  const currentVer = tpl.versions.find(v => v.id === tpl.currentVersionId);
                  const content = currentVer?.content || "";
                  const contentMatch = content.toLowerCase().includes(query);
                  
                  // Check variables
                  const matchedVars = [];
                  if (tpl.variableDescriptions) {
                    for (const [varName, varDesc] of Object.entries(tpl.variableDescriptions)) {
                      if (varName.toLowerCase().includes(query) || (varDesc as string).toLowerCase().includes(query)) {
                        matchedVars.push(varName);
                      }
                    }
                  }

                  if (nameMatch || descMatch || catMatch || contentMatch || matchedVars.length > 0) {
                    matches.push({
                      template: tpl,
                      nameMatch,
                      contentMatch,
                      matchedVars
                    });
                  }
                  return matches;
                });

                if (results.length === 0) {
                  return (
                    <div className="py-12 text-center">
                      <p className="text-sm text-zinc-500 font-bold">No results found for "{globalSearchQuery}"</p>
                      <p className="text-xs text-zinc-400 mt-1">Try searching with different keywords.</p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-1">
                    {results.map((res, idx) => (
                      <button
                        key={res.template.id + idx}
                        onClick={() => {
                          setSelectedTemplateId(res.template.id);
                          setCurrentView('editor');
                          setIsGlobalSearchOpen(false);
                          setGlobalSearchQuery("");
                        }}
                        className="w-full text-left p-3 hover:bg-zinc-50 rounded-xl transition-colors border border-transparent hover:border-zinc-200 flex flex-col gap-1.5 cursor-pointer group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-900 group-hover:text-indigo-650 transition-colors">
                            {res.template.name}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full">
                            {res.template.category || 'Uncategorized'}
                          </span>
                        </div>
                        {res.contentMatch && !res.nameMatch && (
                          <div className="text-[11px] text-zinc-500 line-clamp-2">
                            <span className="font-bold text-indigo-400 mr-1">Content match:</span>
                            {res.template.versions.find(v => v.id === res.template.currentVersionId)?.content || ""}
                          </div>
                        )}
                        {res.matchedVars.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {res.matchedVars.map(v => (
                              <span key={v} className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded font-mono font-bold">
                                {"{{"}{v}{"}}"}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {isKeyboardShortcutsOpen && ("""

content = content.replace(find, repl)
with open("src/App.tsx", "w") as f:
    f.write(content)
