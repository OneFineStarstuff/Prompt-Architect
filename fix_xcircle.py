import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Remove 'XCircle,' from all imports
content = content.replace("import { XCircle,", "import {")
content = content.replace("import { XCircle, ", "import { ")

# Add it specifically to lucide-react if not present
if "XCircle" not in content.split("lucide-react")[0].split("import {")[-1]:
    # find the lucide-react import block and add it
    lucide_match = re.search(r"import \{([^}]+)\} from \"lucide-react\";", content)
    if lucide_match:
        inner = lucide_match.group(1)
        if "XCircle" not in inner:
            new_inner = inner + ", XCircle"
            content = content.replace(lucide_match.group(0), f"import {{{new_inner}}} from \"lucide-react\";")

with open("src/App.tsx", "w") as f:
    f.write(content)
