import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

# Pass currentPrompt to SidebarHistory
content = content.replace(
    '<SidebarHistory versions={versions} onSelectVersion={setPromptText} />',
    '<SidebarHistory versions={versions} onSelectVersion={setPromptText} currentPrompt={promptText} />'
)

# Replace <Settings className="w-3 h-3" /> System Instruction Injection with autosave state
header_find = """              {/* System Prompt Header (Editor Only) */}
              {activeTab === 'editor' && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shrink-0">
                  <div className="flex justify-between items-start mb-2">
                     <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                       <Settings className="w-3 h-3" /> System Instruction Injection
                     </div>"""

header_replace = """              {/* System Prompt Header (Editor Only) */}
              {activeTab === 'editor' && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shrink-0">
                  <div className="flex justify-between items-start mb-2">
                     <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                       <Settings className="w-3 h-3" /> System Instruction Injection
                     </div>
                     <div className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 ${saveStatus === 'Saved' ? 'text-emerald-400' : saveStatus === 'Error' ? 'text-red-400' : 'text-amber-400 animate-pulse'}`}>
                       {saveStatus === 'Saved' && <CheckCircle className="w-3 h-3" />}
                       {saveStatus === 'Error' && <ShieldAlert className="w-3 h-3" />}
                       {saveStatus}
                     </div>"""

if 'saveStatus' not in content:
    content = content.replace(header_find, header_replace)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
