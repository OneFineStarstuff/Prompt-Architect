import os

# 1. Update TopBar.tsx to include the trigger button
with open('src/components/layout/TopBar.tsx', 'r') as f:
    topbar = f.read()

# Add a prop to TopBar to trigger the breach
if 'onTriggerBreach' not in topbar:
    topbar = topbar.replace(
        "export const TopBar: React.FC = () => {",
        "export const TopBar: React.FC<{ onTriggerBreach?: () => void }> = ({ onTriggerBreach }) => {"
    )
    
    # Add a red warning button next to the bell
    old_buttons = """<button className="relative text-slate-400 hover:text-cyan-400 transition-colors" title="Push Notifications (Web API Active)">"""
    new_buttons = """<button 
            onClick={onTriggerBreach}
            className="text-slate-400 hover:text-red-500 transition-colors" 
            title="Simulate Tier 1 Containment Breach"
          >
            <ShieldAlert className="w-4 h-4" />
          </button>
          <button className="relative text-slate-400 hover:text-cyan-400 transition-colors" title="Push Notifications (Web API Active)">"""
    topbar = topbar.replace(old_buttons, new_buttons)
    
    with open('src/components/layout/TopBar.tsx', 'w') as f:
        f.write(topbar)

# 2. Update App.tsx to include the Modal and pass the prop
with open('src/App.tsx', 'r') as f:
    app_tsx = f.read()

if 'ContainmentBreachModal' not in app_tsx:
    # Add imports
    app_tsx = app_tsx.replace(
        "import { Sidebar } from './components/layout/Sidebar';",
        "import { Sidebar } from './components/layout/Sidebar';\nimport { ContainmentBreachModal } from './components/ui/ContainmentBreachModal';\nimport { useState } from 'react';"
    )
    
    # Add state
    app_tsx = app_tsx.replace(
        "export const App: React.FC = () => {",
        "export const App: React.FC = () => {\n  const [isBreachActive, setIsBreachActive] = useState(false);"
    )
    
    # Update TopBar usage
    app_tsx = app_tsx.replace(
        "<TopBar />",
        "<TopBar onTriggerBreach={() => setIsBreachActive(true)} />"
    )
    
    # Add Modal to layout
    app_tsx = app_tsx.replace(
        "</Router>",
        "  {isBreachActive && <ContainmentBreachModal onClose={() => setIsBreachActive(false)} />}\n    </Router>"
    )

    with open('src/App.tsx', 'w') as f:
        f.write(app_tsx)

print("Successfully wired Containment Breach UX.")
