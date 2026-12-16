import re
with open('src/App.tsx', 'r') as f:
    content = f.read()

pattern = r'''(className="px-4 py-2.5 bg-white border border-zinc-200 rounded-lg shadow-sm text-xs font-bold text-zinc-700 min-w-\[140px\] flex justify-between items-center hover:border-indigo-300 transition-colors"
                            >)'''

replacement = r'''onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
                              onDrop={(e) => {
                                e.preventDefault();
                                const varName = e.dataTransfer.getData('text/plain');
                                if (!varName) return;
                                setGlobalVarGroups(prev => ({ ...prev, [varName]: groupName === "Ungrouped" ? "" : groupName }));
                              }}
                              \1'''

new_content = re.sub(pattern, replacement, content)

with open('src/App.tsx', 'w') as f:
    f.write(new_content)
print("Added drag and drop logic to folders")
