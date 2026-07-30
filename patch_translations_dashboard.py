with open('src/contexts/SettingsContext.tsx', 'r') as f:
    content = f.read()

# Add fr translations
fr_target = "'kpi.physical': 'Avancement Physique',"
fr_insert = """    'dashboard.empty_title': 'Aucun projet disponible.',
    'dashboard.empty_desc': "Veuillez créer un projet afin d'utiliser cette fonctionnalité.",
    'dashboard.create_btn': 'Créer un projet',
    'kpi.physical': 'Avancement Physique',"""

if fr_target in content:
    content = content.replace(fr_target, fr_insert)

# Add en translations
en_target = "'kpi.physical': 'Physical Progress',"
en_insert = """    'dashboard.empty_title': 'No project available.',
    'dashboard.empty_desc': 'Please create a project to use this feature.',
    'dashboard.create_btn': 'Create a project',
    'kpi.physical': 'Physical Progress',"""

if en_target in content:
    content = content.replace(en_target, en_insert)

with open('src/contexts/SettingsContext.tsx', 'w') as f:
    f.write(content)
