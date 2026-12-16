with open('src/App.tsx', 'r') as f:
    content = f.read()

# Make sure we don't duplicate
if 'currentView === ("dossier" as any)' not in content:
    view_item = """        ) : currentView === "dashboard" ? ("""
    new_view_item = """        ) : currentView === ("dossier" as any) ? (
          <div className="flex-1 overflow-y-auto bg-zinc-950 p-6">
            <SupervisoryDossier />
          </div>
        ) : currentView === "dashboard" ? ("""
        
    content = content.replace(view_item, new_view_item)
    
    with open('src/App.tsx', 'w') as f:
        f.write(content)
