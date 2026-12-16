import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

replacement = """        ) : currentView === "optimizer" ? (
          <PromptOptimizer 
            personas={personas}
            onSaveAsTemplate={(template) => {
              setTemplates(prev => [...prev, template]);
              setSelectedTemplateId(template.id);
              setCurrentView("templates");
            }}
          />
        ) : currentView === ("global-variables" as any) ? ("""

content = content.replace('        ) : currentView === ("global-variables" as any) ? (', replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)
