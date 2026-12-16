with open('src/pages/PromptArchitect.tsx', 'r') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "{activeTab === 'history' ? (" in line:
        # found line 132
        new_lines = lines[:i+5] # include up to line 136 which is ") : ("
        new_lines.append("""        ) : activeTab === 'versions' ? (
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden min-w-0">
             <PromptVersionsTab promptText={promptText} setPromptText={setPromptText} versions={versions} setVersions={setVersions} />
          </div>
        ) : (\n""")
        new_lines.extend(lines[i+6:]) # start from line 137
        with open('src/pages/PromptArchitect.tsx', 'w') as f:
            f.writelines(new_lines)
        break

