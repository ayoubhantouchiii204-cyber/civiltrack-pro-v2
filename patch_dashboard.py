import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

# 1. Update the date calculation to use isSuspended
calc_old = """    // Dates
    const { remainingDays: calcRem, isOverdue, hasStarted, overdueDays } = calculateRemainingDays(project);
    remainingDays = calcRem;
    
    if (isOverdue) {
      criticalAlerts.push({
        type: 'deadline',
        title: 'Projet en retard',
        desc: `Le projet a dépassé son délai de ${overdueDays} jours.`,
        date: new Date().toISOString(),
        icon: AlertTriangle,
        color: 'text-red-500',
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-100 dark:border-red-800/50'
      });
    }"""

calc_new = """    // Dates
    const { remainingDays: calcRem, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
    remainingDays = calcRem;
    
    if (isSuspended) {
      criticalAlerts.push({
        type: 'warning',
        title: 'Projet suspendu',
        desc: `Le projet est suspendu (Arrêt depuis ${suspensionDays}j).`,
        date: new Date().toISOString(),
        icon: AlertTriangle,
        color: 'text-orange-500',
        bg: 'bg-orange-50 dark:bg-orange-900/20',
        border: 'border-orange-100 dark:border-orange-800/50'
      });
    } else if (isOverdue) {
      criticalAlerts.push({
        type: 'deadline',
        title: 'Projet en retard',
        desc: `Le projet a dépassé son délai de ${overdueDays} jours.`,
        date: new Date().toISOString(),
        icon: AlertTriangle,
        color: 'text-red-500',
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-100 dark:border-red-800/50'
      });
    }"""

if calc_old in content:
    content = content.replace(calc_old, calc_new)

# 2. Update the Delays UI
delays_old = """                <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><CalendarDays className="w-3 h-3" /> Délais</p>
                <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">
                  {displayDelays}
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
                })()}"""

delays_new = """                <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><CalendarDays className="w-3 h-3" /> Délais</p>
                <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">
                  {(() => {
                    const { adjustedEndDate } = calculateRemainingDays(project);
                    const ds = project ? formatMonthYear(project.startDate, project.rawStartDate) : 'N/A';
                    const de = adjustedEndDate ? formatMonthYear(adjustedEndDate.toISOString(), null) : (project ? formatMonthYear(project.endDate, null) : 'N/A');
                    return (ds && ds !== 'N/A' && de && de !== 'N/A') ? (ds + ' - ' + de) : 'N/A';
                  })()}
                </p>
                                {(() => {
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

if delays_old in content:
    content = content.replace(delays_old, delays_new)

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)

print("Patched Dashboard.tsx")
