import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Let's count open and close braces, divs, etc.
# Actually, the linter says:
# src/App.tsx(11992,7): error TS1005: ')' expected.
# src/App.tsx(11993,5): error TS1109: Expression expected.
# src/App.tsx(11994,3): error TS1109: Expression expected.

# Let's look at the end of the file.
lines = content.split('\n')
tail = lines[-30:]
for i, line in enumerate(tail):
    print(f"{len(lines) - 30 + i + 1}: {line}")
