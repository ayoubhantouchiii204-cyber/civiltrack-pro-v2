import re

with open('src/components/reports/ReportGeneratorView.tsx', 'r') as f:
    content = f.read()

target = """                <div className="grid grid-cols-3 gap-2 col-span-2">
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

replacement = """                <div className="grid grid-cols-3 gap-2 col-span-2">
                  <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">Fin prévue</span>
                  <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">
                    {(() => {
                       const { adjustedEndDate } = calculateRemainingDays(project);
                       return adjustedEndDate ? adjustedEndDate.toLocaleDateString('fr-FR') : (project.endDate || 'Non définie');
                    })()}
                  </span>
                </div>"""

if target in content:
    content = content.replace(target, replacement)

# Add import if missing
if "calculateRemainingDays" not in content[:1500]:
    content = content.replace("import { formatCurrency", "import { calculateRemainingDays } from '../../utils/dateUtils';\nimport { formatCurrency")

with open('src/components/reports/ReportGeneratorView.tsx', 'w') as f:
    f.write(content)

