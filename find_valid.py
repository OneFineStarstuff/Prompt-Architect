with open("src/App.tsx", "r") as f:
    lines = f.readlines()
for i, line in enumerate(lines):
    if "💡 Best Matches:" in line:
        print(f"Valid line ends around {i+1}")
