import re

with open('src/hooks/useNotificationsData.ts', 'r') as f:
    content = f.read()

target = """description: `Le projet est suspendu depuis plus d'un mois.
Ordre d'Arrêt N° ${wo.orderNumber || '-'}
Date: ${new Date(wo.date).toLocaleDateString('fr-FR')}
Écoulé: ${Math.floor(diffDays)} jours
Veuillez émettre un Ordre de Reprise ou vérifier le statut du projet.`,
"""

replacement = """description: `The project has been suspended for more than one month.

Suspension Work Order No. ${wo.orderNumber || '-'}

Suspension Date:
${new Date(wo.date).toLocaleDateString('fr-FR')}

Elapsed:
${Math.floor(diffDays)} days

Please issue a Resume Work Order or review the project status.`,
"""

if target in content:
    content = content.replace(target, replacement)
    print("Replaced!")
else:
    print("Not found")

with open('src/hooks/useNotificationsData.ts', 'w') as f:
    f.write(content)

