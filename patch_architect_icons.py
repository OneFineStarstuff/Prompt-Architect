import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

# Add CheckCircle and ShieldAlert to lucide-react imports if not there
if 'CheckCircle' not in content or 'ShieldAlert' not in content:
    content = content.replace(
        "RotateCcw } from 'lucide-react';",
        "RotateCcw, CheckCircle, ShieldAlert } from 'lucide-react';"
    )

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
