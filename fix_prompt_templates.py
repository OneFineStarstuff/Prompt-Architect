with open('src/components/ui/PromptTemplates.tsx', 'r') as f:
    content = f.read()

import re

# Let's just fix the whole render block using a simpler regex.
# I want to replace the div surrounding the search input with the new tags + search input.

search_block = """      <div className="relative mb-4">
        <input 
          type="text" 
          placeholder="Search templates..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 transition-colors"
        />
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
      </div>"""

new_block = """      <div className="mb-4 space-y-2">
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-800">
            {allTags.map(tag => (
              <span 
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase cursor-pointer flex items-center gap-1 transition-colors ${selectedTags.includes(tag) ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}`}
              >
                {tag}
                {selectedTags.includes(tag) && <X className="w-3 h-3" />}
              </span>
            ))}
          </div>
        )}
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search templates..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 transition-colors"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
      </div>"""

if search_block in content:
    content = content.replace(search_block, new_block)
else:
    # If not matching exactly, use regex to replace from <div className="relative mb-4"> to </div></div>
    content = re.sub(r'<div className="relative mb-4">.*?</Search>.*?</div>.*?</div>', new_block, content, flags=re.DOTALL)

with open('src/components/ui/PromptTemplates.tsx', 'w') as f:
    f.write(content)
