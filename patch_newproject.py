import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

# Add fields to initial form state
content = content.replace("serviceOrderDate: '',", "serviceOrderDate: '',\n    suspensionDate: '',\n    resumptionDate: '',")

# Add fields when loading project
content = content.replace("serviceOrderDate: project.serviceOrderDate || '',", "serviceOrderDate: project.serviceOrderDate || '',\n            suspensionDate: project.suspensionDate || '',\n            resumptionDate: project.resumptionDate || '',")

# Validation logic
validation_old = """    if (formData.serviceOrderDate && duration) {
      const start = new Date(formData.serviceOrderDate);
      if (!isNaN(start.getTime())) {
        const end = new Date(start);
        end.setDate(end.getDate() + parseInt(duration));
        setEndDate(end.toLocaleDateString('fr-FR'));
      } else {
        setEndDate('');
      }
    } else {
      setEndDate('');
    }
  }, [formData.serviceOrderDate, duration]);"""

validation_new = """    if (formData.serviceOrderDate && duration) {
      const start = new Date(formData.serviceOrderDate);
      if (!isNaN(start.getTime())) {
        const end = new Date(start);
        let suspensionDays = 0;
        if (formData.suspensionDate) {
          const susDate = new Date(formData.suspensionDate);
          if (formData.resumptionDate) {
            const resDate = new Date(formData.resumptionDate);
            if (resDate >= susDate) {
              suspensionDays = Math.floor((resDate.getTime() - susDate.getTime()) / (1000 * 3600 * 24));
            }
          } else {
             const current = new Date();
             if (current >= susDate) {
               suspensionDays = Math.floor((current.getTime() - susDate.getTime()) / (1000 * 3600 * 24));
             }
          }
        }
        end.setDate(end.getDate() + parseInt(duration) + suspensionDays);
        setEndDate(end.toLocaleDateString('fr-FR'));
      } else {
        setEndDate('');
      }
    } else {
      setEndDate('');
    }
  }, [formData.serviceOrderDate, duration, formData.suspensionDate, formData.resumptionDate]);"""

if validation_old in content:
    content = content.replace(validation_old, validation_new)

# Save fields
save_old = """      if (formData.serviceOrderDate !== undefined) finalProjectData.serviceOrderDate = formData.serviceOrderDate;"""
save_new = """      if (formData.serviceOrderDate !== undefined) finalProjectData.serviceOrderDate = formData.serviceOrderDate;
      if (formData.suspensionDate !== undefined) finalProjectData.suspensionDate = formData.suspensionDate;
      if (formData.resumptionDate !== undefined) finalProjectData.resumptionDate = formData.resumptionDate;"""

if save_old in content:
    content = content.replace(save_old, save_new)


# Render fields
render_old = """              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de l'ordre de service (OS) <span className="text-red-500">*</span></label>
                <input name="serviceOrderDate" required value={formData.serviceOrderDate} onChange={handleChange} type="date" className="w-full theme-input" />
              </div>"""

render_new = """              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de l'ordre de service (OS) <span className="text-red-500">*</span></label>
                <input name="serviceOrderDate" required value={formData.serviceOrderDate} onChange={handleChange} type="date" className="w-full theme-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de suspension (OS d'arrêt)</label>
                <input name="suspensionDate" value={formData.suspensionDate} onChange={handleChange} type="date" min={formData.serviceOrderDate || ''} className="w-full theme-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de reprise (OS de reprise)</label>
                <input name="resumptionDate" value={formData.resumptionDate} onChange={handleChange} type="date" min={formData.suspensionDate || formData.serviceOrderDate || ''} className="w-full theme-input" />
              </div>"""

if render_old in content:
    content = content.replace(render_old, render_new)


with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

print("Patched NewProject.tsx")
