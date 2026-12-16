with open("src/App.tsx", "r") as f:
    content = f.read()

# Add import
if "import AdvancedPromptEditor" not in content:
    import_idx = content.rfind("import AIGovernanceDashboard")
    end_of_import = content.find("\n", import_idx)
    content = content[:end_of_import] + "\nimport AdvancedPromptEditor from './components/AdvancedPromptEditor';" + content[end_of_import:]

# Add to view conditions
view_condition = """        ) : currentView === "dashboard" ? (
          <AIGovernanceDashboard"""
new_view_condition = """        ) : currentView === "advanced-editor" ? (
          <AdvancedPromptEditor />
        ) : currentView === "dashboard" ? (
          <AIGovernanceDashboard"""
if 'currentView === "advanced-editor"' not in content:
    content = content.replace(view_condition, new_view_condition)

# Add to nav
nav_button = """          <button
            onClick={() => {
              setCurrentView("prompt-library");"""
new_nav_button = """          <button
            onClick={() => {
              setCurrentView("advanced-editor" as any);
              setSelectedTemplateId(null);
            }}
            className={`w-full flex items-center gap-2 p-2 rounded-md transition-colors ${
              currentView === ("advanced-editor" as any)
                ? "bg-indigo-50 text-indigo-700"
                : "hover:bg-zinc-100 text-zinc-700"
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            <span className="text-sm font-medium">
              Advanced Prompt Editor
            </span>
          </button>
          <button
            onClick={() => {
              setCurrentView("prompt-library");"""
if '"advanced-editor"' not in content[content.find("Prompting Guide"):]:
    content = content.replace(nav_button, new_nav_button)
    
with open("src/App.tsx", "w") as f:
    f.write(content)
