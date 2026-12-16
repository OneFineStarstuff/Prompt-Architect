import os

with open('src/App.tsx', 'r') as f:
    app_content = f.read()

if 'PromptArchitect' not in app_content:
    app_content = app_content.replace(
        "import { GovernanceStacks } from './pages/GovernanceStacks';",
        "import { GovernanceStacks } from './pages/GovernanceStacks';\nimport { PromptArchitect } from './pages/PromptArchitect';"
    )
    
    app_content = app_content.replace(
        '<Route path="governance-stacks" element={<GovernanceStacks />} />',
        '<Route path="governance-stacks" element={<GovernanceStacks />} />\n          <Route path="prompt-architect" element={<PromptArchitect />} />'
    )
    
    with open('src/App.tsx', 'w') as f:
        f.write(app_content)

with open('src/components/layout/Sidebar.tsx', 'r') as f:
    sidebar_content = f.read()

if '/prompt-architect' not in sidebar_content:
    # Need to import PenTool from lucide-react if not present, wait PenTool isn't there, maybe use Terminal or Cpu. I'll use FileCode. Let's just import something else... or add PenTool
    sidebar_content = sidebar_content.replace(
        "import { Shield, Activity, Lock, Key, FileCheck, Monitor, Layers, ChevronLeft, ChevronRight } from 'lucide-react';",
        "import { Shield, Activity, Lock, Key, FileCheck, Monitor, Layers, FileCode, ChevronLeft, ChevronRight } from 'lucide-react';"
    )
    
    sidebar_content = sidebar_content.replace(
        "{ path: '/governance-stacks', label: 'Governance Stacks', icon: Layers },",
        "{ path: '/governance-stacks', label: 'Governance Stacks', icon: Layers },\n  { path: '/prompt-architect', label: 'Prompt Architect', icon: FileCode },"
    )
    
    with open('src/components/layout/Sidebar.tsx', 'w') as f:
        f.write(sidebar_content)

print("Patched App.tsx and Sidebar.tsx")
