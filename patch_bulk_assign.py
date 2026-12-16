import re

with open("src/App.tsx", "r") as f:
    content = f.read()

state_additions = """
  const [bulkSelectedVariables, setBulkSelectedVariables] = useState<string[]>([]);
  const [bulkTargetGroup, setBulkTargetGroup] = useState<string>("");
"""

content = content.replace("  const [showBulkVariableEditModal, setShowBulkVariableEditModal] = useState(false);", "  const [showBulkVariableEditModal, setShowBulkVariableEditModal] = useState(false);" + state_additions)

with open("src/App.tsx", "w") as f:
    f.write(content)
