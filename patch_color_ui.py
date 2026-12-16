import re

with open("src/App.tsx", "r") as f:
    content = f.read()

color_ui = """
                      {/* Color Theme Configuration */}
                      <div className="space-y-2 pt-2 border-t border-zinc-100 mt-4">
                        <label className="text-xs font-bold text-zinc-550 uppercase">Category Color Theme</label>
                        <p className="text-[10px] text-zinc-500 mb-1">Visual categorization for this variable inside the Prompt Panel.</p>
                        <div className="flex gap-2 flex-wrap">
                          {['zinc', 'rose', 'emerald', 'amber', 'indigo', 'purple', 'sky'].map(color => (
                            <button
                              key={color}
                              onClick={() => setValidationForm(prev => ({ ...prev, colorTheme: color }))}
                              className={`w-6 h-6 rounded-full border-2 transition-all ${validationForm.colorTheme === color || (!validationForm.colorTheme && color === 'zinc') ? 'border-zinc-800 scale-110 shadow-sm' : 'border-transparent hover:scale-105'}`}
                              style={{ backgroundColor: color === 'zinc' ? '#e4e4e7' : color === 'rose' ? '#fecdd3' : color === 'emerald' ? '#a7f3d0' : color === 'amber' ? '#fde68a' : color === 'indigo' ? '#c7d2fe' : color === 'purple' ? '#e9d5ff' : '#bae6fd' }}
                            />
                          ))}
                        </div>
                      </div>
"""
content = content.replace("                      ) : null}\n                    </div>\n\n                    <div className=\"flex gap-3 justify-end pt-4 border-t border-zinc-150\">", "                      ) : null}\n" + color_ui + "\n                    </div>\n\n                    <div className=\"flex gap-3 justify-end pt-4 border-t border-zinc-150\">")

with open("src/App.tsx", "w") as f:
    f.write(content)
