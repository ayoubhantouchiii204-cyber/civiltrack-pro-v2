import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

# Replace recalculateProjectDates
pattern1 = re.compile(r'export function recalculateProjectDates\(project: any\) \{.*?return project;\n\}', re.DOTALL)

replacement1 = """export function recalculateProjectDates(project: any) {
  if (!project) return project;
  
  let suspensions: { start: number, duration: number }[] = [];
  
  if (project.workOrders && Array.isArray(project.workOrders) && project.workOrders.length > 0) {
    const sortedWOs = [...project.workOrders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let suspensionStart: number | null = null;
    
    for (const wo of sortedWOs) {
      if (wo.type === "Ordre d'Arrêt") {
        suspensionStart = new Date(wo.date).setHours(0, 0, 0, 0);
      } else if (wo.type === "Ordre de Reprise" && suspensionStart !== null) {
        const resumptionDate = new Date(wo.date).setHours(0, 0, 0, 0);
        const duration = Math.floor((resumptionDate - suspensionStart) / (1000 * 3600 * 24));
        if (duration > 0) {
          suspensions.push({ start: suspensionStart, duration });
        }
        suspensionStart = null;
      }
    }
  } else {
    const suspensionDateStr = project.suspensionDate;
    const resumptionDateStr = project.resumptionDate;
    
    if (suspensionDateStr && resumptionDateStr) {
      const susDate = new Date(suspensionDateStr).setHours(0, 0, 0, 0);
      const resDate = new Date(resumptionDateStr).setHours(0, 0, 0, 0);
      if (resDate >= susDate) {
        suspensions.push({ start: susDate, duration: Math.floor((resDate - susDate) / (1000 * 3600 * 24)) });
      }
    }
  }

  if (project.planningTasks && Array.isArray(project.planningTasks)) {
    project.planningTasks = project.planningTasks.map((task: any) => {
      if (!task.originalStartDate) task.originalStartDate = task.startDate;
      if (!task.originalEndDate) task.originalEndDate = task.endDate;
      
      let currentStart = new Date(task.originalStartDate);
      let currentEnd = new Date(task.originalEndDate);
      
      for (const sus of suspensions) {
        if (currentStart.getTime() >= sus.start) {
          currentStart.setDate(currentStart.getDate() + sus.duration);
        }
        if (currentEnd.getTime() >= sus.start) {
          currentEnd.setDate(currentEnd.getDate() + sus.duration);
        }
      }
      
      return {
        ...task,
        startDate: currentStart.toISOString().split('T')[0],
        endDate: currentEnd.toISOString().split('T')[0]
      };
    });
  }
  
  return project;
}"""

# Replace syncOriginalDates
pattern2 = re.compile(r'export function syncOriginalDates\(task: any, project: any\) \{.*\}', re.DOTALL)

replacement2 = """export function syncOriginalDates(task: any, project: any) {
  let suspensions: { start: number, duration: number }[] = [];
  
  if (project?.workOrders && Array.isArray(project.workOrders) && project.workOrders.length > 0) {
    const sortedWOs = [...project.workOrders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let suspensionStart: number | null = null;
    
    for (const wo of sortedWOs) {
      if (wo.type === "Ordre d'Arrêt") {
        suspensionStart = new Date(wo.date).setHours(0, 0, 0, 0);
      } else if (wo.type === "Ordre de Reprise" && suspensionStart !== null) {
        const resumptionDate = new Date(wo.date).setHours(0, 0, 0, 0);
        const duration = Math.floor((resumptionDate - suspensionStart) / (1000 * 3600 * 24));
        if (duration > 0) {
          suspensions.push({ start: suspensionStart, duration });
        }
        suspensionStart = null;
      }
    }
  } else if (project?.suspensionDate && project?.resumptionDate) {
    const susDate = new Date(project.suspensionDate).setHours(0, 0, 0, 0);
    const resDate = new Date(project.resumptionDate).setHours(0, 0, 0, 0);
    if (resDate >= susDate) {
      suspensions.push({ start: susDate, duration: Math.floor((resDate - susDate) / (1000 * 3600 * 24)) });
    }
  }

  if (suspensions.length === 0) {
    task.originalStartDate = task.startDate;
    task.originalEndDate = task.endDate;
    return task;
  }
  
  let origStart = new Date(task.startDate);
  let origEnd = new Date(task.endDate);
  
  for (let i = suspensions.length - 1; i >= 0; i--) {
    const sus = suspensions[i];
    if (origStart.getTime() >= sus.start) {
      origStart.setDate(origStart.getDate() - sus.duration);
    }
    if (origEnd.getTime() >= sus.start) {
      origEnd.setDate(origEnd.getDate() - sus.duration);
    }
  }
  
  return {
    ...task,
    originalStartDate: origStart.toISOString().split('T')[0],
    originalEndDate: origEnd.toISOString().split('T')[0]
  };
}"""

if pattern1.search(content):
    content = pattern1.sub(replacement1, content)
    print("recalculateProjectDates updated")
else:
    print("recalculateProjectDates not found")

if pattern2.search(content):
    content = pattern2.sub(replacement2, content)
    print("syncOriginalDates updated")
else:
    print("syncOriginalDates not found")

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)

