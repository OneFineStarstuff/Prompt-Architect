const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

code = code.replace(/activeTab/g, 'activeBlueprintTab');
code = code.replace(/setActiveTab/g, 'setActiveBlueprintTab');

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Fixed activeTab");
