import re

with open('src/hooks/useNotificationsData.ts', 'r') as f:
    content = f.read()

replacement = """`The project has been suspended for more than one month.\\n\\nSuspension Work Order No. ${wo.orderNumber || '-'}\\n\\nSuspension Date:\\n${new Date(wo.date).toLocaleDateString('fr-FR')}\\n\\nElapsed:\\n${Math.floor(diffDays)} days\\n\\nPlease issue a Resume Work Order or review the project status.`"""

content = re.sub(r"`Le projet est suspendu depuis plus d'un mois\\nOrdre d'Arrêt N° \$\{wo\.orderNumber \|\| '-'\}\\nDate: \$\{new Date\(wo\.date\)\.toLocaleDateString\('fr-FR'\)\}\\nÉcoulé: \$\{Math\.floor\(diffDays\)\} jours\\nVeuillez émettre un Ordre de Reprise ou vérifier le statut du projet\.`", replacement, content, flags=re.DOTALL)

# Let's just use string replacement on the substring.
content = content.replace("Le projet est suspendu depuis plus d'un mois.\\nOrdre d'Arrêt N°", "The project has been suspended for more than one month.\\n\\nSuspension Work Order No.")

# Actually the previous script inserted literal newlines? Let's check what's there exactly.
