with open('src/pages/PQCLedger.tsx', 'r') as f:
    content = f.read()

content = content.replace("disabled={isRotating || rotationComplete}", "disabled={isRotating}")
content = content.replace("rotationComplete ? ", "(!isRotating) ? ")
content = content.replace("!rotationComplete", "isRotating")

with open('src/pages/PQCLedger.tsx', 'w') as f:
    f.write(content)
