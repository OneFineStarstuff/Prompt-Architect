import re

with open('src/components/layout/Sidebar.tsx', 'r') as f:
    content = f.read()

if 'architecture' not in content:
    content = content.replace(
        "{ icon: Zap, label: 'PQC Ledger', path: '/pqc-ledger' },",
        "{ icon: Zap, label: 'PQC Ledger', path: '/pqc-ledger' },\n  { icon: Server, label: 'Agent Architecture', path: '/architecture' },"
    )
    
    with open('src/components/layout/Sidebar.tsx', 'w') as f:
        f.write(content)
