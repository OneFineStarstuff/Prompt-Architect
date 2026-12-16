with open('src/components/SystemicRiskDashboard.tsx', 'r') as f:
    content = f.read()

if "import DeepTimeSimulations" not in content:
    idx = content.rfind("import ")
    end_idx = content.find("\n", idx)
    content = content[:end_idx] + "\nimport DeepTimeSimulations from './DeepTimeSimulations';\nimport WormholeQuarantine from './WormholeQuarantine';" + content[end_idx:]

# Replace AGI containment section
old_agi = """          {activeTab === 'agi-containment' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>Risk Assessment & Containment Framework for AGI/ASI</h2>"""

new_agi = """          {activeTab === 'agi-containment' && (
            <div className="max-w-5xl mx-auto space-y-8">
              <WormholeQuarantine />
              <DeepTimeSimulations />
            </div>
          )}"""

import re
pattern = re.compile(r"\{\s*activeTab === 'agi-containment' && \(\s*<div className=\"max-w-4xl prose prose-invert prose-indigo\">\s*<h2>Risk Assessment & Containment Framework for AGI/ASI</h2>.*?\)\s*\}", re.DOTALL)

content = pattern.sub(new_agi, content)

with open('src/components/SystemicRiskDashboard.tsx', 'w') as f:
    f.write(content)
