import re

with open('src/components/layout/Sidebar.tsx', 'r') as f:
    content = f.read()

if '/zk-attestation' not in content:
    content = content.replace(
        "{ icon: Zap, label: 'PQC Ledger', path: '/pqc-ledger' },",
        "{ icon: Shield, label: 'zkML Ledger', path: '/zk-attestation' },\n  { icon: Zap, label: 'PQC Ledger', path: '/pqc-ledger' },"
    )
    
    with open('src/components/layout/Sidebar.tsx', 'w') as f:
        f.write(content)
