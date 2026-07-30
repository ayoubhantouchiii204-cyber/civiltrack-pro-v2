import re
with open('src/utils/printProject.ts', 'r') as f:
    content = f.read()

if "calculateRemainingDays" not in content:
    content = content.replace("import { format } from 'date-fns';", "import { format } from 'date-fns';\nimport { calculateRemainingDays } from './dateUtils';")

old_delay = """      ["Date de l'ordre de service", noticeToProceed || 'Non définie'],
      ["Délai d'exécution", duration ? `${duration} jours` : 'Non défini'],
      ['Date de fin prévue', project.endDate || 'Non définie'],"""

new_delay = """      ["Date de l'ordre de service", noticeToProceed || 'Non définie'],
      ["Délai d'exécution", duration ? `${duration} jours` : 'Non défini'],
      ["Avancement des délais", (() => {
        const { remainingDays, isOverdue, hasStarted } = calculateRemainingDays(project);
        if (!hasStarted) return `${duration} jours restants`;
        return isOverdue ? `En retard de ${Math.abs(remainingDays)} jours` : `${remainingDays} jours restants`;
      })()],
      ['Date de fin prévue', project.endDate || 'Non définie'],"""

if old_delay in content:
    content = content.replace(old_delay, new_delay)
    with open('src/utils/printProject.ts', 'w') as f:
        f.write(content)
    print("printProject patched")
else:
    print("Could not patch printProject.ts")
