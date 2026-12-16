with open("src/App_clean.tsx", "a") as f:
    f.write("""                                      </span>
                                      {suggs.map((suggestion, sIdx) => (
                                        <button
                                          key={sIdx}
                                          onClick={() => {
                                            setTemplates((prev) =>
                                              prev.map((pt) => {
                                                if (pt.id !== t.id) return pt;
                                                const newLinks = {
                                                  ...(pt.variableLinks || {}),
                                                };
                                                const val = suggestion.value;
                                                if (
                                                  val.startsWith(
                                                    "TEMPLATE_LINK:",
                                                  )
                                                ) {
                                                  const [, tid, tvar] =
                                                    val.split(":");
                                                  newLinks[v] = {
                                                    type: "template",
                                                    templateId: tid,
                                                    variable: tvar,
                                                  };
                                                } else {
                                                  newLinks[v] = val;
                                                }
                                                return {
                                                  ...pt,
                                                  variableLinks: newLinks,
                                                };
                                              }),
                                            );
                                            if (isBroken) {
                                              setBrokenLinks((prev) =>
                                                prev.filter(
                                                  (b) => b !== `${t.id}:${v}`,
                                                ),
                                              );
                                            }
                                          }}
                                          className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded text-[9px] font-semibold border border-indigo-100 hover:border-indigo-200 transition-colors"
                                          title="Quick link to target"
                                        >
                                          {suggestion.label.replace("💡 ", "")}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}
      {showBulkVariableEditModal && selectedTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                <List className="w-5 h-5 text-amber-600" />
                Bulk Edit Variables
              </h3>
              <button
                onClick={() => setShowBulkVariableEditModal(false)}
                className="text-zinc-400 hover:text-zinc-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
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
            <div className="p-0 overflow-y-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200">
                    <th className="px-4 py-3 w-10 text-center"></th>
                    <th className="px-4 py-3 font-semibold text-zinc-700">Variable</th>
                    <th className="px-4 py-3 font-semibold text-zinc-700 w-1/3">
                      Description
                    </th>
                    <th className="px-4 py-3 font-semibold text-zinc-700 w-1/4">
                      Default Value
                    </th>
                    <th className="px-4 py-3 font-semibold text-zinc-700 w-1/5">
                      Type
                    </th>
                    <th className="px-4 py-3 font-semibold text-zinc-700 w-1/12 text-center">
                      Req.
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 bg-white">
                  {extractedVariables.map((variable) => (
                    <tr
                      key={variable}
                      className={`hover:bg-zinc-50/50 ${bulkSelectedVariables.includes(variable) ? 'bg-indigo-50/20' : ''}`}
                    >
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
                      </td>
                      <td className="px-4 py-3 text-zinc-500">
                        <textarea
                          placeholder="Description..."
                          rows={2}
                          value={variableValues[`desc_${variable}`] || ""}
                          onChange={(e) =>
                            setVariableValues((prev) => ({
                              ...prev,
                              [`desc_${variable}`]: e.target.value,
                            }))
                          }
                          className="w-full text-xs border border-zinc-300 rounded px-2 py-1.5 resize-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          placeholder="Default value..."
                          value={variableValues[`default_${variable}`] || ""}
                          onChange={(e) =>
                            setVariableValues((prev) => ({
                              ...prev,
                              [`default_${variable}`]: e.target.value,
                            }))
                          }
                          className="w-full text-xs border border-zinc-300 rounded px-2 py-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={variableValues[`type_${variable}`] || "string"}
                          onChange={(e) =>
                            setVariableValues((prev) => ({
                              ...prev,
                              [`type_${variable}`]: e.target.value,
                            }))
                          }
                          className="w-full text-xs border border-zinc-300 rounded px-2 py-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
                        >
                          <option value="string">String</option>
                          <option value="text">Long Text</option>
                          <option value="number">Number</option>
                          <option value="boolean">Boolean</option>
                          <option value="array">List</option>
                          <option value="json">JSON</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-center">
                         <input
                           type="checkbox"
                           checked={variableValues[`required_${variable}`] === 'true'}
                           onChange={(e) => setVariableValues(prev => ({ ...prev, [`required_${variable}`]: e.target.checked ? 'true' : 'false' }))}
                           className="w-4 h-4 text-indigo-600 border-zinc-300 rounded focus:ring-indigo-500"
                         />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setShowBulkVariableEditModal(false)}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 border border-transparent rounded-md transition-colors"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
""")

