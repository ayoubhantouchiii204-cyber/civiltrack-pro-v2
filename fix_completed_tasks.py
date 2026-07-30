import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

pattern = re.compile(r'for \(const sus of suspensions\) \{\n\s*if \(currentStart\.getTime\(\) >= sus\.start\) \{')

replacement = """for (const sus of suspensions) {
        // Do not shift completed tasks
        if (task.progress >= 100) continue;

        if (currentStart.getTime() >= sus.start) {"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    print("Completed tasks check added")
else:
    print("pattern not found")

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)

