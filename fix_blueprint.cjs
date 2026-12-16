const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

code = code.replace(
  /useState<"pcaas" \|useState<"sandbox" \| "pqc" \| "sentinel" \| "blueprint" \| "checklist">\| "swarm" \| "blueprint" \| "omnimonitor">/,
  'useState<"pcaas" | "sandbox" | "pqc" | "sentinel" | "swarm" | "blueprint" | "checklist" | "omnimonitor">'
);
fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Fixed useState");
