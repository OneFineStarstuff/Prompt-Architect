import re

with open('src/pages/SDTStressDrills.tsx', 'r') as f:
    content = f.read()

# Add showReplay condition at end
if '{showReplay && <ReplayModal onClose={() => setShowReplay(false)} />' not in content:
    content = content.replace(
        "</div>\n    </div>\n  );\n};",
        "</div>\n      {showReplay && <ReplayModal onClose={() => setShowReplay(false)} />}\n    </div>\n  );\n};"
    )

with open('src/pages/SDTStressDrills.tsx', 'w') as f:
    f.write(content)
