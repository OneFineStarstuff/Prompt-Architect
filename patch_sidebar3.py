import re

with open('src/components/layout/Sidebar.tsx', 'r') as f:
    content = f.read()

if '/architecture' not in content:
    content = content.replace(
        "{ path: '/pqc-ledger', label: 'PQC Ledger', icon: Key },",
        "{ path: '/pqc-ledger', label: 'PQC Ledger', icon: Key },\n  { path: '/architecture', label: 'Architecture Feed', icon: Network },"
    )
    
    with open('src/components/layout/Sidebar.tsx', 'w') as f:
        f.write(content)
