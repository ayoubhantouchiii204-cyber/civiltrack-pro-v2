import { useState, useEffect } from 'react';

export type NotificationPriority = 'Critical' | 'Important' | 'Medium' | 'Information';
export type NotificationCategory = 'Planning' | 'BOQ' | 'Incident' | 'Analytics' | 'Contract' | 'Reports' | 'DailySiteReports';

export interface AppNotification {
  id: string;
  projectId: string;
  projectName: string;
  contractNumber: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  title: string;
  description: string;
  details: { label: string; value: string }[];
  date: string;
  linkTo: string;
  isRead: boolean;
  isArchived: boolean;
  isDeleted?: boolean;
  isResolved?: boolean;
  icon?: string;
  alertKey?: string;
}

export const triggerNotification = (newNotif: Omit<AppNotification, 'id' | 'isRead' | 'isArchived' | 'isDeleted'>) => {
    const listRaw = localStorage.getItem('civiltrack_notifications_list');
    let list: AppNotification[] = listRaw ? JSON.parse(listRaw) : [];
    
    list.push({
        ...newNotif,
        id: crypto.randomUUID(),
        isRead: false,
        isArchived: false,
        isDeleted: false
    });
    
    localStorage.setItem('civiltrack_notifications_list', JSON.stringify(list));
    window.dispatchEvent(new Event('notificationsUpdated'));
};

export function useNotificationsData() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAndGenerate = () => {
    setIsLoading(true);
    
    const listRaw = localStorage.getItem('civiltrack_notifications_list');
    let list: AppNotification[] = listRaw ? JSON.parse(listRaw) : [];
    
    const projectsRaw = localStorage.getItem('civiltrack_projects');
        const projects: any[] = projectsRaw ? JSON.parse(projectsRaw) : [];
    
    let listChanged = false;

    const addAlert = (newNotif: AppNotification) => {
        if (newNotif.alertKey && list.some(n => n.alertKey === newNotif.alertKey)) return;
        list.push(newNotif);
        listChanged = true;
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    projects.forEach(p => {
        
        // 7. Suspension Work Order Check
        const workOrders = p.workOrders || [];
        const sortedWOs = [...workOrders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        sortedWOs.forEach((wo, index) => {
            if (wo.type === "Ordre d'Arrêt") {
                const suspensionDate = new Date(wo.date);
                suspensionDate.setHours(0, 0, 0, 0);
                
                // Find if there is a corresponding resume order (first resume order after this suspension)
                const nextResumeWO = sortedWOs.slice(index + 1).find(w => w.type === "Ordre de Reprise");
                
                const diffDays = (today.getTime() - suspensionDate.getTime()) / (1000 * 3600 * 24);
                
                const alertKey = `suspension-alert-${wo.id}`;
                const existingIdx = list.findIndex(n => n.alertKey === alertKey);
                
                if (!nextResumeWO && diffDays > 30) {
                    if (existingIdx < 0) {
                        addAlert({
                            id: crypto.randomUUID(),
                            alertKey,
                            projectId: p.id,
                            projectName: p.name,
                            contractNumber: p.contractNumber || '',
                            category: 'Contract',
                            priority: 'Critical',
                            icon: '⛔',
                            title: 'Project Suspension Alert',
                            description: `The project has been suspended for more than one month.

Suspension Work Order No. ${wo.orderNumber || '-'}

Suspension Date:
${new Date(wo.date).toLocaleDateString('fr-FR')}

Elapsed:
${Math.floor(diffDays)} days

Please issue a Resume Work Order or review the project status.`,
                            details: [],
                            date: new Date().toISOString(),
                            linkTo: `/app/projects/${p.id}`,
                            isRead: false,
                            isArchived: false,
                            isDeleted: false
                        });
                    }
                } else if (nextResumeWO && existingIdx >= 0) {
                    // Automatically resolve the notification
                    if (!list[existingIdx].isArchived) {
                        list[existingIdx].isResolved = true;
                        list[existingIdx].isRead = true;
                        // Or if it needs to say "Resolved" in title, we can just archive it as requested.
                        listChanged = true;
                    }
                }
            }
        });

        // 6. Project Overdue
        if (p.endDate) {
            const contractEndDate = new Date(p.endDate);
            contractEndDate.setHours(0, 0, 0, 0);
            
            const projectTasks = p.planningTasks || [];
            let totalTaskProgress = 0;
            projectTasks.forEach(t => totalTaskProgress += (Number(t.progress) || 0));
            const physicalProg = projectTasks.length > 0 ? totalTaskProgress / projectTasks.length : 0;

            const alertKey = `proj-overdue-${p.id}`;
            const existingIdx = list.findIndex(n => n.alertKey === alertKey);

            if (today.getTime() > contractEndDate.getTime() && physicalProg < 100) {
                if (existingIdx < 0) {
                    addAlert({
                        id: crypto.randomUUID(),
                        alertKey,
                        projectId: p.id,
                        projectName: p.name,
                        contractNumber: p.contractNumber || '',
                        category: 'Contract',
                        priority: 'Critical',
                        icon: '🚨',
                        title: 'Projet hors délai',
                        description: `Le projet "${p.name}" a dépassé son délai contractuel.`,
                        details: [],
                        date: new Date().toISOString(),
                        linkTo: `/app/projects/${p.id}`,
                        isRead: false,
                        isArchived: false,
                        isDeleted: false
                    });
                }
            } else if (physicalProg >= 100 && existingIdx >= 0) {
                if (!list[existingIdx].isArchived) {
                    list[existingIdx].isResolved = true;
                        list[existingIdx].isRead = true;
                    listChanged = true;
                }
            }
        }

        // 5. Task Delayed
        const projectTasks = p.planningTasks || [];
        projectTasks.forEach(t => {
            const endDate = new Date(t.endDate);
            endDate.setHours(0, 0, 0, 0);
            const diffDays = (today.getTime() - endDate.getTime()) / (1000 * 3600 * 24);
            const prog = Number(t.progress) || 0;
            
            const alertKey = `task-delayed-${t.id}`;
            const existingIdx = list.findIndex(n => n.alertKey === alertKey);

            if (diffDays > 2 && prog < 100) {
                if (existingIdx < 0) {
                    addAlert({
                        id: crypto.randomUUID(),
                        alertKey,
                        projectId: p.id,
                        projectName: p.name,
                        contractNumber: p.contractNumber || '',
                        category: 'Planning',
                        priority: 'Medium',
                        icon: '⚠️',
                        title: 'Tâche en retard',
                        description: `La tâche "${t.name}" est en retard depuis plus de deux jours.`,
                        details: [],
                        date: new Date().toISOString(),
                        linkTo: `/app/schedule?projectId=${p.id}&taskId=${t.id}`,
                        isRead: false,
                        isArchived: false,
                        isDeleted: false
                    });
                }
            } else if (prog >= 100 && existingIdx >= 0) {
                // "Automatically remove the delay notification"
                list.splice(existingIdx, 1);
                listChanged = true;
            }
        });
    });

    if (listChanged) {
        localStorage.setItem('civiltrack_notifications_list', JSON.stringify(list));
    }
    
    setNotifications(list.filter(n => !n.isDeleted).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setIsLoading(false);
  };

  useEffect(() => {
    fetchAndGenerate();
    
    const handleUpdate = () => {
        fetchAndGenerate();
    };
    window.addEventListener('projectsUpdated', handleUpdate);
    window.addEventListener('tasksUpdated', handleUpdate);
    window.addEventListener('reportsUpdated', handleUpdate);
    window.addEventListener('notificationsUpdated', handleUpdate);
    
    return () => {
        window.removeEventListener('projectsUpdated', handleUpdate);
        window.removeEventListener('tasksUpdated', handleUpdate);
        window.removeEventListener('reportsUpdated', handleUpdate);
        window.removeEventListener('notificationsUpdated', handleUpdate);
    };
  }, []);

  const updateList = (updater: (n: AppNotification) => void) => {
      const listRaw = localStorage.getItem('civiltrack_notifications_list');
      let list: AppNotification[] = listRaw ? JSON.parse(listRaw) : [];
      list.forEach(updater);
      localStorage.setItem('civiltrack_notifications_list', JSON.stringify(list));
      window.dispatchEvent(new Event('notificationsUpdated'));
  }

  const markAsRead = (ids: string[]) => {
      updateList(n => { if (ids.includes(n.id)) n.isRead = true; });
  };
  const markAsUnread = (ids: string[]) => {
      updateList(n => { if (ids.includes(n.id)) n.isRead = false; });
  };
  const archive = (ids: string[]) => {
      updateList(n => { if (ids.includes(n.id)) n.isArchived = true; });
  };
  const deleteNotifs = (ids: string[]) => {
      updateList(n => { if (ids.includes(n.id)) n.isDeleted = true; });
  };

  return { notifications, isLoading, markAsRead, markAsUnread, archive, deleteNotifs };
}
