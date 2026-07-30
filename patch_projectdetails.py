import re

with open('src/pages/ProjectDetails.tsx', 'r') as f:
    content = f.read()

dur_old = """                  {(() => {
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
                  })()}"""

dur_new = """                  {(() => {
                    const { remainingDays: rd, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
                    if (!hasStarted) {
                      return <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold mt-1 bg-slate-100 dark:bg-slate-800 inline-block px-1.5 py-0.5 rounded-sm">Projet non démarré</p>;
                    }
                    if (isSuspended) {
                      return <p className="text-[11px] text-orange-600 dark:text-orange-400 font-bold mt-1 bg-orange-50 dark:bg-orange-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet suspendu ({suspensionDays}j)</p>;
                    }
                    if (isOverdue) {
                      return <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mt-1 bg-red-50 dark:bg-red-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet en retard (+{overdueDays} jours)</p>;
                    }
                    return (
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{rd} jours restants</p>
                    );
                  })()}"""

if dur_old in content:
    content = content.replace(dur_old, dur_new)

with open('src/pages/ProjectDetails.tsx', 'w') as f:
    f.write(content)
print("Patched ProjectDetails")
