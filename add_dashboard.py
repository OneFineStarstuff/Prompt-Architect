import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Add import
if "SystemicRiskDashboard" not in content:
    content = content.replace("import PromptLibrary from \"./components/PromptLibrary\";", "import PromptLibrary from \"./components/PromptLibrary\";\nimport SystemicRiskDashboard from \"./components/SystemicRiskDashboard\";")

# Add view string type
# type View = 'templates' | 'editor' | 'testing' | 'history' | 'playground' | 'dashboard' | 'taskboard' | 'roadmap' | 'blueprint' | 'optimizer' | 'prompt-library' | 'persona-library' | 'feature-library' | 'testing-suite' | 'guide';
content = re.sub(r"(type View = 'templates'.*?);", r"\1 | 'systemic-risk';", content)

# Add sidebar item
sidebar_item = """
            <button
              onClick={() => setCurrentView("systemic-risk" as any)}
              className={`w-full flex flex-col items-center justify-center p-3 transition-colors ${
                currentView === ("systemic-risk" as any)
                  ? "bg-white text-indigo-500 rounded-xl shadow-[0_4px_20px_-4px_rgba(99,102,241,0.2)] font-semibold"
                  : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 rounded-xl"
              }`}
              title="Systemic Risk"
            >
              <div
                className={`p-2 rounded-lg ${
                  currentView === ("systemic-risk" as any) ? "bg-indigo-50" : ""
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
              </div>
              <span className="text-[10px] mt-1 hidden sm:block">Sys Risk</span>
            </button>
            """

# Find a good place to insert in sidebar, e.g., after dashboard
find_sidebar = """            <button
              onClick={() => setCurrentView("dashboard")}
              className={`w-full flex flex-col items-center justify-center p-3 transition-colors ${
                currentView === "dashboard"
                  ? "bg-white text-indigo-500 rounded-xl shadow-[0_4px_20px_-4px_rgba(99,102,241,0.2)] font-semibold"
                  : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 rounded-xl"
              }`}
              title="Dashboard"
            >"""

if find_sidebar in content:
    content = content.replace(find_sidebar, sidebar_item + find_sidebar)

# Add to main view render
find_render = """        {currentView === "prompt-library" ? ("""
replace_render = """        {currentView === ("systemic-risk" as any) ? (
          <SystemicRiskDashboard />
        ) : currentView === "prompt-library" ? ("""

if replace_render not in content:
    content = content.replace(find_render, replace_render)

with open("src/App.tsx", "w") as f:
    f.write(content)
