import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

recalc_func = """
export function recalculateProjectDates(project: any) {
  if (!project) return project;

  const suspensionDateStr = project.suspensionDate;
  const resumptionDateStr = project.resumptionDate;
  
  // We need to determine the total suspension days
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
    } else {
      // If no resumption date, project is suspended.
      // Should we shift tasks by current days? No, we wait for resumption to shift future tasks, 
      // or we shift them dynamically as days pass? The instruction says:
      // "If both Suspension Date and Resumption Date exist, calculate: Suspension Duration = Resumption Date - Suspension Date + 1 day"
      // "automatically shift the task by the Suspension Duration"
      // So if Resumption doesn't exist yet, suspensionDays = 0 for shifting.
      suspensionDays = 0;
    }
  }

  // Update tasks
  if (project.planningTasks && Array.isArray(project.planningTasks)) {
    project.planningTasks = project.planningTasks.map((task: any) => {
      // Initialize original dates if missing
      if (!task.originalStartDate) task.originalStartDate = task.startDate;
      if (!task.originalEndDate) task.originalEndDate = task.endDate;

      const origStart = new Date(task.originalStartDate);
      const origEnd = new Date(task.originalEndDate);
      
      let newStart = new Date(origStart);
      let newEnd = new Date(origEnd);

      if (suspensionDays > 0 && suspensionDateStr) {
        const susDate = new Date(suspensionDateStr);
        susDate.setHours(0, 0, 0, 0);
        
        // Starts on or after Suspension Date
        if (origStart >= susDate) {
          newStart.setDate(newStart.getDate() + suspensionDays);
        }
        
        // Finishes after Suspension Date
        if (origEnd >= susDate) {
          newEnd.setDate(newEnd.getDate() + suspensionDays);
        }
      }

      return {
        ...task,
        startDate: newStart.toISOString().split('T')[0],
        endDate: newEnd.toISOString().split('T')[0]
      };
    });
  }

  return project;
}
"""

if "recalculateProjectDates" not in content:
    content += "\n" + recalc_func

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)
