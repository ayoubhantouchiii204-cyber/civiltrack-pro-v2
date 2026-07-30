import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

pattern = re.compile(r'return \{\s*\.\.\.task,\s*startDate: currentStart\.toISOString\(\)\.split\(\'T\'\)\[0\],\s*endDate: currentEnd\.toISOString\(\)\.split\(\'T\'\)\[0\]\s*\};\s*\}\);\s*\}')

replacement = """return {
        ...task,
        startDate: currentStart.toISOString().split('T')[0],
        endDate: currentEnd.toISOString().split('T')[0],
        duration: Math.ceil((currentEnd.getTime() - currentStart.getTime()) / (1000 * 3600 * 24))
      };
    });
  }"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    print("recalculateProjectDates duration updated")
else:
    print("pattern not found")

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)

