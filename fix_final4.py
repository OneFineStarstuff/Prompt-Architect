import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# We look for the heatmap button and the start of the analysis modal footer
# We use \s* to match any whitespace including spaces where newlines used to be.
pattern = r'(<button\s*onClick=\{\(\) => setShowUsageHeatmap\(!showUsageHeatmap\)\}\s*className=\{`[^`]+`\}\s*>\s*\{showUsageHeatmap \? \'🔥 Heatmap Active\' : \'Show Usage Heatmap\'\}\s*</button>\s*</div>\s*)(</div>\s*<div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-3">)'

restore = r"""\1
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

      {showAnalysisModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-semibold text-zinc-900">
                  Analysis
                </h3>
              </div>
            </div>
            \2"""

if re.search(pattern, content):
    content = re.sub(pattern, restore, content)
    with open("src/App.tsx", "w") as f:
        f.write(content)
    print("SUCCESS")
else:
    print("COULD NOT FIND TARGET")
