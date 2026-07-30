import re

with open('src/pages/Boq.tsx', 'r') as f:
    content = f.read()

# Replace deletedBoqTasks: [] with preserving the existing value
# Or just remove the line completely since ...p is already doing the preservation
content = re.sub(r'\s*deletedBoqTasks:\s*\[\],\n*', '\n', content)

with open('src/pages/Boq.tsx', 'w') as f:
    f.write(content)

