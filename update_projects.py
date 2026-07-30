import re

with open('src/pages/Projects.tsx', 'r') as f:
    content = f.read()

# 1. Update the status badge render
badge_target = re.compile(r'              \{\(\(\) => \{\n                const \{ status, isSuspended \} = calculateRemainingDays\(project\);\n                let badgeColor = "bg-white/90 text-blue-700 dark:bg-dark-surface/90 dark:text-blue-400";\n                if \(status === \'Project Active\'\) badgeColor = "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400";\n                else if \(status === \'Project Suspended\'\) badgeColor = "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400";\n                else if \(status === \'Project Not Started\'\) badgeColor = "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400";\n                else if \(status === \'Project Overdue\'\) badgeColor = "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400";\n                \n                return \(\n                  <div className=\{`absolute top-4 right-4 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold \$\{badgeColor\}`\}>\n                    \{status === \'Project Active\' \? \'Actif\' : \n                     status === \'Project Suspended\' \? \'Suspendu\' : \n                     status === \'Project Not Started\' \? \'Non Démarré\' : \n                     status === \'Project Overdue\' \? \'En Retard\' : project\.status\}\n                  </div>\n                \);\n              \}\)\(\)\}')

badge_replacement = """              {(() => {
                const { status } = calculateRemainingDays(project);
                let badgeColor = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"; // default gray
                if (status === 'Projet actif') badgeColor = "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400";
                else if (status === 'Projet en arrêt') badgeColor = "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400";
                else if (status === 'Projet hors délai') badgeColor = "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400";
                
                return (
                  <div className={`absolute top-4 right-4 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>
                    {status}
                  </div>
                );
              })()}"""

if badge_target.search(content):
    content = badge_target.sub(badge_replacement, content)
    print("Badge replaced")
else:
    print("Badge target not found")

# 2. Update the Dates du projet block
dates_target = re.compile(r'                      <p><span className="text-slate-500 font-normal">OS:</span> \{project\.serviceOrderDate \? new Date\(project\.serviceOrderDate\)\.toLocaleDateString\(\'fr-FR\'\) : \(project\.rawStartDate \? new Date\(project\.rawStartDate\)\.toLocaleDateString\(\'fr-FR\'\) : \'N/A\'\)\}</p>.*?\}\)\(\)\}\n                      </div>\n                      \{\(\(\) => \{\n                        const \{ remainingDays: rd, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays \} = calculateRemainingDays\(project\);\n                        if \(\!hasStarted\) \{\n                          return <p className="text-\[11px\] text-slate-600 dark:text-slate-400 font-bold mt-2 bg-slate-100 dark:bg-slate-800 inline-block px-1\.5 py-0\.5 rounded-sm">Projet non démarré</p>;\n                        \}\n                        if \(isSuspended\) \{\n                          return <p className="text-\[11px\] text-orange-600 dark:text-orange-400 font-bold mt-2 bg-orange-50 dark:bg-orange-900/30 inline-block px-1\.5 py-0\.5 rounded-sm">Projet suspendu \(\{suspensionDays\}j\)</p>;\n                        \}\n                        if \(isOverdue\) \{\n                          return <p className="text-\[11px\] text-red-600 dark:text-red-400 font-bold mt-2 bg-red-50 dark:bg-red-900/30 inline-block px-1\.5 py-0\.5 rounded-sm">Projet en retard \(\+\{overdueDays\} jours\)</p>;\n                        \}\n                        return \(\n                          <p className="text-\[11px\] text-blue-600 dark:text-blue-400 font-bold mt-2 bg-blue-50 dark:bg-blue-900/30 inline-block px-1\.5 py-0\.5 rounded-sm">\{rd\} jours restants</p>\n                        \);\n                      \}\)\(\)\}', re.DOTALL)

dates_replacement = """                      <p><span className="text-slate-500 font-normal">OS:</span> {project.serviceOrderDate ? new Date(project.serviceOrderDate).toLocaleDateString('fr-FR') : (project.rawStartDate ? new Date(project.rawStartDate).toLocaleDateString('fr-FR') : 'N/A')}</p>
                        {(() => {
                           const { adjustedEndDate } = calculateRemainingDays(project);
                           return adjustedEndDate ? <p><span className="text-slate-500 font-normal">Fin prévue:</span> {adjustedEndDate.toLocaleDateString('fr-FR')}</p> : null;
                        })()}
                      </div>
                      {(() => {
                        const { remainingDays: rd, status } = calculateRemainingDays(project);
                        if (status === 'Projet non démarré') {
                          return <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold mt-2 bg-slate-100 dark:bg-slate-800 inline-block px-1.5 py-0.5 rounded-sm">Projet non démarré</p>;
                        }
                        if (status === 'Projet hors délai') {
                          return <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mt-2 bg-red-50 dark:bg-red-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet hors délai</p>;
                        }
                        return (
                          <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-2 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{rd} {rd === 1 ? 'jour restant' : 'jours restants'}</p>
                        );
                      })()}"""

if dates_target.search(content):
    content = dates_target.sub(dates_replacement, content)
    print("Dates replaced")
else:
    print("Dates target not found")

with open('src/pages/Projects.tsx', 'w') as f:
    f.write(content)

