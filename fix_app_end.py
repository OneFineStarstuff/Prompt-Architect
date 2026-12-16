with open("src/App.tsx", "a") as f:
    f.write("""                      className={`hover:bg-zinc-50/50 ${bulkSelectedVariables.includes(variable) ? 'bg-indigo-50/20' : ''}`}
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
                onClick={() => setShowGlobalVariablesModal(false)}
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
""")
