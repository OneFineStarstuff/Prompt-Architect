import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Add Usage Count state
find_state = "const [linterDiagnostics, setLinterDiagnostics] = useState<{ type: 'error' | 'warning', message: string, variable?: string, fixType?: string }[]>([]);"
repl_state = find_state + "\n  const [showUsageHeatmap, setShowUsageHeatmap] = useState(false);\n"
if "setShowUsageHeatmap" not in content:
    content = content.replace(find_state, repl_state)

# Add Heatmap logic in the renderer
find_renderer = """        if (isLinked) {
          return (
            <span key={index} className="bg-indigo-100 text-indigo-700 font-extrabold border-b border-indigo-400 rounded-sm select-none" title={`Linked to ${selectedTemplate.variableLinks[varName].type}`}>
              {part}
            </span>
          );
        }"""
repl_renderer = """        if (showUsageHeatmap) {
          // Heatmap mode
          const usageCount = extractedVariables.filter(v => v === varName).length;
          // Colors: 1 = green, 2 = yellow, 3 = orange, 4+ = red
          let heatClass = "bg-emerald-100 text-emerald-800 border-emerald-300";
          if (usageCount === 2) heatClass = "bg-amber-100 text-amber-800 border-amber-300";
          if (usageCount === 3) heatClass = "bg-orange-200 text-orange-900 border-orange-400";
          if (usageCount > 3) heatClass = "bg-red-200 text-red-900 border-red-400";
          
          return (
            <span key={index} className={`font-extrabold border-b rounded-sm select-none ${heatClass}`} title={`Used ${usageCount} times`}>
              {part}
            </span>
          );
        }

        if (isLinked) {"""
if "if (showUsageHeatmap)" not in content:
    content = content.replace(find_renderer, repl_renderer)

# Add Heatmap toggle button
find_button = """                                <kbd className="bg-zinc-150 px-1.5 py-0.5 rounded border border-zinc-200 text-zinc-700 font-extrabold hover:bg-zinc-200 transition-colors cursor-help" title="Select a parameter token and press Ctrl+Shift+L to link variables.">Ctrl + Shift + L</kbd>
                                <span className="text-zinc-500">Link Variable</span>
                              </div>"""
repl_button = find_button + """
                              <div className="flex justify-end mt-2">
                                <button 
                                  onClick={() => setShowUsageHeatmap(!showUsageHeatmap)}
                                  className={`text-[10px] px-2 py-1 rounded border font-bold transition-colors ${showUsageHeatmap ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200'}`}
                                >
                                  {showUsageHeatmap ? '🔥 Heatmap Active' : 'Show Usage Heatmap'}
                                </button>
                              </div>"""
if "🔥 Heatmap Active" not in content:
    content = content.replace(find_button, repl_button)

with open("src/App.tsx", "w") as f:
    f.write(content)
