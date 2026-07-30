import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

target = """           if (!oldProject.suspensionDate && updatedProject.suspensionDate) {
              triggerNotification({
                 title: 'Projet suspendu',
                 message: `Le projet ${updatedProject.name} a été suspendu le ${new Date(updatedProject.suspensionDate).toLocaleDateString('fr-FR')}.`,
                 type: 'warning',
                 timestamp: new Date().toISOString(),
                 priority: 'high',
                 projectId: updatedProject.id
              });
           }
           if (!oldProject.resumptionDate && updatedProject.resumptionDate) {
              triggerNotification({
                 title: 'Projet repris',
                 message: `Le projet ${updatedProject.name} a repris le ${new Date(updatedProject.resumptionDate).toLocaleDateString('fr-FR')}. Dates recalculées.`,
                 type: 'success',
                 timestamp: new Date().toISOString(),
                 priority: 'high',
                 projectId: updatedProject.id
              });
           }
           if (oldProject.duration !== updatedProject.duration || oldProject.serviceOrderDate !== updatedProject.serviceOrderDate) {
              triggerNotification({
                 title: 'Planning recalculé',
                 message: `Le planning du projet ${updatedProject.name} a été recalculé suite à des modifications.`,
                 type: 'info',
                 timestamp: new Date().toISOString(),
                 priority: 'medium',
                 projectId: updatedProject.id
              });
           }"""

replacement = """           if (!oldProject.suspensionDate && updatedProject.suspensionDate) {
              triggerNotification({
                 projectId: updatedProject.id,
                 projectName: updatedProject.name,
                 contractNumber: updatedProject.contractNumber || '',
                 category: 'Planning',
                 title: 'Projet suspendu',
                 description: `Le projet ${updatedProject.name} a été suspendu le ${new Date(updatedProject.suspensionDate).toLocaleDateString('fr-FR')}.`,
                 date: new Date().toISOString(),
                 priority: 'Important',
                 icon: '⚠️',
                 details: [],
                 linkTo: `/app/projects/${updatedProject.id}`
              });
           }
           if (!oldProject.resumptionDate && updatedProject.resumptionDate) {
              triggerNotification({
                 projectId: updatedProject.id,
                 projectName: updatedProject.name,
                 contractNumber: updatedProject.contractNumber || '',
                 category: 'Planning',
                 title: 'Projet repris',
                 description: `Le projet ${updatedProject.name} a repris le ${new Date(updatedProject.resumptionDate).toLocaleDateString('fr-FR')}. Dates recalculées.`,
                 date: new Date().toISOString(),
                 priority: 'Important',
                 icon: '✅',
                 details: [],
                 linkTo: `/app/projects/${updatedProject.id}`
              });
           }
           if (oldProject.duration !== updatedProject.duration || oldProject.serviceOrderDate !== updatedProject.serviceOrderDate) {
              triggerNotification({
                 projectId: updatedProject.id,
                 projectName: updatedProject.name,
                 contractNumber: updatedProject.contractNumber || '',
                 category: 'Planning',
                 title: 'Planning recalculé',
                 description: `Le planning du projet ${updatedProject.name} a été recalculé suite à des modifications.`,
                 date: new Date().toISOString(),
                 priority: 'Information',
                 icon: '📅',
                 details: [],
                 linkTo: `/app/planning?projectId=${updatedProject.id}`
              });
           }"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Target not found in NewProject")

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

