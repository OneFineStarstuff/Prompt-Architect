import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

if 'TokenEstimator' not in content:
    content = content.replace(
        "import { ABTestingBench } from '../components/ui/ABTestingBench';",
        "import { ABTestingBench } from '../components/ui/ABTestingBench';\nimport { TokenEstimator } from '../components/ui/TokenEstimator';"
    )
    
    # insert below the SyntaxHighlightedEditor
    target = """                  className="w-full flex-1 min-h-[150px]"
                />"""
    replacement = target + """
                <div className="absolute bottom-16 right-4 pointer-events-none">
                  <TokenEstimator text={promptText} />
                </div>"""
    content = content.replace(target, replacement)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
