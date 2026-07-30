export function calculateRemainingDays(project: any) {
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
  if (project.workOrders && Array.isArray(project.workOrders) && project.workOrders.length > 0) {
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
    elapsedDays: consumedWorkingDays > 0 ? consumedWorkingDays : 0, 
    isOverdue: isOutOfTime, 
    hasStarted, 
    overdueDays: isOutOfTime ? Math.abs(remainingDays) : 0,
    isSuspended,
    adjustedEndDate: endDate,
    suspensionDays: totalSuspensionDays,
    status
  };
}


export function recalculateProjectDates(project: any) {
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
        // Do not shift completed tasks
        if (task.progress >= 100) continue;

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
        endDate: currentEnd.toISOString().split('T')[0],
        duration: Math.ceil((currentEnd.getTime() - currentStart.getTime()) / (1000 * 3600 * 24))
      };
    });
  }
  
  return project;
}


export function syncOriginalDates(task: any, project: any) {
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
}
