import re

with open('src/hooks/useAnalyticsData.ts', 'r') as f:
    content = f.read()

target = """           let isDelayed = prog < 100 && end < nowTime;
           if (isDelayed && project?.suspensionDate && !project?.resumptionDate) {
               const susTime = new Date(project.suspensionDate).getTime();
               if (end >= susTime) isDelayed = false;
           }"""

replacement = """           let isDelayed = prog < 100 && end < nowTime;
           const proj = targetProjects.find((p: any) => p.id === t.projectId);
           if (isDelayed && proj?.suspensionDate && !proj?.resumptionDate) {
               const susTime = new Date(proj.suspensionDate).getTime();
               if (end >= susTime) isDelayed = false;
           }"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Target not found in useAnalyticsData")

with open('src/hooks/useAnalyticsData.ts', 'w') as f:
    f.write(content)

