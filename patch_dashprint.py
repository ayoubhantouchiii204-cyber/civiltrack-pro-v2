import re

with open('src/components/DashboardPrint.tsx', 'r') as f:
    content = f.read()

old_dashprint = """              <div className="mt-auto">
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
                })()}"""

new_dashprint = """              <div className="mt-auto">
                {(() => {
                  const { remainingDays: rd, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
                  return (
                    <div className="flex items-baseline gap-2">
                      <span className={`text-2xl font-black ${isSuspended ? 'text-orange-600' : (isOverdue ? 'text-red-600' : (!hasStarted ? 'text-slate-600' : 'text-slate-900'))}`}>
                        {isSuspended ? suspensionDays : (isOverdue ? overdueDays : (!hasStarted ? '-' : rd))}
                      </span>
                      <span className={`text-xs font-medium ${isSuspended ? 'text-orange-600' : (isOverdue ? 'text-red-600' : (!hasStarted ? 'text-slate-600' : 'text-slate-500'))}`}>
                        {isSuspended ? 'Jours suspendu' : (isOverdue ? 'Jours de retard' : (!hasStarted ? 'Non démarré' : 'Jours restants'))}
                      </span>
                    </div>
                  );
                })()}"""

if old_dashprint in content:
    content = content.replace(old_dashprint, new_dashprint)

with open('src/components/DashboardPrint.tsx', 'w') as f:
    f.write(content)

print("Patched DashboardPrint")
