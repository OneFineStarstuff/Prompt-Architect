with open("src/App.tsx", "r") as f:
    content = f.read()

import re

# Find all occurrences of </div> at the end, and we'll remove them one by one until it compiles? No, let's just strip a few more divs
end_idx = content.rfind("</div>")
if end_idx != -1:
    content = content[:end_idx]

content += """
    </div>
  );
}
"""
with open("src/App.tsx", "w") as f:
    f.write(content)
