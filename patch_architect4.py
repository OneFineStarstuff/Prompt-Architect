import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

pattern = r"\{\/\* Right Side: Workspace \*\/\}\s*\{activeTab === 'history' \? \(\s*<div className=\"flex-1 min-w-0\">\s*<PromptHistory \/>\s*<\/div>\s*\) : \("

replacement = """{/* Right Side: Workspace */}
        {activeTab === 'history' ? (
          <div className="flex-1 min-w-0">
             <PromptHistory />
          </div>
        ) : activeTab === 'versions' ? (
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden min-w-0">
             <PromptVersionsTab promptText={promptText} setPromptText={setPromptText} versions={versions} setVersions={setVersions} />
          </div>
        ) : ("""

if "activeTab === 'versions' ?" not in content:
    content = re.sub(pattern, replacement, content)
    
with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
