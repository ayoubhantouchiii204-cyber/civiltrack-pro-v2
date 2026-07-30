import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

# Update calculateRemainingDays to add + 1 for Resumption Date - Suspension Date
old_line = "suspensionDays = Math.floor((resDate.getTime() - susDate.getTime()) / (1000 * 3600 * 24));"
new_line = "suspensionDays = Math.floor((resDate.getTime() - susDate.getTime()) / (1000 * 3600 * 24)) + 1;"
content = content.replace(old_line, new_line)

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)

