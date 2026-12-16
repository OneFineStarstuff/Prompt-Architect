with open('src/pages/ZKAttestation.tsx', 'r') as f:
    content = f.read()

content = content.replace("Array.floor", "Math.floor")

with open('src/pages/ZKAttestation.tsx', 'w') as f:
    f.write(content)
