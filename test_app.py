import subprocess

for i in range(10):
    with open("src/App.tsx", "r") as f:
        content = f.read()

    # Remove the last </div>
    end_idx = content.rfind("</div>")
    if end_idx != -1:
        content = content[:end_idx] + "  );\n}"
    
    with open("src/App.tsx", "w") as f:
        f.write(content)

    res = subprocess.run(["npx", "tsc", "--noEmit"], capture_output=True, text=True)
    if res.returncode == 0:
        print(f"Success after removing {i+1} more divs")
        break
    else:
        print(f"Failed. Output: {res.stdout}")
        
    # restore and try removing more
    content = content[:content.rfind("  );\n}")]
    with open("src/App.tsx", "w") as f:
        f.write(content)
