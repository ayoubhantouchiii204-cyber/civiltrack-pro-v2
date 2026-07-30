import re
with open('src/components/DashboardPrint.tsx', 'r') as f:
    content = f.read()

if "calculateRemainingDays" not in content:
    content = content.replace("import React from 'react';", "import React from 'react';\nimport { calculateRemainingDays } from '../utils/dateUtils';")

old_disp = """              <div className="mt-auto">
                <div className="flex items-baseline gap-2">
                  <span className={`text-2xl font-black ${remainingDays < 0 ? 'text-red-600' : 'text-slate-900'}`}>{Math.abs(remainingDays)}</span>
                  <span className={`text-xs font-medium ${remainingDays < 0 ? 'text-red-600' : 'text-slate-500'}`}>{remainingDays < 0 ? 'Jours de retard' : 'Jours restants'}</span>
                </div>
                <div className="text-xs font-bold text-orange-600 mt-2">{delayedTasks} tâches en retard</div>
              </div>"""

new_disp = """              <div className="mt-auto">
                {(() => {
                  const { remainingDays: rd, isOverdue, hasStarted, overdueDays } = calculateRemainingDays(project);
                  return (
                    <div className="flex items-baseline gap-2">
                      <span className={`text-2xl font-black ${isOverdue ? 'text-red-600' : (!hasStarted ? 'text-slate-600' : 'text-slate-900')}`}>
                        {isOverdue ? overdueDays : (!hasStarted ? '-' : rd)}
                      </span>
                      <span className={`text-xs font-medium ${isOverdue ? 'text-red-600' : (!hasStarted ? 'text-slate-600' : 'text-slate-500')}`}>
                        {isOverdue ? 'Jours de retard' : (!hasStarted ? 'Non démarré' : 'Jours restants')}
                      </span>
                    </div>
                  );
                })()}
                <div className="text-xs font-bold text-orange-600 mt-2">{delayedTasks} tâches en retard</div>
              </div>"""

if old_disp in content:
    content = content.replace(old_disp, new_disp)
else:
    print("Could not find old display logic in DashboardPrint")

with open('src/components/DashboardPrint.tsx', 'w') as f:
    f.write(content)
print("Patched DashboardPrint")
