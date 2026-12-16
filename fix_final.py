import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find = """                              <div className="flex justify-end mt-2">
                                <button 
                                  onClick={() => setShowUsageHeatmap(!showUsageHeatmap)}
                                  className={`text-[10px] px-2 py-1 rounded border font-bold transition-colors ${showUsageHeatmap ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200'}`}
                                >
                                  {showUsageHeatmap ? '🔥 Heatmap Active' : 'Show Usage Heatmap'}
                                </button>
                              </div>
                            </div>
                        {linterDiagnostics.length > 0 && ("""

# Replace linter diagnostics with a self-contained block, and then close all the tags properly.
# The error says I am missing several closing tags.

restore = """                              <div className="flex justify-end mt-2">
                                <button 
                                  onClick={() => setShowUsageHeatmap(!showUsageHeatmap)}
                                  className={`text-[10px] px-2 py-1 rounded border font-bold transition-colors ${showUsageHeatmap ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200'}`}
                                >
                                  {showUsageHeatmap ? '🔥 Heatmap Active' : 'Show Usage Heatmap'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </section>
                      </div>
                    </div>
                  </div>
                </main>
              </div>
            </div>
          </div>
                        {linterDiagnostics.length > 0 && ("""

content = content.replace(find, restore)

with open("src/App.tsx", "w") as f:
    f.write(content)
