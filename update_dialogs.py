import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    'Êtes-vous sûr de vouloir supprimer cette tâche ?',
    'Êtes-vous sûr de vouloir supprimer définitivement cette tâche ?'
)

content = content.replace(
    'Voulez-vous vraiment supprimer cette tâche manuelle ? Cette action est irréversible.',
    'Êtes-vous sûr de vouloir supprimer définitivement cette tâche ?'
)

content = content.replace(
    'Êtes-vous sûr de vouloir supprimer les <strong>{selectedTaskIds.length}</strong> tâches sélectionnées ?',
    'Êtes-vous sûr de vouloir supprimer définitivement les <strong>{selectedTaskIds.length}</strong> tâches sélectionnées ?'
)

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)
