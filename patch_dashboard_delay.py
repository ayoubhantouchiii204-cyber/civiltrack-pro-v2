import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

target = """        const endDate = new Date(t.endDate || t.end).getTime();
        if (p < 100 && endDate < today) {
          delayedTasks++;
          criticalAlerts.push({
            type: 'delay',"""

replacement = """        const endDate = new Date(t.endDate || t.end).getTime();
        let isTaskDelayed = p < 100 && endDate < today;
        
        if (isTaskDelayed && project.suspensionDate && !project.resumptionDate) {
           const susTime = new Date(project.suspensionDate).getTime();
           if (endDate >= susTime) {
              isTaskDelayed = false; // Task was supposed to end after suspension started, so it's paused, not delayed.
           }
        }
        
        if (isTaskDelayed) {
          delayedTasks++;
          criticalAlerts.push({
            type: 'delay',"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Target not found")

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)

