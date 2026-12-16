with open('src/pages/ExecutiveSummary.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "circle.setAttribute('fill', n.status === 'CRITICAL' ? '#ef4444' : n.status === 'ELEVATED' || n.status === 'DEGRADED' ? '#f59e0b' : '#10b981');",
    "circle.setAttribute('fill', n.status === 'DEGRADED' ? '#ef4444' : n.status === 'ELEVATED' ? '#f59e0b' : '#10b981');"
)

with open('src/pages/ExecutiveSummary.tsx', 'w') as f:
    f.write(content)
