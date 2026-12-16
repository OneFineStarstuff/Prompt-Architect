with open('src/pages/PromptArchitect.tsx', 'r') as f:
    lines = f.readlines()

new_lines = []
for line in lines:
    if "        ) : activeTab === 'versions' ? (" in line:
        pass
    new_lines.append(line)

# Let's just fix it by replacing lines 131 to 140
replacement = """        {/* Right Side: Workspace */}
        {activeTab === 'history' ? (
          <div className="flex-1 min-w-0">
             <PromptHistory />
          </div>
        ) : activeTab === 'versions' ? (
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden min-w-0">
             <PromptVersionsTab promptText={promptText} setPromptText={setPromptText} versions={versions} setVersions={setVersions} />
          </div>
        ) : (
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden min-w-0">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950 shrink-0">
"""

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

import re
# find the block starting with {/* Right Side: Workspace */} up to <h2 className="text-slate-100...
pattern = r"\{\/\* Right Side: Workspace \*\/\}.*?<h2 className=\"text-slate-100"
fixed = replacement + '              <h2 className="text-slate-100'

content = re.sub(pattern, fixed, content, flags=re.DOTALL)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
