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
}

export function useNotificationsData() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAndGenerate = () => {
    setIsLoading(true);
    const projectsRaw = localStorage.getItem('civiltrack_projects');
    const tasksRaw = localStorage.getItem('civiltrack_tasks');
    const boqRaw = localStorage.getItem('civiltrack_boq');
    const reportsRaw = localStorage.getItem('civiltrack_reports');
    const documentsRaw = localStorage.getItem('civiltrack_documents');

    const projects: any[] = projectsRaw ? JSON.parse(projectsRaw) : [];
    const tasks: any[] = tasksRaw ? JSON.parse(tasksRaw) : [];
    const boq: any[] = boqRaw ? JSON.parse(boqRaw) : [];
    const reports: any[] = reportsRaw ? JSON.parse(reportsRaw) : [];
    const documents: any[] = documentsRaw ? JSON.parse(documentsRaw) : [];

    const metaRaw = localStorage.getItem('civiltrack_notifications_meta');
    const meta = metaRaw ? JSON.parse(metaRaw) : {};

    const generated: AppNotification[] = [];
    let metaUpdated = false;

    const addNotification = (
      id: string, 
      data: Omit<AppNotification, 'id' | 'isRead' | 'isArchived' | 'date'>, 
      dateOverride?: string
    ) => {
        if (!meta[id]) {
            meta[id] = { isRead: false, isArchived: false, isDeleted: false, date: dateOverride || new Date().toISOString() };
            metaUpdated = true;
        }
        if (!meta[id].isDeleted) {
            generated.push({
                ...data,
                id,
                isRead: meta[id].isRead,
                isArchived: meta[id].isArchived,
                date: meta[id].date
            });
        }
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    projects.forEach(p => {
        // --- 1. Planning ---
        const projectTasks = tasks.filter(t => t.projectId === p.id);
        projectTasks.forEach(t => {
            const startDate = new Date(t.startDate);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(t.endDate);
            endDate.setHours(0, 0, 0, 0);
            const diffDaysStart = Math.floor((startDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
            const diffDaysEnd = Math.floor((endDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
            
            const prog = Number(t.progress) || 0;
            const expectedProg = diffDaysStart >= 0 ? 0 : (diffDaysEnd < 0 ? 100 : Math.min(100, Math.max(0, ((today.getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100)));

            if (diffDaysStart === 0) {
                addNotification(`task-start-today-${t.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Planning', priority: 'Information',
                   title: 'Task starts today', description: `Task starts today.`,
                   details: [{ label: 'Task', value: t.name }],
                   linkTo: `/schedule`
                });
            } else if (diffDaysStart === 1) {
                addNotification(`task-start-1-${t.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Planning', priority: 'Information',
                   title: 'Task will start tomorrow', description: `Task is scheduled to start tomorrow.`,
                   details: [{ label: 'Task', value: t.name }, { label: 'Starts in', value: '1 Day' }],
                   linkTo: `/schedule`
                });
            } else if (diffDaysStart === 3) {
                addNotification(`task-start-3-${t.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Planning', priority: 'Medium',
                   title: 'Task will start in 3 days', description: `Task is scheduled to start in 3 days.`,
                   details: [{ label: 'Task', value: t.name }, { label: 'Starts in', value: '3 Days' }],
                   linkTo: `/schedule`
                });
            } else if (diffDaysStart === 7) {
                addNotification(`task-start-7-${t.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Planning', priority: 'Medium',
                   title: 'Task will start in 7 days', description: `Task is scheduled to start in 7 days.`,
                   details: [{ label: 'Task', value: t.name }, { label: 'Starts in', value: '7 Days' }],
                   linkTo: `/schedule`
                });
            }

            if (prog === 100) {
                addNotification(`task-completed-${t.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Planning', priority: 'Information',
                   title: 'Task completed', description: `Task has been completed.`,
                   details: [{ label: 'Task', value: t.name }],
                   linkTo: `/schedule`
                });
            } else if (expectedProg > prog + 15) {
                addNotification(`task-delayed-${t.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Planning', priority: 'Critical',
                   title: 'Task Delay', description: `Task is delayed significantly compared to plan.`,
                   details: [{ label: 'Task', value: t.name }, { label: 'Planned Progress', value: `${Math.round(expectedProg)}%` }, { label: 'Actual Progress', value: `${prog}%` }],
                   linkTo: `/schedule`
                });
            }
        });

        // --- 2. BOQ Alerts ---
        const projectBoq = boq.filter(b => b.projectId === p.id);
        projectBoq.forEach(b => {
            const qty = Number(b.qty) || 0;
            const exec = Number(b.execQty) || 0;
            
            // Simulating BOQ updated (we don't have historical data easily accessible here, so we track completion)
            if (qty > 0) {
                if (exec > qty) {
                    addNotification(`boq-exceed-${b.id}`, {
                       projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'BOQ', priority: 'Important',
                       title: 'Executed Quantity Exceeds Contract', description: `Executed quantity is greater than contract quantity.`,
                       details: [{ label: 'BOQ Item', value: b.designation }],
                       linkTo: `/boq`
                    });
                } else if (exec === qty) {
                    addNotification(`boq-completed-${b.id}`, {
                       projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'BOQ', priority: 'Information',
                       title: 'BOQ Item Reaches 100%', description: `BOQ item has been fully executed.`,
                       details: [{ label: 'BOQ Item', value: b.designation }],
                       linkTo: `/boq`
                    });
                } else if (qty - exec <= qty * 0.1 && exec > 0) {
                    addNotification(`boq-low-${b.id}`, {
                       projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'BOQ', priority: 'Medium',
                       title: 'Remaining Quantity Below 10%', description: `Less than 10% quantity remaining.`,
                       details: [{ label: 'BOQ Item', value: b.designation }],
                       linkTo: `/boq`
                    });
                }
            }
        });

        // --- 3. Daily Site Reports ---
        const projectReports = reports.filter(r => String(r.projectId) === String(p.id));
        projectReports.forEach(r => {
            const issues = (r.issues || '').toLowerCase();
            const safety = (r.safety || '').toLowerCase();
            const obs = (r.observations || '').toLowerCase();
            const hasPhotos = r.photos && r.photos.length > 0;
            
            if (safety.includes('accident')) {
                addNotification(`incident-accident-${r.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'DailySiteReports', priority: 'Critical',
                   title: 'Accident Reported', description: `An accident has been reported.`,
                   details: [{ label: 'Incident', value: r.safety || 'Accident' }],
                   linkTo: `/progress`
                }, r.date);
            } else if (safety.includes('incident') || safety.includes('sécurité')) {
                addNotification(`incident-safety-${r.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'DailySiteReports', priority: 'Important',
                   title: 'Safety Incident', description: `A safety incident was recorded.`,
                   details: [{ label: 'Incident', value: r.safety || 'Safety Incident' }],
                   linkTo: `/progress`
                }, r.date);
            }

            if (issues.includes('critique') || issues.includes('arrêt') || obs.includes('critique')) {
                addNotification(`obs-critical-${r.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'DailySiteReports', priority: 'Critical',
                   title: 'Critical Observation', description: `A critical observation was added.`,
                   details: [{ label: 'Observation', value: 'Critical issue reported' }],
                   linkTo: `/progress`
                }, r.date);
            } else if (issues.length > 15 || obs.includes('important')) {
                addNotification(`obs-important-${r.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'DailySiteReports', priority: 'Important',
                   title: 'Important Observation', description: `An important observation was added.`,
                   details: [{ label: 'Observation', value: 'Important issue reported' }],
                   linkTo: `/progress`
                }, r.date);
            }

            if (hasPhotos) {
                addNotification(`report-photos-${r.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'DailySiteReports', priority: 'Information',
                   title: 'Photos Uploaded', description: `Photos were uploaded in daily report.`,
                   details: [{ label: 'Date', value: new Date(r.date).toLocaleDateString() }],
                   linkTo: `/progress`
                }, r.date);
            }
        });

        // --- 4. Reports ---
        const projectDocs = documents.filter(d => String(d.projectId) === String(p.id));
        projectDocs.forEach(d => {
            if (d.category === 'Report' && d.name.toLowerCase().includes('hebdo')) {
                addNotification(`doc-weekly-${d.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Reports', priority: 'Information',
                   title: 'Weekly Report Generated', description: `A weekly report was generated.`,
                   details: [{ label: 'Document', value: d.name }],
                   linkTo: `/reports`
                }, d.date);
            } else if (d.category === 'Report' && d.name.toLowerCase().includes('mensuel')) {
                addNotification(`doc-monthly-${d.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Reports', priority: 'Important',
                   title: 'Monthly Report Generated', description: `A monthly report was generated.`,
                   details: [{ label: 'Document', value: d.name }],
                   linkTo: `/reports`
                }, d.date);
            }
        });

        // --- 5. Analytics ---
        let totalTaskProgress = 0;
        let financialAmount = 0;
        let contractAmount = 0;
        projectBoq.forEach(b => {
            contractAmount += (Number(b.qty)||0) * (Number(b.price)||0);
            financialAmount += (Number(b.execQty)||0) * (Number(b.price)||0);
        });
        projectTasks.forEach(t => {
            totalTaskProgress += (Number(t.progress)||0);
        });
        const physicalProg = projectTasks.length > 0 ? totalTaskProgress / projectTasks.length : 0;
        const financialProg = contractAmount > 0 ? (financialAmount / contractAmount) * 100 : 0;
        
        let healthScore = 100;
        if (physicalProg < 20 && financialProg > 40) healthScore -= 30;
        if (projectTasks.some(t => {
            const sd = new Date(t.startDate); sd.setHours(0,0,0,0);
            const ed = new Date(t.endDate); ed.setHours(0,0,0,0);
            const expected = Math.min(100, Math.max(0, ((today.getTime() - sd.getTime()) / (ed.getTime() - sd.getTime())) * 100));
            return expected > (Number(t.progress)||0) + 20;
        })) healthScore -= 20;
        if (projectReports.some(r => r.safety?.includes('accident'))) healthScore -= 30;

        if (healthScore < 50) {
            addNotification(`analytics-health-${p.id}`, {
               projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Analytics', priority: 'Critical',
               title: 'Project Health Score Critical', description: `Project health score has fallen to critical levels.`,
               details: [{ label: 'Health Score', value: `${Math.round(healthScore)}/100` }],
               linkTo: `/analytics`
            });
        }
        
        // Physical progress falls behind Planned progress
        let expectedOverallPhysical = 0;
        let validTasks = 0;
        projectTasks.forEach(t => {
            const sd = new Date(t.startDate); sd.setHours(0,0,0,0);
            const ed = new Date(t.endDate); ed.setHours(0,0,0,0);
            if (sd.getTime() <= today.getTime()) {
                const expected = Math.min(100, Math.max(0, ((today.getTime() - sd.getTime()) / (ed.getTime() - sd.getTime())) * 100));
                expectedOverallPhysical += expected;
                validTasks++;
            }
        });
        expectedOverallPhysical = validTasks > 0 ? expectedOverallPhysical / validTasks : 0;

        if (physicalProg < expectedOverallPhysical - 10) {
            addNotification(`analytics-phys-behind-${p.id}`, {
               projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Analytics', priority: 'Important',
               title: 'Physical Progress Behind', description: `Physical progress has fallen behind planned progress.`,
               details: [{ label: 'Planned', value: `${Math.round(expectedOverallPhysical)}%` }, { label: 'Physical', value: `${Math.round(physicalProg)}%` }],
               linkTo: `/analytics`
            });
        }

        if (Math.abs(financialProg - physicalProg) > 15 && projectTasks.length > 0) {
            addNotification(`analytics-fin-phys-${p.id}`, {
               projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Analytics', priority: 'Important',
               title: 'Financial Progress Differs', description: `Financial progress differs significantly from physical progress.`,
               details: [{ label: 'Financial Progress', value: `${financialProg.toFixed(1)}%` }, { label: 'Physical Progress', value: `${physicalProg.toFixed(1)}%` }],
               linkTo: `/analytics`
            });
        }

        // --- 6. Contract ---
        if (p.endDate) {
            const contractEndDate = new Date(p.endDate);
            contractEndDate.setHours(0, 0, 0, 0);
            const diffContract = Math.floor((contractEndDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
            
            if (diffContract < 0) {
                addNotification(`contract-passed-${p.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Contract', priority: 'Critical',
                   title: 'Contract Deadline Passed', description: `Contract completion date has passed.`,
                   details: [{ label: 'Contract End Date', value: contractEndDate.toLocaleDateString() }],
                   linkTo: `/settings`
                });
            } else if (diffContract === 0) {
                addNotification(`contract-0-${p.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Contract', priority: 'Critical',
                   title: 'Tomorrow is Contract Completion Date', description: `Contract completes tomorrow.`,
                   details: [{ label: 'Contract End Date', value: contractEndDate.toLocaleDateString() }],
                   linkTo: `/settings`
                });
            } else if (diffContract === 3) {
                addNotification(`contract-3-${p.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Contract', priority: 'Critical',
                   title: '3 Days Remain for Contract', description: `Only 3 days remain before contract completion.`,
                   details: [{ label: 'Contract End Date', value: contractEndDate.toLocaleDateString() }],
                   linkTo: `/settings`
                });
            } else if (diffContract === 7) {
                addNotification(`contract-7-${p.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Contract', priority: 'Important',
                   title: '7 Days Remain for Contract', description: `Only 7 days remain before contract completion.`,
                   details: [{ label: 'Contract End Date', value: contractEndDate.toLocaleDateString() }],
                   linkTo: `/settings`
                });
            } else if (diffContract === 15) {
                addNotification(`contract-15-${p.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Contract', priority: 'Important',
                   title: '15 Days Remain for Contract', description: `15 days remain before contract completion.`,
                   details: [{ label: 'Contract End Date', value: contractEndDate.toLocaleDateString() }],
                   linkTo: `/settings`
                });
            } else if (diffContract === 30) {
                addNotification(`contract-30-${p.id}`, {
                   projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Contract', priority: 'Medium',
                   title: '30 Days Remain for Contract', description: `30 days remain before contract completion.`,
                   details: [{ label: 'Contract End Date', value: contractEndDate.toLocaleDateString() }],
                   linkTo: `/settings`
                });
            }
        }
    });

    if (metaUpdated) {
        localStorage.setItem('civiltrack_notifications_meta', JSON.stringify(meta));
    }

    setNotifications(generated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setIsLoading(false);
  };

  useEffect(() => {
    fetchAndGenerate();
    
    const handleUpdate = () => {
        fetchAndGenerate();
    };
    window.addEventListener('projectsUpdated', handleUpdate);
    window.addEventListener('tasksUpdated', handleUpdate);
    window.addEventListener('boqUpdated', handleUpdate);
    window.addEventListener('reportsUpdated', handleUpdate);
    window.addEventListener('documentsUpdated', handleUpdate);

    return () => {
        window.removeEventListener('projectsUpdated', handleUpdate);
        window.removeEventListener('tasksUpdated', handleUpdate);
        window.removeEventListener('boqUpdated', handleUpdate);
        window.removeEventListener('reportsUpdated', handleUpdate);
        window.removeEventListener('documentsUpdated', handleUpdate);
    };
  }, []);

  const markAsRead = (ids: string[]) => {
      const metaRaw = localStorage.getItem('civiltrack_notifications_meta');
      const meta = metaRaw ? JSON.parse(metaRaw) : {};
      ids.forEach(id => {
          if (meta[id]) meta[id].isRead = true;
      });
      localStorage.setItem('civiltrack_notifications_meta', JSON.stringify(meta));
      fetchAndGenerate();
  };

  const markAsUnread = (ids: string[]) => {
      const metaRaw = localStorage.getItem('civiltrack_notifications_meta');
      const meta = metaRaw ? JSON.parse(metaRaw) : {};
      ids.forEach(id => {
          if (meta[id]) meta[id].isRead = false;
      });
      localStorage.setItem('civiltrack_notifications_meta', JSON.stringify(meta));
      fetchAndGenerate();
  };

  const archive = (ids: string[]) => {
      const metaRaw = localStorage.getItem('civiltrack_notifications_meta');
      const meta = metaRaw ? JSON.parse(metaRaw) : {};
      ids.forEach(id => {
          if (meta[id]) meta[id].isArchived = true;
      });
      localStorage.setItem('civiltrack_notifications_meta', JSON.stringify(meta));
      fetchAndGenerate();
  };

  const deleteNotifs = (ids: string[]) => {
      const metaRaw = localStorage.getItem('civiltrack_notifications_meta');
      const meta = metaRaw ? JSON.parse(metaRaw) : {};
      ids.forEach(id => {
          if (meta[id]) meta[id].isDeleted = true;
      });
      localStorage.setItem('civiltrack_notifications_meta', JSON.stringify(meta));
      fetchAndGenerate();
  };

  return { notifications, isLoading, markAsRead, markAsUnread, archive, deleteNotifs };
}
