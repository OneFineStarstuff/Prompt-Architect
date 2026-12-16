import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find = """  const highlightVariables = (text: string) => {
    if (!text) return [];
    const regex = /(\{\{[^}]+\}\})/g;
    const parts = text.split(regex);
    return parts.map((part, index) => {
      if (part.startsWith("{{") && part.endsWith("}}")) {
        const varName = part.substring(2, part.length - 2).trim();
        const isFocused = varName === hoveredVariable;
        const isSystem = ["system", "persona", "model", "agent", "config", "settings", "context", "date", "time", "user"].includes(varName.toLowerCase()) || 
                          varName.toLowerCase().includes("system") || 
                          varName.toLowerCase().includes("persona") || 
                          varName.toLowerCase().includes("model");
        const isLinked = selectedTemplate?.variableLinks && selectedTemplate.variableLinks[varName] !== undefined;
        
        if (isFocused) {
          return (
            <span key={index} className="bg-emerald-300 text-transparent font-extrabold border-b border-emerald-500 rounded-sm select-none ring-2 ring-emerald-400">
              {part}
            </span>
          );
        } else if (isSystem) {
          return (
            <span key={index} className="bg-purple-100 text-transparent font-bold border-b border-purple-300 rounded-sm select-none animate-pulse">
              {part}
            </span>
          );
        } else if (isLinked) {
          return (
            <span key={index} className="bg-indigo-100 text-transparent font-bold border-b border-indigo-300 rounded-sm select-none">
              {part}
            </span>
          );
        } else {
          return (
            <span key={index} className="bg-amber-100 text-transparent font-bold border-b border-amber-300 rounded-sm select-none">
              {part}
            </span>
          );
        }
      }
      return <span key={index} className="text-transparent">{part}</span>;
    });
  };"""

repl = """  const highlightVariables = (text: string) => {
    if (!text) return [];
    const regex = /(\{\{[^}]+\}\}|\{\{|\}\})/g;
    const parts = text.split(regex);
    return parts.map((part, index) => {
      if (part.startsWith("{{") && part.endsWith("}}")) {
        const varName = part.substring(2, part.length - 2).trim();
        const isFocused = varName === hoveredVariable;
        const isSystem = ["system", "persona", "model", "agent", "config", "settings", "context", "date", "time", "user"].includes(varName.toLowerCase()) || 
                          varName.toLowerCase().includes("system") || 
                          varName.toLowerCase().includes("persona") || 
                          varName.toLowerCase().includes("model");
        const isLinked = selectedTemplate?.variableLinks && selectedTemplate.variableLinks[varName] !== undefined;
        const hasWarning = linterDiagnostics.some(d => d.variable === varName);

        if (isFocused) {
          return (
            <span key={index} className="bg-emerald-300 text-transparent font-extrabold border-b border-emerald-500 rounded-sm select-none ring-2 ring-emerald-400">
              {part}
            </span>
          );
        } else if (hasWarning) {
          return (
            <span key={index} className="bg-red-200 text-transparent font-bold border-b-2 border-red-500 rounded-sm select-none underline decoration-wavy decoration-red-500" title="Missing description or unused variable">
              {part}
            </span>
          );
        } else if (isSystem) {
          return (
            <span key={index} className="bg-purple-100 text-transparent font-bold border-b border-purple-300 rounded-sm select-none animate-pulse">
              {part}
            </span>
          );
        } else if (isLinked) {
          return (
            <span key={index} className="bg-indigo-100 text-transparent font-bold border-b border-indigo-300 rounded-sm select-none">
              {part}
            </span>
          );
        } else {
          return (
            <span key={index} className="bg-amber-100 text-transparent font-bold border-b border-amber-300 rounded-sm select-none">
              {part}
            </span>
          );
        }
      } else if (part === "{{" || part === "}}") {
        return <span key={index} className="bg-red-300 text-transparent font-bold border-b-2 border-red-600 underline decoration-wavy decoration-red-600" title="Syntax Error: Mismatched Brace">{part}</span>;
      }
      return <span key={index} className="text-transparent">{part}</span>;
    });
  };"""

content = content.replace(find, repl)
with open("src/App.tsx", "w") as f:
    f.write(content)
