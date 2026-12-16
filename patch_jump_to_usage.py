import re

with open("src/App.tsx", "r") as f:
    content = f.read()

usage_ui = """
                                  {/* Custom group assignment selector */}
                                  <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-1 text-[11px] font-sans">
                                    <div className="flex items-center gap-1.5 text-zinc-500">
                                      <Folder className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                      <span className="font-semibold">Folder:</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <select
                                        value={customVariableGroups[selectedTemplate.id]?.[variable] || ""}
                                        onChange={(e) => {
                                          const newGr = e.target.value;
                                          setCustomVariableGroups(prev => {
                                            const sub = { ...(prev[selectedTemplate.id] || {}) };
                                            if (newGr) {
                                              sub[variable] = newGr;
                                            } else {
                                              delete sub[variable];
                                            }
                                            return { ...prev, [selectedTemplate.id]: sub };
                                          });
                                        }}
                                        className="bg-transparent border-none text-[11px] font-bold text-zinc-700 py-0.5 px-0 cursor-pointer outline-none w-32 text-right"
                                      >
                                        <option value="">Default Category</option>
                                        {customGroupsList.map(g => <option key={g} value={g}>{g}</option>)}
                                      </select>
                                      <button
                                        title="Create new folder"
                                        onClick={(e) => {
                                          const gName = prompt("Enter new folder name:");
                                          if (gName && gName.trim() && !customGroupsList.includes(gName.trim())) {
                                            setCustomGroupsList(p => [...p, gName.trim()]);
                                            setCustomVariableGroups(prev => {
                                              const sub = { ...(prev[selectedTemplate.id] || {}) };
                                              sub[variable] = gName.trim();
                                              return { ...prev, [selectedTemplate.id]: sub };
                                            });
                                          }
                                        }}
                                        className="text-zinc-400 hover:text-indigo-600 ml-1"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Requirement 3: Jump to Usage Instances */}
                                  {(() => {
                                    const searchStr = `{{${variable}}}`;
                                    const instances = [];
                                    let currentIndex = editingContent.indexOf(searchStr);
                                    while (currentIndex !== -1) {
                                      const textBefore = editingContent.substring(0, currentIndex);
                                      const lineNum = (textBefore.match(/\\n/g) || []).length + 1;
                                      instances.push({ line: lineNum, start: currentIndex });
                                      currentIndex = editingContent.indexOf(searchStr, currentIndex + searchStr.length);
                                    }
                                    
                                    if (instances.length > 0) {
                                      return (
                                        <div className="mt-2 pt-2 border-t border-zinc-100 text-[10px] flex flex-col gap-1.5">
                                          <div className="text-zinc-500 font-semibold uppercase tracking-wider flex items-center justify-between">
                                            <span>Usage Occurrences ({instances.length})</span>
                                          </div>
                                          <div className="flex flex-wrap gap-1">
                                            {instances.map((inst, idx) => (
                                              <button
                                                key={idx}
                                                onClick={() => {
                                                  if (editorRef.current) {
                                                    editorRef.current.focus();
                                                    editorRef.current.setSelectionRange(inst.start, inst.start + searchStr.length);
                                                    editorRef.current.scrollTop = Math.max(0, (inst.line - 1) * 24 - 50);
                                                  }
                                                }}
                                                className="px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded hover:bg-indigo-100 transition-colors flex items-center gap-1 font-mono group/btn"
                                                title={`Jump to Line ${inst.line}`}
                                              >
                                                <List className="w-2.5 h-2.5 text-indigo-400 group-hover/btn:text-indigo-600" />
                                                L{inst.line}
                                              </button>
                                            ))}
                                          </div>
                                        </div>
                                      );
                                    }
                                    return (
                                      <div className="mt-2 pt-2 border-t border-zinc-100 text-[10px] text-amber-600 font-semibold">
                                        ⚠️ Variable is not used in prompt content
                                      </div>
                                    );
                                  })()}
"""

replace_target = """                                  {/* Custom group assignment selector */}
                                  <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-1 text-[11px] font-sans">
                                    <div className="flex items-center gap-1.5 text-zinc-500">
                                      <Folder className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                      <span className="font-semibold">Folder:</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <select
                                        value={customVariableGroups[selectedTemplate.id]?.[variable] || ""}
                                        onChange={(e) => {
                                          const newGr = e.target.value;
                                          setCustomVariableGroups(prev => {
                                            const sub = { ...(prev[selectedTemplate.id] || {}) };
                                            if (newGr) {
                                              sub[variable] = newGr;
                                            } else {
                                              delete sub[variable];
                                            }
                                            return { ...prev, [selectedTemplate.id]: sub };
                                          });
                                        }}
                                        className="bg-transparent border-none text-[11px] font-bold text-zinc-700 py-0.5 px-0 cursor-pointer outline-none w-32 text-right"
                                      >
                                        <option value="">Default Category</option>
                                        {customGroupsList.map(g => <option key={g} value={g}>{g}</option>)}
                                      </select>
                                      <button
                                        title="Create new folder"
                                        onClick={(e) => {
                                          const gName = prompt("Enter new folder name:");
                                          if (gName && gName.trim() && !customGroupsList.includes(gName.trim())) {
                                            setCustomGroupsList(p => [...p, gName.trim()]);
                                            setCustomVariableGroups(prev => {
                                              const sub = { ...(prev[selectedTemplate.id] || {}) };
                                              sub[variable] = gName.trim();
                                              return { ...prev, [selectedTemplate.id]: sub };
                                            });
                                          }
                                        }}
                                        className="text-zinc-400 hover:text-indigo-600 ml-1"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>"""


content = content.replace(replace_target, usage_ui)

with open("src/App.tsx", "w") as f:
    f.write(content)
