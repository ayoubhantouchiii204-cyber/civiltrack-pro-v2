import re

with open('src/components/analytics/AnalyticsModal.tsx', 'r') as f:
    content = f.read()

target = """            let isDelayed = p < 100 && endDate < nowTime;
            
            if (isDelayed && project?.suspensionDate && !project?.resumptionDate) {
               const susTime = new Date(project.suspensionDate).getTime();
               if (endDate >= susTime) isDelayed = false;
            }"""

replacement = """            let isDelayed = p < 100 && endDate < nowTime;
            const proj = data?.targetProjects?.find((p: any) => p.id === t.projectId);
            if (isDelayed && proj?.suspensionDate && !proj?.resumptionDate) {
               const susTime = new Date(proj.suspensionDate).getTime();
               if (endDate >= susTime) isDelayed = false;
            }"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Target not found in AnalyticsModal")

with open('src/components/analytics/AnalyticsModal.tsx', 'w') as f:
    f.write(content)

