import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

target = """      if (isEditMode) {
        projects = projects.map((p: any) => String(p.id) === String(finalProjectData.id) ? finalProjectData : p);
      } else {
        projects = [finalProjectData, ...projects];
      }"""

replacement = """      if (isEditMode) {
        const oldProject = projects.find((p: any) => String(p.id) === String(finalProjectData.id));
        const updatedProject = recalculateProjectDates(finalProjectData);
        projects = projects.map((p: any) => String(p.id) === String(updatedProject.id) ? updatedProject : p);
        
        if (oldProject) {
           if (!oldProject.suspensionDate && updatedProject.suspensionDate) {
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
           }
        }
      } else {
        const newProj = recalculateProjectDates(finalProjectData);
        projects = [newProj, ...projects];
      }"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Could not find target")

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)
