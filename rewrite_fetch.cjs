const fs = require('fs');

const file = 'src/hooks/useNotificationsData.ts';
let code = fs.readFileSync(file, 'utf8');

const match = code.match(/const fetchAndGenerate = \(\) => \{([\s\S]*?)  \};\n\n  useEffect\(/);
if (!match) {
    console.log("Could not find fetchAndGenerate");
    process.exit(1);
}

const replacement = `const fetchAndGenerate = () => {
    setIsLoading(true);
    const projectsRaw = localStorage.getItem('civiltrack_projects');
    const tasksRaw = localStorage.getItem('civiltrack_tasks');
    const reportsRaw = localStorage.getItem('civiltrack_reports');
    
    const projects: any[] = projectsRaw ? JSON.parse(projectsRaw) : [];
    const tasks: any[] = tasksRaw ? JSON.parse(tasksRaw) : [];
    const reports: any[] = reportsRaw ? JSON.parse(reportsRaw) : [];
    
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
        // 1. New Project Created
        addNotification(\`new-project-\${p.id}\`, {
            projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Planning', priority: 'Information',
            icon: '📁', title: 'Projet ajouté', description: \`Le projet "\${p.name}" a été ajouté avec succès.\`,
            details: [], linkTo: \`/projects\`
        }, p.createdAt || p.date);

        // 4. Project Deadline Exceeded
        if (p.endDate) {
            const contractEndDate = new Date(p.endDate);
            contractEndDate.setHours(0, 0, 0, 0);
            const diffDays = (today.getTime() - contractEndDate.getTime()) / (1000 * 3600 * 24);
            
            const projectTasks = tasks.filter(t => t.projectId === p.id);
            let totalTaskProgress = 0;
            projectTasks.forEach(t => totalTaskProgress += (Number(t.progress) || 0));
            const physicalProg = projectTasks.length > 0 ? totalTaskProgress / projectTasks.length : 0;

            if (diffDays > 0 && physicalProg < 100) {
                addNotification(\`proj-delayed-\${p.id}\`, {
                    projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Contract', priority: 'Critical',
                    icon: '🚨', title: 'Projet hors délai', description: \`Le projet "\${p.name}" a dépassé son délai contractuel.\`,
                    details: [], linkTo: \`/settings\`
                });
            }
        }

        // 3. Task Delayed
        const projectTasks = tasks.filter(t => t.projectId === p.id);
        projectTasks.forEach(t => {
            const endDate = new Date(t.endDate);
            endDate.setHours(0, 0, 0, 0);
            const diffDays = (today.getTime() - endDate.getTime()) / (1000 * 3600 * 24);
            const prog = Number(t.progress) || 0;
            
            if (diffDays > 2 && prog < 100) {
                addNotification(\`task-delayed-\${t.id}\`, {
                    projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'Planning', priority: 'Medium',
                    icon: '⚠️', title: 'Tâche en retard', description: \`La tâche "\${t.name}" est en retard depuis plus de deux jours.\`,
                    details: [], linkTo: \`/schedule\`
                });
            }
        });

        // Reports
        const projectReports = reports.filter(r => String(r.projectId) === String(p.id));
        
        // 2. Daily Report Created
        projectReports.forEach(r => {
            addNotification(\`report-created-\${r.id}\`, {
                projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'DailySiteReports', priority: 'Information',
                icon: '📝', title: 'Rapport journalier ajouté', description: \`Le rapport journalier du \${new Date(r.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} a été ajouté avec succès.\`,
                details: [], linkTo: \`/progress\`
            }, r.createdAt || r.date);
        });

        // 5. Missing Daily Report
        // Check for missing reports up to today (maybe past 30 days to avoid too many)
        if (p.startDate) {
            const start = new Date(p.startDate);
            start.setHours(0, 0, 0, 0);
            const checkStart = Math.max(start.getTime(), today.getTime() - (30 * 24 * 3600 * 1000)); // Limit to last 30 days
            
            for (let d = checkStart; d < today.getTime(); d += 24 * 3600 * 1000) {
                const dateObj = new Date(d);
                if (dateObj.getDay() !== 0) { // Not Sunday
                    const dateStr = dateObj.toISOString().split('T')[0];
                    const hasReport = projectReports.some(r => r.date.startsWith(dateStr));
                    if (!hasReport) {
                        const formattedDate = dateObj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
                        addNotification(\`missing-report-\${p.id}-\${dateStr}\`, {
                            projectId: p.id, projectName: p.name, contractNumber: p.contractNumber || 'N/A', category: 'DailySiteReports', priority: 'Medium',
                            icon: '📅', title: 'Rapport journalier manquant', description: \`Aucun rapport journalier n'a été enregistré pour la date du \${formattedDate}.\`,
                            details: [], linkTo: \`/progress\`
                        });
                    }
                }
            }
        }
    });

    if (metaUpdated) {
        localStorage.setItem('civiltrack_notifications_meta', JSON.stringify(meta));
    }
    setNotifications(generated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setIsLoading(false);
  };

  useEffect(`;

code = code.replace(match[0], replacement);
fs.writeFileSync(file, code);
console.log("Rewrote fetchAndGenerate");
