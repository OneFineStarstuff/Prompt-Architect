import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

if 'AgentArchitectureExplorer' not in content:
    content = content.replace(
        "import { PQCLedger } from './pages/PQCLedger';",
        "import { PQCLedger } from './pages/PQCLedger';\nimport { AgentArchitectureExplorer } from './pages/AgentArchitectureExplorer';"
    )
    
    content = content.replace(
        '<Route path="/pqc-ledger" element={<PQCLedger />} />',
        '<Route path="/pqc-ledger" element={<PQCLedger />} />\n                <Route path="/architecture" element={<AgentArchitectureExplorer />} />'
    )
    
    with open('src/App.tsx', 'w') as f:
        f.write(content)
