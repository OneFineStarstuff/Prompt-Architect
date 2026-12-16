import re

with open('src/App.tsx', 'r') as f:
    lines = f.readlines()

def count_tags(start_line, end_line):
    text = "".join(lines[start_line:end_line])
    
    # Very rudimentary tag counter
    # Exclude self-closing tags
    open_tags = re.findall(r'<([a-zA-Z0-9]+)(?:[^>]*[^\/])?>', text)
    close_tags = re.findall(r'<\/([a-zA-Z0-9]+)>', text)
    
    # Filter out actual self closing tags that regex might miss
    # and <br>, <hr>, <img>, <input>, etc.
    void_elements = {'br', 'hr', 'img', 'input', 'meta', 'link', 'path', 'svg', 'circle'}
    
    open_counts = {}
    for tag in open_tags:
        if tag.lower() not in void_elements:
            open_counts[tag] = open_counts.get(tag, 0) + 1
            
    for tag in close_tags:
        if tag.lower() not in void_elements:
            if tag in open_counts:
                open_counts[tag] -= 1
            else:
                open_counts[tag] = -1

    for tag, count in open_counts.items():
        if count != 0:
            print(f"Tag {tag}: {count} unclosed")

print("Checking selectedTemplate block (8175 to 9459):")
count_tags(8175, 9460)

