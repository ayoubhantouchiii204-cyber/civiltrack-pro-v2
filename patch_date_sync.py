import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

sync_func = """
export function syncOriginalDates(task: any, project: any) {
  const suspensionDateStr = project?.suspensionDate;
  const resumptionDateStr = project?.resumptionDate;
  
  let suspensionDays = 0;
  if (suspensionDateStr) {
    const susDate = new Date(suspensionDateStr);
    susDate.setHours(0, 0, 0, 0);
    
    if (resumptionDateStr) {
      const resDate = new Date(resumptionDateStr);
      resDate.setHours(0, 0, 0, 0);
      if (resDate >= susDate) {
        suspensionDays = Math.floor((resDate.getTime() - susDate.getTime()) / (1000 * 3600 * 24)) + 1;
      }
    }
  }

  if (suspensionDays === 0 || !suspensionDateStr) {
    task.originalStartDate = task.startDate;
    task.originalEndDate = task.endDate;
    return task;
  }
  
  const susDate = new Date(suspensionDateStr);
  susDate.setHours(0, 0, 0, 0);
  
  const newStart = new Date(task.startDate);
  if (newStart >= susDate) {
    newStart.setDate(newStart.getDate() - suspensionDays);
  }
  
  const newEnd = new Date(task.endDate);
  if (newEnd >= susDate) {
    newEnd.setDate(newEnd.getDate() - suspensionDays);
  }
  
  return {
    ...task,
    originalStartDate: newStart.toISOString().split('T')[0],
    originalEndDate: newEnd.toISOString().split('T')[0]
  };
}
"""

if "syncOriginalDates" not in content:
    content += "\n" + sync_func

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)
