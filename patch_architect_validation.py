import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

# Add validation check to execution handlers
handle_simulate_replacement = """  const validateVariables = (text: string) => {
    const matches = text.match(/\{\{([a-zA-Z0-9_]+)\}\}/g);
    if (matches && matches.length > 0) {
      addToast(`Validation Alert: The following variables are unassigned in the test pane: ${matches.map(m => m.replace(/[{}]/g, '')).join(', ')}.`, 'warning');
      return false;
    }
    return true;
  };

  const handleSimulateWrapper = () => {
    if (validateVariables(promptText)) {
      handleSimulate();
    }
  };

  const handleTestBenchWrapper = () => {
    if (validateVariables(promptText)) {
      handleTestBench();
    }
  };"""

# I need to find where handleSimulate is and replace the button click handlers.
# Actually we can just create the wrappers and replace the button onClick references.

if 'const validateVariables' not in content:
    content = content.replace(
        "const handleExportTemplates = () => {",
        handle_simulate_replacement + "\n\n  const handleExportTemplates = () => {"
    )

    # replace button onClick references for Simulate Execution and Run Test Bench
    # in editor tab
    content = content.replace(
        "onClick={activeTab === 'editor' ? handleSimulate : handleTestBench}",
        "onClick={activeTab === 'editor' ? handleSimulateWrapper : handleTestBenchWrapper}"
    )

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
