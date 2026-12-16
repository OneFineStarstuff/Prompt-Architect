import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

if 'EmergencyLockdown' not in content:
    content = content.replace(
        "import { ToastProvider } from './components/ui/Toast';",
        "import { ToastProvider } from './components/ui/Toast';\nimport { EmergencyLockdown } from './components/ui/EmergencyLockdown';"
    )
    
    content = content.replace(
        "</ToastProvider>",
        "  <EmergencyLockdown />\n        </ToastProvider>"
    )

with open('src/App.tsx', 'w') as f:
    f.write(content)
