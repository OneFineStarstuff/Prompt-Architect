with open('src/pages/PQCLedger.tsx', 'r') as f:
    content = f.read()

content = content.replace("import { Key, Link, Server, RefreshCw, Activity } from 'lucide-react';", "import { Key, Link, Server, RefreshCw, Activity } from 'lucide-react';\nimport { useToast } from '../components/ui/Toast';")

content = content.replace(
    "rotationComplete ?",
    "(!isRotating) ?"
)
content = content.replace(
    "triggerRotation",
    "simulateRotation"
)

with open('src/pages/PQCLedger.tsx', 'w') as f:
    f.write(content)
