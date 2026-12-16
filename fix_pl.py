with open("src/components/PromptLibrary.tsx", "r") as f:
    content = f.read()

content = content.replace("}];\\n\\nconst", "}];\n\nconst")
with open("src/components/PromptLibrary.tsx", "w") as f:
    f.write(content)
