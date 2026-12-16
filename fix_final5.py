import re

with open("src/App.tsx", "r") as f:
    content = f.read()

pattern = r'(<button\s*onClick=\{\(\) => setShowUsageHeatmap\(!showUsageHeatmap\)\}\s*className=\{`[^`]+`\}\s*>\s*\{showUsageHeatmap \? \'🔥 Heatmap Active\' : \'Show Usage Heatmap\'\}\s*</button>\s*</div>\s*</div>\s*</div>\s*</section>\s*</div>\s*</div>\s*</div>\s*</main>\s*</div>\s*</div>\s*</div>)'

restore = r"""                              <div className="flex justify-end mt-2">
                                <button 
                                  onClick={() => setShowUsageHeatmap(!showUsageHeatmap)}
                                  className={`text-[10px] px-2 py-1 rounded border font-bold transition-colors ${showUsageHeatmap ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200'}`}
                                >
                                  {showUsageHeatmap ? '🔥 Heatmap Active' : 'Show Usage Heatmap'}
                                </button>
                              </div>
                            </div>
                        
                        {handlebarsError && (
                          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>
                              <strong>Syntax Error:</strong> {handlebarsError}
                            </span>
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

if re.search(pattern, content):
    content = re.sub(pattern, restore, content)
    with open("src/App.tsx", "w") as f:
        f.write(content)
    print("SUCCESS")
else:
    print("COULD NOT FIND TARGET")
