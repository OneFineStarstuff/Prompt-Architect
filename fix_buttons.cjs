const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

const buttonsToAdd = `
        <button
          onClick={() => setActiveBlueprintTab("digest")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "digest"
              ? "bg-purple-600 text-white shadow-md border border-purple-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <BookOpen className="w-3.5 h-3.5 text-purple-400" />
          Digest
        </button>
        <button
          onClick={() => setActiveBlueprintTab("safetyreport")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "safetyreport"
              ? "bg-blue-600 text-white shadow-md border border-blue-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          Safety Report
        </button>
        <button
          onClick={() => setActiveBlueprintTab("auditready")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "auditready"
              ? "bg-orange-600 text-white shadow-md border border-orange-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <FileText className="w-3.5 h-3.5 text-orange-400" />
          SGR-028 Audit
        </button>
        <button
          onClick={() => setActiveBlueprintTab("masterplan")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "masterplan"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Compass className="w-3.5 h-3.5 text-indigo-400" />
          Master Plan
        </button>
        <button
          onClick={() => setActiveBlueprintTab("giencodex")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "giencodex"
              ? "bg-cyan-600 text-white shadow-md border border-cyan-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Book className="w-3.5 h-3.5 text-cyan-400" />
          GIEN Codex
        </button>
`;

code = code.replace(
  /(\s*<\/button>\s*)(<\/div>\s*{\/\* Grid: Main interactive Workspace and Adaptive Recommendations \*\/})/,
  '$1' + buttonsToAdd + '$2'
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Fixed buttons");
