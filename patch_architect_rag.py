import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

if 'RAGHealthPanel' not in content:
    content = content.replace(
        "import { ABTestingBench } from '../components/ui/ABTestingBench';",
        "import { ABTestingBench } from '../components/ui/ABTestingBench';\nimport { RAGHealthPanel } from '../components/ui/RAGHealthPanel';"
    )
    
    content = content.replace(
        "useState<'editor' | 'testbench' | 'abtest' | 'history' | 'versions'>('editor')",
        "useState<'editor' | 'testbench' | 'abtest' | 'history' | 'versions' | 'rag'>('editor')"
    )

    rag_btn = """          <button onClick={() => setActiveTab('rag')} className={`px-4 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'rag' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}><Server className="w-4 h-4"/> RAG Health</button>"""
    
    content = content.replace(
        "<button onClick={() => setActiveTab('versions')}",
        rag_btn + "\n          <button onClick={() => setActiveTab('versions')}"
    )

    rag_view = """        ) : activeTab === 'rag' ? (
          <div className="flex-1 min-w-0 flex flex-col h-full">
             <RAGHealthPanel />
          </div>"""
    
    content = content.replace(
        ") : activeTab === 'abtest' ? (",
        rag_view + "\n        ) : activeTab === 'abtest' ? ("
    )

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
