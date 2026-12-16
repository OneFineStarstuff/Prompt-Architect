with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "<PromptVersionsTab promptText={promptText} setPromptText={setPromptText} versions={versions} setVersions={setVersions} />",
    "<PromptVersionsTab promptText={promptText} setPromptText={setPromptText} versions={versions} setVersions={setVersions} setActiveTab={setActiveTab} />"
)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
