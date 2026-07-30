import re

with open('src/components/reports/ReportGeneratorView.tsx', 'r') as f:
    content = f.read()

target = """                  return stakeholdersList.map((stk, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-2">
                      <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">{stk.label}</span>
                      <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{stk.value}</span>
                    </div>
                  ));
                })()}"""

replacement = """                  return stakeholdersList.map((stk, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-2">
                      <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">{stk.label}</span>
                      <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{stk.value}</span>
                    </div>
                  ));
                })()}
                
                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-dark-border col-span-2">
                  <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">Ordre de Service</span>
                  <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{project.serviceOrderDate || project.rawStartDate ? new Date(project.serviceOrderDate || project.rawStartDate).toLocaleDateString('fr-FR') : 'Non défini'}</span>
                </div>
                {project.suspensionDate && (
                  <div className="grid grid-cols-3 gap-2 col-span-2">
                    <span className="font-semibold text-orange-500 dark:text-orange-400 col-span-1">Suspension</span>
                    <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{new Date(project.suspensionDate).toLocaleDateString('fr-FR')}</span>
                  </div>
                )}
                {project.resumptionDate && (
                  <div className="grid grid-cols-3 gap-2 col-span-2">
                    <span className="font-semibold text-emerald-500 dark:text-emerald-400 col-span-1">Reprise</span>
                    <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{new Date(project.resumptionDate).toLocaleDateString('fr-FR')}</span>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2 col-span-2">
                  <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">Fin prévue</span>
                  <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">
                    {(() => {
                       if (!project.serviceOrderDate && !project.rawStartDate) return 'Non définie';
                       const start = new Date(project.serviceOrderDate || project.rawStartDate);
                       let susDays = 0;
                       if (project.suspensionDate) {
                         const susDate = new Date(project.suspensionDate);
                         if (project.resumptionDate) {
                           const resDate = new Date(project.resumptionDate);
                           susDays = Math.floor((resDate.getTime() - susDate.getTime()) / (1000 * 3600 * 24));
                         } else {
                           const current = new Date();
                           if (current > susDate) susDays = Math.floor((current.getTime() - susDate.getTime()) / (1000 * 3600 * 24));
                         }
                       }
                       start.setDate(start.getDate() + parseInt(project.duration || '0') + susDays);
                       return start.toLocaleDateString('fr-FR');
                    })()}
                  </span>
                </div>"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Could not find target")

with open('src/components/reports/ReportGeneratorView.tsx', 'w') as f:
    f.write(content)

print("Patched ReportGeneratorView")
