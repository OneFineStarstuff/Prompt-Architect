import subprocess

res = subprocess.run(["npx", "tsc", "--noEmit"], capture_output=True, text=True)
print(res.stdout)
if res.returncode == 0:
    print("Compilation successful.")
else:
    print("Compilation failed.")
