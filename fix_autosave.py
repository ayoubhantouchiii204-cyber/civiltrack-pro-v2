import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

pattern = re.compile(r'updatedProject = \{\s*\.\.\.p,\s*name: formData\.title,\s*contractNumber: formData\.contractNumber,.*?endDate: computedEndDate \|\| \'N/A\'\s*\};\s*return updatedProject;', re.DOTALL)

replacement = """updatedProject = { 
              ...p, 
              name: formData.title,
              contractNumber: formData.contractNumber,
              subject: formData.subject,
              client: formData.client,
              company: formData.company,
              controlBureau: formData.controlBureau,
              designOffice: formData.designOffice,
              status: formData.status, 
              contractAmount: formData.contractAmount ? parseFloat(formData.contractAmount) : 0, 
              rawStartDate: formData.serviceOrderDate, 
              durationDays: duration ? parseInt(duration) : 0, 
              endDate: computedEndDate || 'N/A',
              workOrders: workOrders
            };
            updatedProject = recalculateProjectDates(updatedProject);
            return updatedProject;"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    print("AutoSave updated")
else:
    print("pattern not found")

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

