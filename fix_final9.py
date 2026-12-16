import re

with open("src/App.tsx", "r") as f:
    content = f.read()

pattern = r'(\{\s*showAnalysisModal && \(\s*<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">\s*<div className="bg-white rounded-xl shadow-xl w-full max-w-4xl overflow-hidden flex flex-col max-h-\[90vh\]">\s*<div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">\s*<div className="flex items-center gap-2">\s*<Settings className="w-5 h-5 text-indigo-600" />\s*<h3 className="text-lg font-semibold text-zinc-900">\s*Analysis\s*</h3>\s*</div>\s*</div>\s*</div>\s*<div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-3">\s*<button\s*onClick=\{\(\) => setShowAnalysisModal\(false\)\}\s*className="px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 border border-zinc-200 rounded-md transition-colors"\s*>\s*Close\s*</button>\s*</div>\s*</div>\s*</div>\s*\))'

restore = r"""{showAnalysisModal && (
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
            <div className="flex-1 p-6 overflow-y-auto">
                <p className="text-zinc-500">Analysis content would be here.</p>
            </div>
            <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-3">
              <button
                onClick={() => setShowAnalysisModal(false)}
                className="px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 border border-zinc-200 rounded-md transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}"""

if re.search(pattern, content):
    content = re.sub(pattern, restore, content)
    with open("src/App.tsx", "w") as f:
        f.write(content)
    print("SUCCESS")
else:
    print("COULD NOT FIND TARGET")
