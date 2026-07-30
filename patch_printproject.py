import re

with open('src/utils/printProject.ts', 'r') as f:
    content = f.read()

info_old = """    data: [
      ['Nom du projet', project.name],
      ['Numéro de marché', project.contractNumber],
      ['Maître d\\'ouvrage', client],
      ['Bureau d\\'étude', designOffice],
      ['Laboratoire', lab],
      ['Montant du marché', formatCurrency(contractAmount)],
      ["Date de l'ordre de service", noticeToProceed || 'Non définie'],
      ["Délai d'exécution", duration ? `${duration} jours` : 'Non défini'],
      ["Avancement des délais", (() => {
        const { remainingDays, isOverdue, hasStarted, overdueDays } = calculateRemainingDays(project);
        if (!hasStarted) return `Projet non démarré`;
        return isOverdue ? `Projet en retard (+${overdueDays} jours)` : `${remainingDays} jours restants`;
      })()],
      ['Date de fin prévue', project.endDate || 'Non définie'],
      ['Statut du projet', project.status || 'Non défini']
    ],"""

info_new = """    data: [
      ['Nom du projet', project.name],
      ['Numéro de marché', project.contractNumber],
      ['Maître d\\'ouvrage', client],
      ['Bureau d\\'étude', designOffice],
      ['Laboratoire', lab],
      ['Montant du marché', formatCurrency(contractAmount)],
      ["Date de l'ordre de service", noticeToProceed || 'Non définie'],
      ["Date de suspension", project.suspensionDate || 'Aucune'],
      ["Date de reprise", project.resumptionDate || 'Aucune'],
      ["Délai d'exécution", duration ? `${duration} jours` : 'Non défini'],
      ["Avancement des délais", (() => {
        const { remainingDays, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
        if (!hasStarted) return `Projet non démarré`;
        if (isSuspended) return `Projet suspendu (${suspensionDays}j)`;
        return isOverdue ? `Projet en retard (+${overdueDays} jours)` : `${remainingDays} jours restants`;
      })()],
      ['Date de fin prévue', (() => {
         const { adjustedEndDate } = calculateRemainingDays(project);
         return adjustedEndDate ? adjustedEndDate.toLocaleDateString('fr-FR') : (project.endDate || 'Non définie');
      })()],
      ['Statut du projet', (() => {
         const { status } = calculateRemainingDays(project);
         return status === 'Project Active' ? 'Actif' : 
                status === 'Project Suspended' ? 'Suspendu' : 
                status === 'Project Not Started' ? 'Non Démarré' : 
                status === 'Project Overdue' ? 'En Retard' : (project.status || 'Non défini');
      })()]
    ],"""

if info_old in content:
    content = content.replace(info_old, info_new)

with open('src/utils/printProject.ts', 'w') as f:
    f.write(content)

print("Patched printProject")
