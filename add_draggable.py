import re
with open('src/App.tsx', 'r') as f:
    content = f.read()

pattern = r'(className=\{`variable-container border rounded-xl p-5 shadow-2xs space-y-4 hover:shadow-xs transition-all flex flex-col justify-between cursor-pointer hover:border-indigo-400 hover:ring-2 hover:ring-indigo-150/40 relative select-none \$\{cardBackgroundClass\} \$\{cardBorderLeftClass\} \$\{selectionClass\}`\})'

replacement = r'''draggable
                              onDragStart={(e) => e.dataTransfer.setData('text/plain', v.name)}
                              \1'''

new_content = re.sub(pattern, replacement, content)

with open('src/App.tsx', 'w') as f:
    f.write(new_content)
print("Added draggable to containers")
