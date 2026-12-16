import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

# Add imports for ABTestingBench and knownVariables
if 'ABTestingBench' not in content:
    content = content.replace(
        "import { SidebarHistory } from '../components/ui/SidebarHistory';",
        "import { SidebarHistory } from '../components/ui/SidebarHistory';\nimport { ABTestingBench } from '../components/ui/ABTestingBench';"
    )

# Add activeTab 'abtest'
content = content.replace(
    "useState<'editor' | 'testbench' | 'history' | 'versions'>",
    "useState<'editor' | 'testbench' | 'abtest' | 'history' | 'versions'>"
)

# Add Tab Button
ab_btn = """          <button onClick={() => setActiveTab('abtest')} className={`px-4 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'abtest' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}><SplitSquareHorizontal className="w-4 h-4"/> A/B Test</button>"""
content = content.replace(
    '<button onClick={() => setActiveTab(\'versions\')}',
    ab_btn + '\n          <button onClick={() => setActiveTab(\'versions\')}'
)

# Add Shortcuts useEffect
shortcut_effect = """  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        addToast('Template saved via shortcut.', 'success');
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (activeTab === 'editor') handleSimulate();
        else if (activeTab === 'testbench') handleTestBench();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, promptText]);

  // Extract known variables for autocomplete
  const knownVariables = React.useMemo(() => {
    const vars = new Set<string>();
    const extract = (text: string) => {
      const matches = text.match(/\{\{([a-zA-Z0-9_]+)\}\}/g);
      if (matches) matches.forEach(m => vars.add(m.replace(/[{}]/g, '')));
    };
    templates.forEach(t => { if (t.draftContent) extract(t.draftContent); });
    versions.forEach(v => extract(v.content));
    return Array.from(vars);
  }, [templates, versions]);
"""

if 'const knownVariables =' not in content:
    content = content.replace(
        "const { addToast } = useToast();",
        "const { addToast } = useToast();\n\n" + shortcut_effect
    )

# Add AB testing view to main render block
ab_view = """        ) : activeTab === 'abtest' ? (
          <div className="flex-1 min-w-0">
             <ABTestingBench />
          </div>"""
content = content.replace(
    ") : activeTab === 'versions' ? (",
    ab_view + "\n        ) : activeTab === 'versions' ? ("
)

# Add knownVariables to SyntaxHighlightedEditor
content = content.replace(
    '<SyntaxHighlightedEditor \n                  value={promptText}',
    '<SyntaxHighlightedEditor \n                  knownVariables={knownVariables}\n                  value={promptText}'
)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)

