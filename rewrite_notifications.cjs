const fs = require('fs');

const file = 'src/hooks/useNotificationsData.ts';
const code = `import { useState, useEffect } from 'react';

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
    const tasksRaw = localStorage.getItem('civiltrack_tasks');
    const reportsRaw = localStorage.getItem('civiltrack_reports');
    
    const projects: any[] = projectsRaw ? JSON.parse(projectsRaw) : [];
    const tasks: any[] = tasksRaw ? JSON.parse(tasksRaw) : [];
    const reports: any[] = reportsRaw ? JSON.parse(reportsRaw) : [];
    
    let listChanged = false;

    const addAlert = (newNotif: AppNotification) => {
        if (newNotif.alertKey && list.some(n => n.alertKey === newNotif.alertKey)) return;
        list.push(newNotif);
        listChanged = true;
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    projects.forEach(p => {
        // 4. Missing Daily Reports
        if (p.startDate) {
            const start = new Date(p.startDate);
            start.setHours(0, 0, 0, 0);
            const projectReports = reports.filter(r => String(r.projectId) === String(p.id));
            
            const missingDates = [];
            for (let d = start.getTime(); d < today.getTime(); d += 24 * 3600 * 1000) {
                const dateObj = new Date(d);
                if (dateObj.getDay() !== 0) { // Not Sunday
                    const dateStr = dateObj.toISOString().split('T')[0];
                    const hasReport = projectReports.some(r => r.date.startsWith(dateStr));
                    if (!hasReport) {
                        missingDates.push(dateObj.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }));
                    }
                }
            }
            
            const alertKey = \`missing-reports-\${p.id}\`;
            const existingIdx = list.findIndex(n => n.alertKey === alertKey);
            
            if (missingDates.length > 0) {
                let title = "";
                let desc = "";
                if (missingDates.length === 1) {
                    title = "Rapport journalier manquant";
                    desc = \`Aucun rapport journalier n'a été enregistré pour le \${missingDates[0]}.\`;
                } else {
                    title = "Rapports journaliers manquants";
                    desc = \`Les rapports journaliers suivants sont manquants :\\n\\n• \${missingDates.join('\\n• ')}\`;
                }
                
                if (existingIdx >= 0) {
                    if (list[existingIdx].description !== desc) {
                        list[existingIdx].description = desc;
                        list[existingIdx].title = title;
                        list[existingIdx].date = new Date().toISOString();
                        list[existingIdx].isRead = false;
                        listChanged = true;
                    }
                } else {
                    addAlert({
                        id: crypto.randomUUID(),
                        alertKey,
                        projectId: p.id,
                        projectName: p.name,
                        contractNumber: p.contractNumber || '',
                        category: 'DailySiteReports',
                        priority: 'Medium',
                        icon: '📅',
                        title,
                        description: desc,
                        details: [],
                        date: new Date().toISOString(),
                        linkTo: \`/app/progress?projectId=\${p.id}\`,
                        isRead: false,
                        isArchived: false,
                        isDeleted: false
                    });
                }
            } else if (existingIdx >= 0) {
                if (!list[existingIdx].isDeleted) {
                    list[existingIdx].isArchived = true;
                    list[existingIdx].isDeleted = true; // Remove completely per prompt rules or just archive
                    listChanged = true;
                }
            }
        }

        // 6. Project Overdue
        if (p.endDate) {
            const contractEndDate = new Date(p.endDate);
            contractEndDate.setHours(0, 0, 0, 0);
            
            const projectTasks = tasks.filter(t => t.projectId === p.id);
            let totalTaskProgress = 0;
            projectTasks.forEach(t => totalTaskProgress += (Number(t.progress) || 0));
            const physicalProg = projectTasks.length > 0 ? totalTaskProgress / projectTasks.length : 0;

            const alertKey = \`proj-overdue-\${p.id}\`;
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
                        description: \`Le projet "\${p.name}" a dépassé son délai contractuel.\`,
                        details: [],
                        date: new Date().toISOString(),
                        linkTo: \`/app/projects/\${p.id}\`,
                        isRead: false,
                        isArchived: false,
                        isDeleted: false
                    });
                }
            } else if (physicalProg >= 100 && existingIdx >= 0) {
                if (!list[existingIdx].isArchived) {
                    list[existingIdx].isArchived = true;
                    listChanged = true;
                }
            }
        }

        // 5. Task Delayed
        const projectTasks = tasks.filter(t => t.projectId === p.id);
        projectTasks.forEach(t => {
            const endDate = new Date(t.endDate);
            endDate.setHours(0, 0, 0, 0);
            const diffDays = (today.getTime() - endDate.getTime()) / (1000 * 3600 * 24);
            const prog = Number(t.progress) || 0;
            
            const alertKey = \`task-delayed-\${t.id}\`;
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
                        description: \`La tâche "\${t.name}" est en retard depuis plus de deux jours.\`,
                        details: [],
                        date: new Date().toISOString(),
                        linkTo: \`/app/schedule?projectId=\${p.id}&taskId=\${t.id}\`,
                        isRead: false,
                        isArchived: false,
                        isDeleted: false
                    });
                }
            } else if (prog === 100 && existingIdx >= 0) {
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
`;

fs.writeFileSync(file, code);
