import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Replace <PersonaLibrary personas={personas} setPersonas={setPersonas} />
# With a wrapped setter
replacement = """<PersonaLibrary personas={personas} setPersonas={(updater) => {
            const next = typeof updater === "function" ? updater(personas) : updater;
            setPersonas(next);
            safeStorage.setItem(PERSONAS_KEY, JSON.stringify(next));
          }} />"""
content = content.replace("<PersonaLibrary personas={personas} setPersonas={setPersonas} />", replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)
