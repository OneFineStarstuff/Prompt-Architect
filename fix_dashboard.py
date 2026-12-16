import re

with open("src/components/AIGovernanceDashboard.tsx", "r") as f:
    content = f.read()

# I need to remove what I added.
target = """            {/* NEW: TEMPLATE LIBRARY RISK HEATMAP */}"""
end_target = """              </div>
            </div>"""

start_idx = content.find(target)
if start_idx != -1:
    end_idx = content.find(end_target, start_idx) + len(end_target)
    # also remove the trailing newline I added
    content = content[:start_idx] + content[end_idx+1:]
    with open("src/components/AIGovernanceDashboard.tsx", "w") as f:
        f.write(content)
        print("Removed heatmap.")
else:
    print("Heatmap not found.")
