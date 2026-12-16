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
            <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-3">"""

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

                                    </div>
            <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-3">"""

if find in content:
    content = content.replace(find, restore)
else:
    print("COULD NOT FIND TARGET")

with open("src/App.tsx", "w") as f:
    f.write(content)
