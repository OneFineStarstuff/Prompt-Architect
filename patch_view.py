import re

with open("src/components/PromptLibrary.tsx", "r") as f:
    content = f.read()

view_search = """              <div className="p-4 border-b border-zinc-100 cursor-pointer hover:bg-zinc-50" onClick={() => handleOpenEditModal(p)}>
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors">{p.title}</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-zinc-100 text-zinc-500 rounded uppercase tracking-wider">{p.functionCategory}</span>
                </div>
                <p className="text-xs text-zinc-500 line-clamp-2 mb-3">{p.description}</p>"""

view_replace = """              <div className="p-4 border-b border-zinc-100 cursor-pointer hover:bg-zinc-50" onClick={() => handleOpenEditModal(p)}>
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors">{p.title}</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-zinc-100 text-zinc-500 rounded uppercase tracking-wider">{p.associatedAITask || p.functionCategory}</span>
                </div>
                <p className="text-xs text-zinc-500 line-clamp-2 mb-2">{p.description}</p>
                {p.userNotes && (
                  <p className="text-[10px] text-amber-600 font-medium mb-2 bg-amber-50 p-1.5 rounded flex items-center gap-1">
                    <Star className="w-3 h-3" /> {p.userNotes}
                  </p>
                )}"""

content = content.replace(view_search, view_replace)

with open("src/components/PromptLibrary.tsx", "w") as f:
    f.write(content)
