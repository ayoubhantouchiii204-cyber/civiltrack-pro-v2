import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

target = """export function calculateRemainingDays(project: any) {
  if (!project) return { remainingDays: 0, elapsedDays: 0, isOverdue: false, hasStarted: false, overdueDays: 0, isSuspended: false, adjustedEndDate: null, suspensionDays: 0, status: 'Project Not Started' };
  
  const osDateStr = project.rawStartDate || project.serviceOrderDate;
  const durationStr = project.duration || project.durationDays || '0';
  const suspensionDateStr = project.suspensionDate;
  const resumptionDateStr = project.resumptionDate;
  
  if (!osDateStr) {
    return { remainingDays: 0, elapsedDays: 0, isOverdue: false, hasStarted: false, overdueDays: 0, isSuspended: false, adjustedEndDate: null, suspensionDays: 0, status: 'Project Not Started' };
  }
  
  const osDate = new Date(osDateStr);
  osDate.setHours(0, 0, 0, 0);
  const duration = parseFloat(durationStr) || 0;
  
  if (isNaN(osDate.getTime()) || duration <= 0) {
    return { remainingDays: 0, elapsedDays: 0, isOverdue: false, hasStarted: false, overdueDays: 0, isSuspended: false, adjustedEndDate: null, suspensionDays: 0, status: 'Project Not Started' };
  }
  
  const current = new Date();
  current.setHours(0, 0, 0, 0);
  
  let suspensionDays = 0;
  let isSuspended = false;
  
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
      if (current >= susDate) {
        isSuspended = true;
        suspensionDays = Math.floor((current.getTime() - susDate.getTime()) / (1000 * 3600 * 24));
      }
    }
  }
  
  const hasStarted = current >= osDate;
  
  const endDate = new Date(osDate);
  endDate.setDate(endDate.getDate() + duration + suspensionDays);
  
  const isOverdue = current >= endDate;
  
  let elapsedDays = 0;
  if (hasStarted) {
    elapsedDays = Math.floor((current.getTime() - osDate.getTime()) / (1000 * 3600 * 24));
  }
  
  const overdueDays = isOverdue ? Math.floor((current.getTime() - endDate.getTime()) / (1000 * 3600 * 24)) : 0;
  
  let remainingDays = 0;
  if (hasStarted && !isOverdue) {
    remainingDays = Math.floor((endDate.getTime() - current.getTime()) / (1000 * 3600 * 24));
  }
  
  let status = 'Project Not Started';
  const allTasksCompleted = project.planningTasks && project.planningTasks.length > 0 && project.planningTasks.every((t: any) => t.progress >= 100);
  if (allTasksCompleted) {
    status = 'Project Completed';
  } else if (!hasStarted) {
    status = 'Project Not Started';
  } else if (isSuspended) {
    status = 'Project Suspended';
  } else if (isOverdue) {
    status = 'Project Overdue';
  } else {
    status = 'Project Active';
  }
  
  return { 
    remainingDays, 
    elapsedDays, 
    isOverdue, 
    hasStarted, 
    overdueDays,
    isSuspended,
    adjustedEndDate: endDate,
    suspensionDays,
    status
  };
}"""

replacement = """export function calculateRemainingDays(project: any) {
  if (!project) return { remainingDays: 0, elapsedDays: 0, isOverdue: false, hasStarted: false, overdueDays: 0, isSuspended: false, adjustedEndDate: null, suspensionDays: 0, status: 'Projet non démarré' };
  
  const osDateStr = project.rawStartDate || project.serviceOrderDate;
  const durationStr = project.duration || project.durationDays || '0';
  
  if (!osDateStr) {
    return { remainingDays: 0, elapsedDays: 0, isOverdue: false, hasStarted: false, overdueDays: 0, isSuspended: false, adjustedEndDate: null, suspensionDays: 0, status: 'Projet non démarré' };
  }
  
  const osDate = new Date(osDateStr);
  osDate.setHours(0, 0, 0, 0);
  const duration = parseFloat(durationStr) || 0;
  
  if (isNaN(osDate.getTime()) || duration <= 0) {
    return { remainingDays: 0, elapsedDays: 0, isOverdue: false, hasStarted: false, overdueDays: 0, isSuspended: false, adjustedEndDate: null, suspensionDays: 0, status: 'Projet non démarré' };
  }
  
  const current = new Date();
  current.setHours(0, 0, 0, 0);
  
  let totalSuspensionDays = 0;
  let isSuspended = false;

  // Use WorkOrders history if available
  if (project.workOrders && Array.isArray(project.workOrders)) {
    const sortedWOs = [...project.workOrders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let suspensionStart: number | null = null;
    
    for (const wo of sortedWOs) {
      if (wo.type === "Ordre d'Arrêt") {
        suspensionStart = new Date(wo.date).setHours(0, 0, 0, 0);
        isSuspended = true;
      } else if (wo.type === "Ordre de Reprise" && suspensionStart !== null) {
        const resumptionDate = new Date(wo.date).setHours(0, 0, 0, 0);
        totalSuspensionDays += Math.floor((resumptionDate - suspensionStart) / (1000 * 3600 * 24));
        suspensionStart = null;
        isSuspended = false;
      }
    }
    
    if (suspensionStart !== null) {
      if (current.getTime() > suspensionStart) {
        totalSuspensionDays += Math.floor((current.getTime() - suspensionStart) / (1000 * 3600 * 24));
      }
    }
  } else {
    // Fallback for old records with no workOrders but existing suspensionDate
    const suspensionDateStr = project.suspensionDate;
    const resumptionDateStr = project.resumptionDate;
    
    if (suspensionDateStr) {
      const susDate = new Date(suspensionDateStr);
      susDate.setHours(0, 0, 0, 0);
      
      if (resumptionDateStr) {
        const resDate = new Date(resumptionDateStr);
        resDate.setHours(0, 0, 0, 0);
        if (resDate >= susDate) {
          totalSuspensionDays = Math.floor((resDate.getTime() - susDate.getTime()) / (1000 * 3600 * 24));
        }
      } else {
        if (current >= susDate) {
          isSuspended = true;
          totalSuspensionDays = Math.floor((current.getTime() - susDate.getTime()) / (1000 * 3600 * 24));
        }
      }
    }
  }
  
  const hasStarted = current >= osDate;
  
  const endDate = new Date(osDate);
  endDate.setDate(endDate.getDate() + duration + totalSuspensionDays);
  
  let elapsedDays = 0;
  if (hasStarted) {
    elapsedDays = Math.floor((current.getTime() - osDate.getTime()) / (1000 * 3600 * 24));
  }
  
  const consumedWorkingDays = elapsedDays - totalSuspensionDays;
  const remainingDays = duration - consumedWorkingDays;
  const isOutOfTime = remainingDays <= 0;
  
  let status = 'Projet non démarré';
  if (!hasStarted) {
    status = 'Projet non démarré';
  } else if (isSuspended) {
    status = 'Projet en arrêt';
  } else if (isOutOfTime) {
    status = 'Projet hors délai';
  } else {
    status = 'Projet actif';
  }
  
  return { 
    remainingDays: isOutOfTime ? 0 : remainingDays, 
    elapsedDays, 
    isOverdue: isOutOfTime, 
    hasStarted, 
    overdueDays: isOutOfTime ? Math.abs(remainingDays) : 0,
    isSuspended,
    adjustedEndDate: endDate,
    suspensionDays: totalSuspensionDays,
    status
  };
}"""

if target in content:
    content = content.replace(target, replacement)
    print("utils updated")
else:
    print("utils target not found")

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)

