with open("src/App.tsx", "r") as f:
    content = f.read()

end_idx = content.rfind("</div>")
if end_idx != -1:
    content = content[:end_idx]

content += """
    </div>
  );
}
"""
with open("src/App.tsx", "w") as f:
    f.write(content)
