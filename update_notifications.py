import re

with open('src/hooks/useNotificationsData.ts', 'r') as f:
    content = f.read()

# We need to insert the suspension check inside `projects.forEach(p => {`
# after `// 6. Project Overdue` block or similar.

suspension_check = """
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
                            title: 'Alerte de suspension',
                            description: `Le projet est suspendu depuis plus d'un mois.\nOrdre d'Arrêt N° ${wo.orderNumber || '-'}\nDate: ${new Date(wo.date).toLocaleDateString('fr-FR')}\nÉcoulé: ${Math.floor(diffDays)} jours\nVeuillez émettre un Ordre de Reprise ou vérifier le statut du projet.`,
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
                        list[existingIdx].isArchived = true;
                        // Or if it needs to say "Resolved" in title, we can just archive it as requested.
                        listChanged = true;
                    }
                }
            }
        });
"""

# Insert before `// 6. Project Overdue`
content = content.replace('// 6. Project Overdue', suspension_check + '\n        // 6. Project Overdue')

with open('src/hooks/useNotificationsData.ts', 'w') as f:
    f.write(content)
