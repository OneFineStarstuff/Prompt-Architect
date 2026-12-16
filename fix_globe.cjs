const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

if (!code.includes('Globe')) {
  code = code.replace(/import \{/, 'import {\n  Globe,');
}

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Fixed globe");
