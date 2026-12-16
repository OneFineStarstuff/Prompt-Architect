with open('src/pages/PromptArchitect.tsx', 'r') as f:
    content = f.read()

# Add handler functions
handler_code = """  const handleAddNegativeConstraints = () => {
    const template = `\\n\\n### Negative Constraints\\n- DO NOT include unverified or speculative claims without explicitly denoting uncertainty.\\n- DO NOT generate conversational filler, boilerplate preambles, or sycophantic praise.\\n- DO NOT adopt an informal, casual, or condescending tone; maintain objective rigor.\\n- AVOID output formats outside the specified schema; do not omit mandatory fields.\\n- DO NOT bypass safety, privacy, or sovereign governance constraints (e.g. ISO 42001, NIST AI RMF).`;
    setPromptText(prev => (prev ? prev.trim() + template : template.trim()));
    addToast('Injected Negative Constraints section into prompt', 'success');
  };

  const handleAddUnderlyingAssumptions = () => {
    const template = `\\n\\n### Underlying Assumptions\\n- The input data provided in template variables is authentic, calibrated, and non-adversarial.\\n- The execution environment maintains cryptographic WORM audit integrity (AWS S3 Object Lock).\\n- The end consumer possesses domain expertise and requires high-density analytical reasoning.\\n- Downstream system actions adhere to active EAIP protocol containment boundaries.`;
    setPromptText(prev => (prev ? prev.trim() + template : template.trim()));
    addToast('Injected Underlying Assumptions section into prompt', 'success');
  };
"""

if 'handleAddNegativeConstraints' not in content:
    content = content.replace(
        "const handleExportCurrentPrompt = () => {",
        handler_code + "\n  const handleExportCurrentPrompt = () => {"
    )

# Add toolbar inside User Input Area
target_user_input = """              {/* User Input Area */}
              <div className="flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shrink-0 min-h-[150px]">
                <SyntaxHighlightedEditor"""

replacement_user_input = """              {/* User Input Area */}
              <div className="flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shrink-0 min-h-[150px]">
                {/* Structural Injection Toolbar */}
                <div className="flex items-center justify-between px-3 py-1.5 bg-slate-950 border-b border-slate-800 text-xs shrink-0">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5 text-cyan-400" /> Prompt Blueprint Helpers
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddNegativeConstraints}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-slate-700 font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                      title="Add explicit Negative Constraints detailing what the AI must actively avoid"
                    >
                      <ShieldAlert className="w-3 h-3 text-amber-400" /> + Negative Constraints
                    </button>
                    <button
                      type="button"
                      onClick={handleAddUnderlyingAssumptions}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-indigo-200 border border-slate-700 font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                      title="Add Underlying Assumptions detailing core conditions and prerequisite beliefs"
                    >
                      <CheckCircle className="w-3 h-3 text-indigo-400" /> + Underlying Assumptions
                    </button>
                  </div>
                </div>

                <SyntaxHighlightedEditor"""

content = content.replace(target_user_input, replacement_user_input)

with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write(content)

print("Patched PromptArchitect.tsx with blueprint helper toolbar")
