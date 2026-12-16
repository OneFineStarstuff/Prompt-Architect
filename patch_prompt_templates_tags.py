import re

with open('src/components/ui/PromptTemplates.tsx', 'r') as f:
    content = f.read()

# Add tag imports
content = content.replace("import { BookOpen, Copy, Plus, Search } from 'lucide-react';", "import { BookOpen, Copy, Plus, Search, Tag, X } from 'lucide-react';")

# Add state for multi-select tags
state_block = """  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // Extract all unique tags
  const allTags = Array.from(new Set(templates.flatMap(t => t.tags || []))).filter(Boolean);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };
"""
content = content.replace("  const [search, setSearch] = useState('');", state_block)

filter_logic_old = """  const searchLower = search.toLowerCase();
  const filtered = templates.filter(t => 
    t.name?.toLowerCase().includes(searchLower) || 
    t.category?.toLowerCase().includes(searchLower) ||
    t.tags?.some(tag => tag.toLowerCase().includes(searchLower))
  );"""

filter_logic_new = """  const searchLower = search.toLowerCase();
  const filtered = templates.filter(t => {
    const matchesSearch = !searchLower || 
      t.name?.toLowerCase().includes(searchLower) || 
      t.category?.toLowerCase().includes(searchLower);
      
    const matchesTags = selectedTags.length === 0 || 
      selectedTags.every(tag => t.tags?.includes(tag));
      
    return matchesSearch && matchesTags;
  });"""
content = content.replace(filter_logic_old, filter_logic_new)

# Add UI for tags above the input
ui_old = """      <div className="relative mb-4">
        <input 
           type="text" """
ui_new = """      <div className="mb-4 space-y-2">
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
             type="text" """
content = content.replace(ui_old, ui_new)
content = content.replace("        <Search className=\"w-4 h-4 text-slate-500 absolute left-3 top-2.5\" />\n      </div>", "        <Search className=\"w-4 h-4 text-slate-500 absolute left-3 top-2.5\" />\n        </div>\n      </div>")

# Add tags display to card
card_old = """            <p className="text-xs text-slate-400 mb-2">{t.description}</p>
            <div className="text-xs text-slate-500 font-mono line-clamp-2 bg-slate-900/50 p-2 rounded">"""
card_new = """            <p className="text-xs text-slate-400 mb-2">{t.description}</p>
            {t.tags && t.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {t.tags.map(tag => (
                  <span key={tag} className="text-[9px] font-bold text-indigo-300 bg-indigo-900/30 px-1.5 py-0.5 rounded flex items-center gap-1"><Tag className="w-2.5 h-2.5"/> {tag}</span>
                ))}
              </div>
            )}
            <div className="text-xs text-slate-500 font-mono line-clamp-2 bg-slate-900/50 p-2 rounded">"""
content = content.replace(card_old, card_new)

with open('src/components/ui/PromptTemplates.tsx', 'w') as f:
    f.write(content)

