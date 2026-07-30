import re

with open('src/components/analytics/AnalyticsModal.tsx', 'r') as f:
    content = f.read()

target = """      if (kpiId === 'delayedTasks') {
         title = 'Tâches en Retard';
         filterFn = (t: any) => (t.progress || 0) < 100 && new Date(t.endDate || t.end).getTime() < nowTime;
      } else if (kpiId === 'completedTasks') {"""

replacement = """      if (kpiId === 'delayedTasks') {
         title = 'Tâches en Retard';
         filterFn = (t: any) => {
            const p = t.progress || 0;
            const endDate = new Date(t.endDate || t.end).getTime();
            let isDelayed = p < 100 && endDate < nowTime;
            
            if (isDelayed && project?.suspensionDate && !project?.resumptionDate) {
               const susTime = new Date(project.suspensionDate).getTime();
               if (endDate >= susTime) isDelayed = false;
            }
            return isDelayed;
         };
      } else if (kpiId === 'completedTasks') {"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Target not found")

with open('src/components/analytics/AnalyticsModal.tsx', 'w') as f:
    f.write(content)

