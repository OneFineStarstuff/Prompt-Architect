with open('src/components/ui/PromptVersionsTab.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "setVersions: (updater: (prev: PromptVersion[]) => PromptVersion[]) => void;",
    "setVersions: (updater: (prev: PromptVersion[]) => PromptVersion[]) => void;\n  setActiveTab: (tab: 'editor' | 'testbench' | 'history' | 'versions') => void;"
)

content = content.replace(
    "export const PromptVersionsTab: React.FC<PromptVersionsTabProps> = ({ promptText, setPromptText, versions, setVersions }) => {",
    "export const PromptVersionsTab: React.FC<PromptVersionsTabProps> = ({ promptText, setPromptText, versions, setVersions, setActiveTab }) => {"
)

content = content.replace(
    "addToast('Version restored to editor.', 'info');",
    "addToast('Version restored to editor.', 'info');\n      setActiveTab('editor');"
)

with open('src/components/ui/PromptVersionsTab.tsx', 'w') as f:
    f.write(content)
