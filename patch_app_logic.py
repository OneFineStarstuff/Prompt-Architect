import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# 3. UseEffect hooks
hooks_additions = """
  // Global Search shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Linter Logic
  useEffect(() => {
    if (!selectedTemplate) return;
    const diagnostics: { type: 'error' | 'warning', message: string, variable?: string }[] = [];
    const contentText = editingContent;
    const validations = selectedTemplate.variableValidations || {};
    const descriptions = selectedTemplate.variableDescriptions || {};

    const openBraces = (contentText.match(/\{\{/g) || []).length;
    const closeBraces = (contentText.match(/\}\}/g) || []).length;
    if (openBraces !== closeBraces) {
      diagnostics.push({ type: 'error', message: `Handlebars Syntax Error: Unbalanced braces. Found ${openBraces} open '{{' and ${closeBraces} close '}}'.` });
    }

    const parsedVars = new Set<string>();
    let match;
    const regex = /\{\{([^}]+)\}\}/g;
    while ((match = regex.exec(contentText)) !== null) {
      const varName = match[1].trim();
      parsedVars.add(varName);
      
      if (!descriptions[varName] || descriptions[varName].trim() === "") {
        diagnostics.push({ type: 'warning', message: `Variable '{{${varName}}}' is used in the prompt but missing a description.`, variable: varName });
      }
    }

    Object.keys(validations).forEach(varName => {
      if (!parsedVars.has(varName)) {
        diagnostics.push({ type: 'warning', message: `Variable '{{${varName}}}' is configured but unused in the prompt text.`, variable: varName });
      }
    });

    setLinterDiagnostics(diagnostics);
  }, [editingContent, selectedTemplate?.variableValidations, selectedTemplate?.variableDescriptions]);
"""
content = content.replace("useEffect(() => {\n    if (!isAuthReady) return;", hooks_additions + "\n  useEffect(() => {\n    if (!isAuthReady) return;")

with open("src/App.tsx", "w") as f:
    f.write(content)
