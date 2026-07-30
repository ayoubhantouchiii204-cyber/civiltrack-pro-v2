import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

# In handleSubmit, we have:
# const finalProjectData = { ...formData, ... };
# let updatedProjects;
# if (isEditMode) {
#    ...
# }

target = """      let updatedProjects;
      if (isEditMode) {
        updatedProjects = projects.map((p: any) => p.id === id ? recalculateProjectDates({ ...p, ...finalProjectData }) : p);
      }"""

replacement = """      let updatedProjects;
      if (isEditMode) {
        const oldProject = projects.find((p: any) => p.id === id);
        updatedProjects = projects.map((p: any) => p.id === id ? recalculateProjectDates({ ...p, ...finalProjectData }) : p);
        const newProject = updatedProjects.find((p: any) => p.id === id);
        
        if (oldProject && newProject) {
           if (!oldProject.suspensionDate && newProject.suspensionDate) {
              triggerNotification({
                 title: 'Projet suspendu',
                 message: `Le projet ${newProject.name} a été suspendu le ${new Date(newProject.suspensionDate).toLocaleDateString('fr-FR')}.`,
                 type: 'warning',
                 timestamp: new Date().toISOString(),
                 priority: 'high',
                 projectId: newProject.id
              });
           }
           if (!oldProject.resumptionDate && newProject.resumptionDate) {
              triggerNotification({
                 title: 'Projet repris',
                 message: `Le projet ${newProject.name} a repris le ${new Date(newProject.resumptionDate).toLocaleDateString('fr-FR')}. Dates recalculées.`,
                 type: 'success',
                 timestamp: new Date().toISOString(),
                 priority: 'high',
                 projectId: newProject.id
              });
           }
           if (oldProject.duration !== newProject.duration || oldProject.serviceOrderDate !== newProject.serviceOrderDate) {
              triggerNotification({
                 title: 'Planning recalculé',
                 message: `Le planning du projet ${newProject.name} a été recalculé suite à des modifications.`,
                 type: 'info',
                 timestamp: new Date().toISOString(),
                 priority: 'medium',
                 projectId: newProject.id
              });
           }
        }
      }"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Target not found")

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)
