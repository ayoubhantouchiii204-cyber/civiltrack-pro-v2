import re

with open('src/pages/Boq.tsx', 'r') as f:
    content = f.read()

content = content.replace("deletedBoqTasks: []", "")

with open('src/pages/Boq.tsx', 'w') as f:
    f.write(content)

