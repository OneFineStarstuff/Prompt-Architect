import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

# Add imports
if 'GitCommit' not in content:
    content = content.replace(
        "import { Code, Settings, Sparkles, Server, SplitSquareHorizontal, History, Library, Activity, Download } from 'lucide-react';",
        "import { Code, Settings, Sparkles, Server, SplitSquareHorizontal, History, Library, Activity, Download, GitCommit, Save, RotateCcw } from 'lucide-react';"
    )
    content = content.replace(
        "import { PromptHistory } from '../components/ui/PromptHistory';",
        "import { PromptHistory } from '../components/ui/PromptHistory';\nimport { PromptVersion } from '../types';"
    )

# Modify state
if 'versions' not in content:
    content = content.replace(
        "const [testResults, setTestResults] = useState<{personaId: string, output: string}[]>([]);",
        "const [testResults, setTestResults] = useState<{personaId: string, output: string}[]>([]);\n  const [versions, setVersions] = useState<PromptVersion[]>(() => { const saved = localStorage.getItem('omni_prompt_versions'); return saved ? JSON.parse(saved) : []; });\n  React.useEffect(() => { localStorage.setItem('omni_prompt_versions', JSON.stringify(versions)); }, [versions]);"
    )

# Modify activeTab type
content = content.replace(
    "const [activeTab, setActiveTab] = useState<'editor' | 'testbench' | 'history'>('editor');",
    "const [activeTab, setActiveTab] = useState<'editor' | 'testbench' | 'history' | 'versions'>('editor');"
)

# Modify Tab Bar
if 'Versions</button>' not in content:
    content = content.replace(
        "<button onClick={() => setActiveTab('testbench')} className={`px-4 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'testbench' ? 'bg-slate-800 text-amber-400' : 'text-slate-500 hover:text-slate-300'}`}><SplitSquareHorizontal className=\"w-4 h-4\"/> Test Bench</button>",
        "<button onClick={() => setActiveTab('testbench')} className={`px-4 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'testbench' ? 'bg-slate-800 text-amber-400' : 'text-slate-500 hover:text-slate-300'}`}><SplitSquareHorizontal className=\"w-4 h-4\"/> Test Bench</button>\n          <button onClick={() => setActiveTab('versions')} className={`px-4 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'versions' ? 'bg-slate-800 text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}><GitCommit className=\"w-4 h-4\"/> Versions</button>"
    )

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)

