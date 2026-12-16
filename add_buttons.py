import re
with open('src/App.tsx', 'r') as f:
    content = f.read()

pattern = r'(<Sparkles className="w-3 h-3 text-purple-500 shrink-0" />\s*Suggested Validation\s*</button>)'

replacement = r'''\1
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setTemplates(prev => prev.map(t => {
                                        let updated = false;
                                        const newVersions = t.versions.map(ver => {
                                          if (ver.content.includes(`{{${v.name}}}`) && !ver.name.includes(`[${v.name}]`)) {
                                            updated = true;
                                            return { ...ver, name: `${ver.name} [${v.name}]` };
                                          }
                                          return ver;
                                        });
                                        return updated ? { ...t, versions: newVersions } : t;
                                      }));
                                    }}
                                    className="inline-flex items-center gap-1.5 text-[10px] font-bold text-blue-750 bg-blue-50/50 hover:bg-blue-100 border border-blue-200 rounded-md px-2 py-1 shadow-3xs cursor-pointer transition-colors"
                                    title="Tag Template Versions"
                                  >
                                    <Tag className="w-3 h-3 text-blue-500 shrink-0" />
                                    Tag Versions
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setHoveredVariable(prev => prev === v.name ? null : v.name);
                                    }}
                                    className="inline-flex items-center gap-1.5 text-[10px] font-bold text-rose-750 bg-rose-50/50 hover:bg-rose-100 border border-rose-200 rounded-md px-2 py-1 shadow-3xs cursor-pointer transition-colors"
                                    title="Show Dependency Chain"
                                  >
                                    <Network className="w-3 h-3 text-rose-500 shrink-0" />
                                    Dependency Chain
                                  </button>'''

new_content = re.sub(pattern, replacement, content)
with open('src/App.tsx', 'w') as f:
    f.write(new_content)
print("Added buttons.")
