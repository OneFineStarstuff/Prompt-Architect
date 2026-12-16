import re
with open('src/App.tsx', 'r') as f:
    content = f.read()

pattern = r'(<VariableDependencyGraph)'

replacement = r'''{pinnedGlobalVars.length > 0 && (
                <div className="bg-white border border-amber-200/60 shadow-sm p-4 rounded-xl flex items-center gap-3 sticky top-4 z-20">
                  <Pin className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">Pinned Variables:</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {pinnedGlobalVars.map(vName => (
                      <div key={vName} className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg shadow-3xs cursor-pointer hover:bg-amber-100 transition-colors" onClick={() => setVariableSearchQuery(vName)}>
                        <code className="text-xs font-mono font-bold">{"{{"}{vName}{"}}"}</code>
                        <button onClick={(e) => { e.stopPropagation(); togglePinGlobalVar(vName); }} className="hover:text-amber-950 p-0.5 rounded-sm hover:bg-amber-200/50">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              \1'''

new_content = re.sub(pattern, replacement, content)
with open('src/App.tsx', 'w') as f:
    f.write(new_content)
print("Added pinned header.")
