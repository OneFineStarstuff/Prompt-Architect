import re
with open('src/components/AIGovernanceDashboard.tsx', 'r') as f:
    content = f.read()

# Replace the 30D data with a 30-day array
new_30d = "    '30D': Array.from({ length: 30 }, (_, i) => ({ timeLabel: `Day ${i + 1}`, value: 0.15 + Math.random() * 0.4 + (i>20 ? 0.3 : 0), driftLabel: (0.0032 + Math.random() * 0.01).toFixed(4), driftValue: 0.0032 + Math.random() * 0.01 }))"

content = re.sub(r"'30D': \[\s*\{ timeLabel: 'Day 1'.*?\]", new_30d, content, flags=re.DOTALL)

with open('src/components/AIGovernanceDashboard.tsx', 'w') as f:
    f.write(content)
print("Updated 30D data")
