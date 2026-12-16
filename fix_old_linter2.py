import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# find Linter Console and remove it using regex
content = re.sub(r'\{\/\*\s*Linter Console\s*\*\/\}.*?Prompt Linter Diagnostics.*?\}\)\}\s*<\/div>\s*<\/div>\s*\)\}', '', content, flags=re.DOTALL)

with open("src/App.tsx", "w") as f:
    f.write(content)
