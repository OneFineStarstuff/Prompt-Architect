import re

with open("src/components/PromptLibrary.tsx", "r") as f:
    content = f.read()

# Add INITIAL_EXECUTION_LOGS definition since it was accidentally deleted
missing_logs = """
const INITIAL_EXECUTION_LOGS: PromptPerformanceExecution[] = [];

export default function PromptLibrary() {"""

content = content.replace("export default function PromptLibrary() {", missing_logs)

with open("src/components/PromptLibrary.tsx", "w") as f:
    f.write(content)
