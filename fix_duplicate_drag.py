import re
with open('src/App.tsx', 'r') as f:
    content = f.read()

# Find the duplicate block and replace it
pattern = r'''onDragOver=\{\(e\) => \{ e\.preventDefault\(\); e\.dataTransfer\.dropEffect = 'move'; \}\}
                              onDrop=\{\(e\) => \{
                                e\.preventDefault\(\);
                                const varName = e\.dataTransfer\.getData\("text/plain"\);
                                if \(varName\) \{
                                  setGlobalVarGroups\(prev => \(\{ \.\.\.prev, \[varName\]: groupName \}\)\);
                                \}
                              \}\}
                              onDragOver=\{\(e\) => \{ e\.preventDefault\(\); e\.dataTransfer\.dropEffect = 'move'; \}\}
                              onDrop=\{\(e\) => \{
                                e\.preventDefault\(\);
                                const varName = e\.dataTransfer\.getData\('text/plain'\);
                                if \(\!varName\) return;
                                setGlobalVarGroups\(prev => \(\{ \.\.\.prev, \[varName\]: groupName === "Ungrouped" \? "" : groupName \}\)\);
                              \}\}'''

replacement = r'''onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
                              onDrop={(e) => {
                                e.preventDefault();
                                const varName = e.dataTransfer.getData('text/plain');
                                if (!varName) return;
                                setGlobalVarGroups(prev => ({ ...prev, [varName]: groupName === "Ungrouped" ? "" : groupName }));
                              }}'''

new_content = re.sub(pattern, replacement, content)
with open('src/App.tsx', 'w') as f:
    f.write(new_content)
print("Removed duplicate event handlers.")
