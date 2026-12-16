import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# 1. Add "Bulk Assignment" before Requirement 4
find_req4 = """                              {/* Requirement 4: Collapsible Groups / Categories */}"""

repl_bulk = """                              {/* Bulk Assignment Section */}
                              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 space-y-3">
                                <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                                  <CheckSquare className="w-4 h-4" />
                                  Bulk Assignment
                                </h4>
                                <div className="flex flex-col gap-2">
                                  <select 
                                    multiple 
                                    className="w-full text-xs p-2 rounded border border-indigo-200 bg-white min-h-[80px]"
                                    onChange={(e) => {
                                      const options = Array.from(e.target.selectedOptions, option => option.value);
                                      // store selected bulk variables in a temporary state or window object
                                      window.__bulk_assign_vars = options;
                                    }}
                                  >
                                    {extractedVariables.map(v => (
                                      <option key={v} value={v}>{v}</option>
                                    ))}
                                  </select>
                                  <div className="flex gap-2">
                                    <select 
                                      className="flex-1 text-xs p-2 rounded border border-indigo-200 bg-white"
                                      id="bulk_group_select"
                                    >
                                      <option value="">-- Select Group --</option>
                                      {customGroupsList.map(g => (
                                        <option key={g} value={g}>{g}</option>
                                      ))}
                                      <optgroup label="Core Categories">
                                          <option value="Systems & Context Settings">Systems & Context</option>
                                          <option value="Target Subject & Code">Target Subject & Code</option>
                                          <option value="Styling, Tone & Formatting">Styling & Tone</option>
                                      </optgroup>
                                    </select>
                                    <button 
                                      type="button"
                                      onClick={() => {
                                        const selectedVars = window.__bulk_assign_vars || [];
                                        const group = (document.getElementById('bulk_group_select') as HTMLSelectElement).value;
                                        if (selectedVars.length > 0 && group) {
                                          setCustomVariableGroups(prev => {
                                            const sub = { ...(prev[selectedTemplate.id] || {}) };
                                            selectedVars.forEach(v => sub[v] = group);
                                            return { ...prev, [selectedTemplate.id]: sub };
                                          });
                                          alert(`Assigned ${selectedVars.length} variables to ${group}`);
                                        }
                                      }}
                                      className="bg-indigo-600 text-white font-bold text-xs px-3 py-1.5 rounded hover:bg-indigo-700 transition"
                                    >
                                      Assign
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Requirement 4: Collapsible Groups / Categories */}"""

content = content.replace(find_req4, repl_bulk)

# 2. Add "Jump to Usage" feature in the variable detail loop
# Let's find where the Custom color picker is and put it after it.
find_picker = """                                      {customVariableColors[variable] && (
                                        <button 
                                          title="Reset color"
                                          onClick={() => {
                                            setCustomVariableColors(prev => {
                                              const newColors = { ...prev };
                                              delete newColors[variable];
                                              return newColors;
                                            });
                                          }}
                                          className="text-[10px] text-zinc-400 hover:text-red-500 font-bold px-1 py-0.5"
                                        >
                                          Reset
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Requirement 3: Jump to Usage Instances */}"""

repl_jump = """                                      {customVariableColors[variable] && (
                                        <button 
                                          title="Reset color"
                                          onClick={() => {
                                            setCustomVariableColors(prev => {
                                              const newColors = { ...prev };
                                              delete newColors[variable];
                                              return newColors;
                                            });
                                          }}
                                          className="text-[10px] text-zinc-400 hover:text-red-500 font-bold px-1 py-0.5"
                                        >
                                          Reset
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Jump to Usage Feature */}
                                  <div className="mt-3 pt-2.5 border-t border-zinc-100 text-[11px] font-sans space-y-2">
                                    <div className="flex items-center gap-1.5 text-zinc-500 font-semibold">
                                      <Link className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                      Jump to Usage:
                                    </div>
                                    <div className="flex flex-col gap-1 max-h-24 overflow-y-auto pr-1">
                                      {(() => {
                                        const lines = editingContent.split('\\n');
                                        const usage = [];
                                        const searchStr = "{{" + variable + "}}";
                                        let currentIndex = 0;
                                        lines.forEach((line, i) => {
                                          let pos = line.indexOf(searchStr);
                                          let startIdx = 0;
                                          while(pos !== -1) {
                                            const globalPos = editingContent.indexOf(searchStr, currentIndex + startIdx);
                                            usage.push({
                                              lineNum: i + 1,
                                              snippet: line.trim(),
                                              index: globalPos
                                            });
                                            startIdx = pos + searchStr.length;
                                            pos = line.indexOf(searchStr, startIdx);
                                          }
                                          currentIndex += line.length + 1;
                                        });
                                        if (usage.length === 0) return <span className="text-zinc-400 italic">Unused in prompt text.</span>;
                                        return usage.map((u, idx) => (
                                          <button
                                            key={idx}
                                            type="button"
                                            onClick={() => {
                                              if (editorRef.current) {
                                                editorRef.current.focus();
                                                editorRef.current.setSelectionRange(u.index, u.index + searchStr.length);
                                                editorRef.current.scrollTop = Math.max(0, (u.lineNum - 1) * 24 - 50);
                                              }
                                            }}
                                            className="text-[10px] text-left hover:bg-indigo-50 p-1 rounded transition flex items-center justify-between border border-transparent hover:border-indigo-100 group/usage"
                                          >
                                            <span className="truncate flex-1 text-zinc-600 group-hover/usage:text-indigo-700 font-mono" title={u.snippet}>
                                              {u.snippet.length > 30 ? u.snippet.substring(0,30) + '...' : u.snippet}
                                            </span>
                                            <span className="font-bold bg-indigo-100 text-indigo-600 px-1.5 rounded-sm ml-2">L{u.lineNum}</span>
                                          </button>
                                        ));
                                      })()}
                                    </div>
                                  </div>"""

content = content.replace(find_picker, repl_jump)

with open("src/App.tsx", "w") as f:
    f.write(content)
