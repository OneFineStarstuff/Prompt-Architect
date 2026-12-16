import re
with open("src/components/PromptLibrary.tsx", "r") as f:
    content = f.read()

# Replace multiple userNotes and associatedAITask with just one optional
content = re.sub(r'  userNotes\??: string;\n', '', content)
content = re.sub(r'  associatedAITask\??: string;\n', '', content)

content = content.replace("description: string;", "description: string;\n  userNotes?: string;\n  associatedAITask?: string;")

with open("src/components/PromptLibrary.tsx", "w") as f:
    f.write(content)
