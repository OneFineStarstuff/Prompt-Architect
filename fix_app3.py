with open("src/App.tsx", "r") as f:
    content = f.read()

# Just strip the </main> and anything that's wrong.
# Let's replace the end of the file.
new_tail = """
          </div>
        )}
    </div>
  );
}
"""

# Let's find the closing brace of the main container, maybe we just need to close correctly.
import re
end_idx = content.rfind("</div>")
if end_idx != -1:
    content = content[:end_idx]
end_idx = content.rfind("</main>")
if end_idx != -1:
    content = content[:end_idx]

content += """
    </div>
  );
}
"""
with open("src/App.tsx", "w") as f:
    f.write(content)
