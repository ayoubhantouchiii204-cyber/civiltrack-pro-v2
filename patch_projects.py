import re

with open('src/pages/Projects.tsx', 'r') as f:
    content = f.read()

# Update the status badge in project cards
badge_old = """              <div className="absolute top-4 right-4 bg-white/90 dark:bg-dark-surface/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-blue-700 dark:text-blue-400 ">
                {project.status}
              </div>"""

badge_new = """              {(() => {
                const { status, isSuspended } = calculateRemainingDays(project);
                let badgeColor = "bg-white/90 text-blue-700 dark:bg-dark-surface/90 dark:text-blue-400";
                if (status === 'Project Active') badgeColor = "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400";
                else if (status === 'Project Suspended') badgeColor = "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400";
                else if (status === 'Project Not Started') badgeColor = "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400";
                else if (status === 'Project Overdue') badgeColor = "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400";
                
                return (
                  <div className={`absolute top-4 right-4 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>
                    {status === 'Project Active' ? 'Actif' : 
                     status === 'Project Suspended' ? 'Suspendu' : 
                     status === 'Project Not Started' ? 'Non Démarré' : 
                     status === 'Project Overdue' ? 'En Retard' : project.status}
                  </div>
                );
              })()}"""

if badge_old in content:
    content = content.replace(badge_old, badge_new)


# Update the duration rendering in project cards
dur_old = """                  <div className="flex items-start gap-2 col-span-2">
                    <Calendar className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Durée du projet</p>
                      <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">
                        {formatMonthYear(project.startDate, project.rawStartDate)} - {formatMonthYear(project.endDate)}
                      </p>
                      {(() => {
                        const { remainingDays: rd, isOverdue, hasStarted, overdueDays } = calculateRemainingDays(project);
                        if (!hasStarted) {
                          return <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold mt-1 bg-slate-100 dark:bg-slate-800 inline-block px-1.5 py-0.5 rounded-sm">Projet non démarré</p>;
                        }
                        if (isOverdue) {
                          return <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mt-1 bg-red-50 dark:bg-red-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet en retard (+{overdueDays} jours)</p>;
                        }
                        return (
                          <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{rd} jours restants</p>
                        );
                      })()}
                    </div>
                  </div>"""

dur_new = """                  <div className="flex items-start gap-2 col-span-2">
                    <Calendar className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Dates du projet</p>
                      <div className="text-sm font-medium text-slate-900 dark:text-dark-text-primary mt-1 space-y-1">
                        <p><span className="text-slate-500 font-normal">OS:</span> {project.serviceOrderDate ? new Date(project.serviceOrderDate).toLocaleDateString('fr-FR') : (project.rawStartDate ? new Date(project.rawStartDate).toLocaleDateString('fr-FR') : 'N/A')}</p>
                        {project.suspensionDate && (
                          <p><span className="text-orange-500 font-normal">Suspension:</span> {new Date(project.suspensionDate).toLocaleDateString('fr-FR')}</p>
                        )}
                        {project.resumptionDate && (
                          <p><span className="text-emerald-500 font-normal">Reprise:</span> {new Date(project.resumptionDate).toLocaleDateString('fr-FR')}</p>
                        )}
                        {(() => {
                           const { adjustedEndDate } = calculateRemainingDays(project);
                           return adjustedEndDate ? <p><span className="text-slate-500 font-normal">Fin prévue:</span> {adjustedEndDate.toLocaleDateString('fr-FR')}</p> : null;
                        })()}
                      </div>
                      {(() => {
                        const { remainingDays: rd, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
                        if (!hasStarted) {
                          return <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold mt-2 bg-slate-100 dark:bg-slate-800 inline-block px-1.5 py-0.5 rounded-sm">Projet non démarré</p>;
                        }
                        if (isSuspended) {
                          return <p className="text-[11px] text-orange-600 dark:text-orange-400 font-bold mt-2 bg-orange-50 dark:bg-orange-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet suspendu ({suspensionDays}j)</p>;
                        }
                        if (isOverdue) {
                          return <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mt-2 bg-red-50 dark:bg-red-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet en retard (+{overdueDays} jours)</p>;
                        }
                        return (
                          <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-2 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{rd} jours restants</p>
                        );
                      })()}
                    </div>
                  </div>"""

if dur_old in content:
    content = content.replace(dur_old, dur_new)


with open('src/pages/Projects.tsx', 'w') as f:
    f.write(content)

print("Patched Projects.tsx")
