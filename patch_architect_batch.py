import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

if 'BatchExecutionOverlay' not in content:
    content = content.replace(
        "import { TemplateComments } from '../components/ui/TemplateComments';",
        "import { TemplateComments } from '../components/ui/TemplateComments';\nimport { BatchExecutionOverlay } from '../components/ui/BatchExecutionOverlay';\nimport { FileSpreadsheet } from 'lucide-react';"
    )
    
    # Add State
    state_block = """  const [showBatchOverlay, setShowBatchOverlay] = useState(false);"""
    content = content.replace(
        "const [saveStatus, setSaveStatus]",
        state_block + "\n  const [saveStatus, setSaveStatus]"
    )

    # Add button to the top left of the workspace toolbar
    toolbar_find = """                  <div className="flex items-center gap-2">
                    {activeTab === 'editor' && (
                      <button 
                        onClick={handleExportCurrentPrompt}"""
    toolbar_replace = """                  <div className="flex items-center gap-2">
                    {activeTab === 'editor' && (
                      <button 
                        onClick={() => setShowBatchOverlay(true)}
                        className="px-4 py-1.5 rounded-md font-bold text-xs flex items-center gap-2 transition-colors text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 mr-2"
                      >
                        <FileSpreadsheet className="w-3 h-3 text-emerald-400" /> CSV Batch Run
                      </button>
                    )}
                    {activeTab === 'editor' && (
                      <button 
                        onClick={handleExportCurrentPrompt}"""
    content = content.replace(toolbar_find, toolbar_replace)

    # Add Overlay component mapping
    overlay_mount = """      {showBatchOverlay && <BatchExecutionOverlay onClose={() => setShowBatchOverlay(false)} templateName="Current Draft" />}"""
    content = content.replace(
        "    </div>\n  );\n};",
        overlay_mount + "\n    </div>\n  );\n};"
    )

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
