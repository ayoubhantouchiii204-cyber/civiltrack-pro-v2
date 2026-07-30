import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

pattern = re.compile(r'\}, \[selectedProject\?\.boqFile, selectedProject\?\.id\]\);')

replacement = """}, [selectedProject?.boqFile, selectedProject?.id, JSON.stringify(selectedProject?.planningTasks)]);"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    print("Dependencies updated")
else:
    print("pattern not found")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)

