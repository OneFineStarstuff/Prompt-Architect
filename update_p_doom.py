with open('src/components/SystemicRiskDashboard.tsx', 'r') as f:
    content = f.read()

# Make the initial pDoom smaller just so we don't start with alarm
content = content.replace("const [pDoom, setPDoom] = useState(0.04);", "const [pDoom, setPDoom] = useState(0.00014);")

with open('src/components/SystemicRiskDashboard.tsx', 'w') as f:
    f.write(content)
