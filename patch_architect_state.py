import re

with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

# Add state and effect for auto-saving
state_code = """  const [saveStatus, setSaveStatus] = useState<'Saved' | 'Saving...' | 'Error'>('Saved');

  // Auto-save simulation
  React.useEffect(() => {
    if (!promptText) return;
    setSaveStatus('Saving...');
    const timer = setTimeout(() => {
      setSaveStatus('Saved');
    }, 800);
    return () => clearTimeout(timer);
  }, [promptText]);
"""

if 'const [saveStatus' not in content:
    content = content.replace(
        "const [qualityScore, setQualityScore] = useState(100);",
        "const [qualityScore, setQualityScore] = useState(100);\n" + state_code
    )

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)
