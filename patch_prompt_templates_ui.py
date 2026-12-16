with open('src/components/ui/PromptTemplates.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "import { BookOpen, Copy, Plus, Search, Tag, X } from 'lucide-react';",
    "import { BookOpen, Copy, Plus, Search, Tag, X, RotateCcw } from 'lucide-react';"
)

content = content.replace(
    "const { templates } = usePersonas();",
    "const { templates, resetTemplatesToDefault } = usePersonas();"
)

header_old = """      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
        <h2 className="text-slate-100 font-semibold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          Template Library
        </h2>
      </div>"""

header_new = """      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
        <h2 className="text-slate-100 font-semibold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          Template Library
        </h2>
        <button
          onClick={resetTemplatesToDefault}
          title="Reload standard governance templates with Negative Constraints and Underlying Assumptions"
          className="text-xs text-slate-500 hover:text-indigo-400 transition-colors flex items-center gap-1 font-medium"
        >
          <RotateCcw className="w-3 h-3" /> Defaults
        </button>
      </div>"""

content = content.replace(header_old, header_new)

with open('src/components/ui/PromptTemplates.tsx', 'w') as f:
    f.write(content)

print("Updated PromptTemplates.tsx with reset button")
