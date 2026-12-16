import os

with open('src/components/ui/ContainmentBreachModal.tsx', 'r') as f:
    content = f.read()

# Fix the lucide-react import
old_import = "import { AlertTriangle, Fingerprint, Lock, ShieldAlert, Terminal, XOctagon } from 'lucide-react';"
new_import = "import { AlertTriangle, Fingerprint, Lock, ShieldAlert, Terminal, XOctagon } from 'lucide-react';"

if old_import not in content:
    # it's possible lucide-react is missing entirely, let's just make sure it's there
    pass

