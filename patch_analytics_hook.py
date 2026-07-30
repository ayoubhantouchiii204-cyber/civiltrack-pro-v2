import re

with open('src/hooks/useAnalyticsData.ts', 'r') as f:
    content = f.read()

target = """           const end = new Date(t.endDate || t.end).getTime();
           if (prog < 100 && end < nowTime) {
              delayedTasks++;
           }"""

replacement = """           const end = new Date(t.endDate || t.end).getTime();
           let isDelayed = prog < 100 && end < nowTime;
           if (isDelayed && project?.suspensionDate && !project?.resumptionDate) {
               const susTime = new Date(project.suspensionDate).getTime();
               if (end >= susTime) isDelayed = false;
           }
           if (isDelayed) {
              delayedTasks++;
           }"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Target not found")

with open('src/hooks/useAnalyticsData.ts', 'w') as f:
    f.write(content)

