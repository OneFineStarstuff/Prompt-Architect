import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "import { Code, Settings, Sparkles, Server, SplitSquareHorizontal, History, Library, Activity, Download, GitCommit, Save, RotateCcw } from 'lucide-react';",
    "import { Code, Settings, Sparkles, Server, SplitSquareHorizontal, History, Library, Activity, Download, GitCommit, Save, RotateCcw, CheckCircle, ShieldAlert } from 'lucide-react';"
)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
