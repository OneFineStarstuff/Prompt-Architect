with open("src/App.tsx", "r") as f:
    lines = f.readlines()

div_count = 0
for i in range(10319, len(lines)):
    line = lines[i]
    if "<div" in line:
        div_count += line.count("<div")
    if "</div" in line:
        div_count -= line.count("</div")
    if div_count == 0:
        print(f"Closing div found at line {i+1}")
        break
