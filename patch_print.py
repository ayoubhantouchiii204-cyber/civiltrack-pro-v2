import re
with open('src/utils/printProject.ts', 'r') as f:
    content = f.read()

old_disp = """      ["Avancement des délais", (() => {
        const { remainingDays, isOverdue, hasStarted } = calculateRemainingDays(project);
        if (!hasStarted) return `${duration} jours restants`;
        return isOverdue ? `En retard de ${Math.abs(remainingDays)} jours` : `${remainingDays} jours restants`;
      })()],"""

new_disp = """      ["Avancement des délais", (() => {
        const { remainingDays, isOverdue, hasStarted, overdueDays } = calculateRemainingDays(project);
        if (!hasStarted) return `Projet non démarré`;
        return isOverdue ? `Projet en retard (+${overdueDays} jours)` : `${remainingDays} jours restants`;
      })()],"""

if old_disp in content:
    content = content.replace(old_disp, new_disp)
else:
    print("Could not find old display logic in printProject.ts")

with open('src/utils/printProject.ts', 'w') as f:
    f.write(content)
print("Patched printProject")
