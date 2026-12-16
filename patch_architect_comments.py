import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

if 'TemplateComments' not in content:
    content = content.replace(
        "import { TokenEstimator } from '../components/ui/TokenEstimator';",
        "import { TokenEstimator } from '../components/ui/TokenEstimator';\nimport { TemplateComments } from '../components/ui/TemplateComments';"
    )
    
    # insert below the User Input Area
    target = """              </div>

              {/* Test Bench Results Area */}"""
    replacement = """              </div>
              
              {/* Template Comments Area (Editor Only) */}
              {activeTab === 'editor' && (
                <TemplateComments />
              )}

              {/* Test Bench Results Area */}"""
    content = content.replace(target, replacement)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
