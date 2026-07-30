import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

content = content.replace("  dependencies?: string[];", "  dependencies?: string[];\n  originalStartDate?: string;\n  originalEndDate?: string;")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)
