import re

with open("src/App.tsx", "r") as f:
    content = f.read()

toolbar_ui = """
            {/* Bulk Assignment Toolbar */}
            <div className="bg-zinc-100 border-b border-zinc-200 px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={bulkSelectedVariables.length === extractedVariables.length && extractedVariables.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) setBulkSelectedVariables(extractedVariables);
                      else setBulkSelectedVariables([]);
                    }}
                    className="w-4 h-4 text-indigo-600 rounded border-zinc-300 focus:ring-indigo-500"
                  />
                  <span className="text-xs font-semibold text-zinc-700 select-none">
                    Select All ({bulkSelectedVariables.length} selected)
                  </span>
                </div>
                
                <div className="h-4 w-px bg-zinc-300"></div>
                
                <div className="flex items-center gap-2">
                  <select
                    className="text-xs border border-zinc-300 rounded px-2 py-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none w-48 disabled:opacity-50"
                    value={bulkTargetGroup}
                    onChange={(e) => setBulkTargetGroup(e.target.value)}
                    disabled={bulkSelectedVariables.length === 0}
                  >
                    <option value="">-- Assign to Group --</option>
                    {customGroupsList.map(g => <option key={g} value={g}>{g}</option>)}
                    <option value="__NEW__">+ Create New Group</option>
                  </select>
                  
                  <button
                    disabled={bulkSelectedVariables.length === 0 || !bulkTargetGroup}
                    className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-md hover:bg-indigo-700 disabled:bg-zinc-300 disabled:cursor-not-allowed transition-colors"
                    onClick={() => {
                      let target = bulkTargetGroup;
                      if (target === '__NEW__') {
                        target = prompt("Enter new custom group name:") || "";
                        if (!target.trim()) return;
                        if (!customGroupsList.includes(target.trim())) {
                          setCustomGroupsList(prev => [...prev, target.trim()]);
                        }
                      }
                      
                      const newMapping = { ...(customVariableGroups[selectedTemplate.id] || {}) };
                      bulkSelectedVariables.forEach(v => {
                        newMapping[v] = target.trim();
                      });
                      setCustomVariableGroups(prev => ({
                        ...prev,
                        [selectedTemplate.id]: newMapping
                      }));
                      setBulkTargetGroup("");
                      alert(`Successfully assigned ${bulkSelectedVariables.length} variables to "${target.trim()}".`);
                    }}
                  >
                    Apply Bulk Assignment
                  </button>
                </div>
              </div>
            </div>
"""

# Replace the table headers to add the checkbox
header_find = """                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200">
                    <th className="px-4 py-3 font-semibold text-zinc-700">Variable</th>"""
header_repl = """                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200">
                    <th className="px-4 py-3 w-10 text-center"></th>
                    <th className="px-4 py-3 font-semibold text-zinc-700">Variable</th>"""

row_find = """                  {extractedVariables.map((variable) => (
                    <tr key={variable} className="hover:bg-zinc-50/50">
                      <td className="px-4 py-3 font-medium text-zinc-900">
                        {variable}
                      </td>"""
row_repl = """                  {extractedVariables.map((variable) => (
                    <tr key={variable} className={`hover:bg-zinc-50/50 ${bulkSelectedVariables.includes(variable) ? 'bg-indigo-50/20' : ''}`}>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={bulkSelectedVariables.includes(variable)}
                          onChange={(e) => {
                            if (e.target.checked) setBulkSelectedVariables(prev => [...prev, variable]);
                            else setBulkSelectedVariables(prev => prev.filter(v => v !== variable));
                          }}
                          className="w-4 h-4 text-indigo-600 rounded border-zinc-300 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-zinc-900 flex flex-col gap-1">
                        {variable}
                        {customVariableGroups[selectedTemplate.id]?.[variable] && (
                          <span className="text-[9px] bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded w-max border border-zinc-200">
                            Group: {customVariableGroups[selectedTemplate.id]?.[variable]}
                          </span>
                        )}
                      </td>"""

content = content.replace('<div className="p-0 overflow-y-auto flex-1">', toolbar_ui + '\n            <div className="p-0 overflow-y-auto flex-1">')
content = content.replace(header_find, header_repl)
content = content.replace(row_find, row_repl)

with open("src/App.tsx", "w") as f:
    f.write(content)
