with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

import re

# Add imports
if 'SidebarHistory' not in content:
    content = content.replace(
        "import { PromptVersionsTab } from '../components/ui/PromptVersionsTab';",
        "import { PromptVersionsTab } from '../components/ui/PromptVersionsTab';\nimport { SidebarHistory } from '../components/ui/SidebarHistory';\nimport { SyntaxHighlightedEditor } from '../components/ui/SyntaxHighlightedEditor';"
    )

# Add handleExportCurrentPrompt
if 'handleExportCurrentPrompt' not in content:
    export_fn = """  const handleExportCurrentPrompt = () => {
    if (!promptText) {
      addToast('No prompt to export.', 'warning');
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ content: promptText, timestamp: Date.now() }, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `prompt-${Date.now()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    addToast('Current prompt exported.', 'success');
  };"""
    content = content.replace(
        "const handleExportTemplates = () => {",
        export_fn + "\n\n  const handleExportTemplates = () => {"
    )

# Add SidebarHistory
content = content.replace(
    '<div className="flex-1"><PromptTemplates onSelectTemplate={setPromptText} /></div>',
    '<div className="flex-1"><PromptTemplates onSelectTemplate={setPromptText} /></div>\n            <div className="flex-1"><SidebarHistory versions={versions} onSelectVersion={setPromptText} /></div>'
)

# Replace textarea with SyntaxHighlightedEditor
old_textarea = """                <textarea 
                  value={promptText}
                  onChange={e => setPromptText(e.target.value)}
                  placeholder="Enter your prompt here..."
                  className="w-full flex-1 bg-transparent text-slate-200 p-4 resize-none outline-none font-mono text-sm leading-relaxed"
                />"""
new_textarea = """                <SyntaxHighlightedEditor 
                  value={promptText}
                  onChange={setPromptText}
                  placeholder="Enter your prompt here..."
                  className="w-full flex-1 min-h-[150px]"
                />"""
content = content.replace(old_textarea, new_textarea)

# Add export current button
old_buttons = """                  <button 
                    onClick={activeTab === 'editor' ? handleSimulate : handleTestBench}
                    className={`px-4 py-1.5 rounded-md font-bold text-xs flex items-center gap-2 transition-all text-white shadow-lg ${activeTab === 'editor' ? 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-900/50' : 'bg-amber-600 hover:bg-amber-500 shadow-amber-900/50'}`}
                  >
                    <Sparkles className="w-3 h-3" /> {activeTab === 'editor' ? 'Simulate Execution' : 'Run Test Bench'}
                  </button>"""
new_buttons = """                  <div className="flex items-center gap-2">
                    {activeTab === 'editor' && (
                      <button 
                        onClick={handleExportCurrentPrompt}
                        className="px-4 py-1.5 rounded-md font-bold text-xs flex items-center gap-2 transition-colors text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700"
                      >
                        <Download className="w-3 h-3" /> Export JSON
                      </button>
                    )}
                    <button 
                      onClick={activeTab === 'editor' ? handleSimulate : handleTestBench}
                      className={`px-4 py-1.5 rounded-md font-bold text-xs flex items-center gap-2 transition-all text-white shadow-lg ${activeTab === 'editor' ? 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-900/50' : 'bg-amber-600 hover:bg-amber-500 shadow-amber-900/50'}`}
                    >
                      <Sparkles className="w-3 h-3" /> {activeTab === 'editor' ? 'Simulate Execution' : 'Run Test Bench'}
                    </button>
                  </div>"""
content = content.replace(old_buttons, new_buttons)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
