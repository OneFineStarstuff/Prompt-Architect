import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

replacement = """        <div className="p-4 border-t border-zinc-200 space-y-2">
          <button
            onClick={() => {
              setCurrentView("optimizer");
              setSelectedTemplateId(null);
            }}
            className={`w-full flex items-center gap-2 p-2 rounded-md transition-colors ${
              currentView === "optimizer"
                ? "bg-indigo-50 text-indigo-700"
                : "hover:bg-zinc-100 text-zinc-700"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Prompt Optimizer</span>
          </button>
          <button"""

content = content.replace("""        <div className="p-4 border-t border-zinc-200 space-y-2">\n          <button""", replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)
