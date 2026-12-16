import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

# add import
if 'PromptVersionsTab' not in content:
    content = content.replace(
        "import { PromptVersion } from '../types';",
        "import { PromptVersion } from '../types';\nimport { PromptVersionsTab } from '../components/ui/PromptVersionsTab';"
    )

# update render
old_render = """        {activeTab === 'history' ? (
          <div className="flex-1 min-w-0">
             <PromptHistory />
          </div>
        ) : ("""

new_render = """        {activeTab === 'history' ? (
          <div className="flex-1 min-w-0">
             <PromptHistory />
          </div>
        ) : activeTab === 'versions' ? (
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden min-w-0">
             <PromptVersionsTab promptText={promptText} setPromptText={setPromptText} versions={versions} setVersions={setVersions} />
          </div>
        ) : ("""

if "activeTab === 'versions' ?" not in content:
    content = content.replace(old_render, new_render)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)

