import re
with open('src/pages/ProjectDetails.tsx', 'r') as f:
    content = f.read()

old_disp = """                  {(() => {
                    const { remainingDays: rd, isOverdue } = calculateRemainingDays(project);
                    if (rd === 0 && !isOverdue) return null;
                    return isOverdue ? (
                      <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mt-1 bg-red-50 dark:bg-red-900/30 inline-block px-1.5 py-0.5 rounded-sm">En retard de {Math.abs(rd)} jours</p>
                    ) : (
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{rd} jours restants</p>
                    );
                  })()}"""

new_disp = """                  {(() => {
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

if old_disp in content:
    content = content.replace(old_disp, new_disp)
else:
    print("Could not find old display logic in ProjectDetails")

with open('src/pages/ProjectDetails.tsx', 'w') as f:
    f.write(content)
print("Patched ProjectDetails")
