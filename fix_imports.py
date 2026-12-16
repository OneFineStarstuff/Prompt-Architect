import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Remove 'ShieldAlert,' from all imports
content = content.replace("import { ShieldAlert,", "import {")
content = content.replace("import { ShieldAlert, ", "import { ")

# Add it specifically to lucide-react if not present
if "ShieldAlert" not in content.split("lucide-react")[0].split("import {")[-1]:
    # find the lucide-react import block and add it
    lucide_match = re.search(r"import \{([^}]+)\} from \"lucide-react\";", content)
    if lucide_match:
        inner = lucide_match.group(1)
        if "ShieldAlert" not in inner:
            new_inner = inner + ", ShieldAlert"
            content = content.replace(lucide_match.group(0), f"import {{{new_inner}}} from \"lucide-react\";")

with open("src/App.tsx", "w") as f:
    f.write(content)
