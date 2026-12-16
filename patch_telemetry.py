import re

with open('src/pages/SystemicRiskTelemetry.tsx', 'r') as f:
    content = f.read()

if 'PDoomScatterplot' not in content:
    content = content.replace(
        "import { Activity, AlertTriangle } from 'lucide-react';",
        "import { Activity, AlertTriangle } from 'lucide-react';\nimport { PDoomScatterplot } from '../components/ui/PDoomScatterplot';"
    )

    # regex to replace the SVG block
    svg_block_regex = r'<div className="h-80 mt-6 border-l border-b border-slate-700 relative">.*?</div>\s*</div>'
    
    replacement = """<div className="h-[400px] mt-6 border border-slate-800 rounded-lg overflow-hidden bg-slate-950">
            <PDoomScatterplot />
          </div>
        </div>"""
        
    content = re.sub(svg_block_regex, replacement, content, flags=re.DOTALL)
    
    with open('src/pages/SystemicRiskTelemetry.tsx', 'w') as f:
        f.write(content)
