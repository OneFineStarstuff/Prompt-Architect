import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Add a button for "Auto-Color by Group" next to the "Manage Links" and "Bulk Edit" buttons in the Variable Panel

theme_preset_ui = """
                            <button
                               onClick={() => {
                                 const groups = Object.keys(groupedVars).filter(g => groupedVars[g].length > 0);
                                 const palettes = ['indigo', 'rose', 'emerald', 'amber', 'purple', 'sky', 'zinc'];
                                 let colorIndex = 0;
                                 
                                 setTemplates(prev => prev.map(t => {
                                   if (t.id !== selectedTemplate.id) return t;
                                   const newValidations = { ...(t.variableValidations || {}) };
                                   
                                   groups.forEach(g => {
                                     const groupColor = palettes[colorIndex % palettes.length];
                                     colorIndex++;
                                     
                                     groupedVars[g].forEach(v => {
                                       newValidations[v] = {
                                         ...(newValidations[v] || { type: 'text' }),
                                         colorTheme: groupColor
                                       };
                                     });
                                   });
                                   
                                   return { ...t, variableValidations: newValidations };
                                 }));
                               }}
                               className="text-xs font-medium text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1"
                               title="Automatically assign distinct colors to each variable group"
                            >
                               <Palette className="w-4 h-4" />
                               Auto-Theme Groups
                            </button>
"""

content = content.replace('Bulk Edit\n                            </button>', 'Bulk Edit\n                            </button>\n' + theme_preset_ui)

with open("src/App.tsx", "w") as f:
    f.write(content)
