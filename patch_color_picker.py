import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find = """                                  {/* Requirement 3: Jump to Usage Instances */}"""

repl = """                                  {/* Custom color picker */}
                                  <div className="mt-2 pt-2 border-t border-zinc-100 flex items-center justify-between gap-1 text-[11px] font-sans">
                                    <div className="flex items-center gap-1.5 text-zinc-500">
                                      <Palette className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                                      <span className="font-semibold">Graph Node Color:</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="color"
                                        value={customVariableColors[variable] || "#6366f1"}
                                        onChange={(e) => {
                                          setCustomVariableColors(prev => ({
                                            ...prev,
                                            [variable]: e.target.value
                                          }));
                                        }}
                                        className="w-6 h-6 p-0 border-none rounded-md cursor-pointer outline-none bg-transparent"
                                      />
                                      {customVariableColors[variable] && (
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

content = content.replace(find, repl)
with open("src/App.tsx", "w") as f:
    f.write(content)
