with open('src/contexts/SettingsContext.tsx', 'r') as f:
    content = f.read()

# Add fr translations
fr_target = "'quickaccess.create_btn': 'Créer un projet',"
fr_insert = """    'quickaccess.create_btn': 'Créer un projet',
    'kpi.physical': 'Avancement Physique',
    'kpi.financial': 'Avancement Financier',
    'kpi.tasks_running': 'Tâches en cours',
    'kpi.tasks_delayed': 'Tâches en retard',
    'kpi.incidents': 'Incidents ouverts',
    'kpi.latest_report': 'Dernier rapport',
    'kpi.no_incidents': 'Aucun incident ouvert.',
    'kpi.no_reports': 'Aucun rapport disponible.',"""

if fr_target in content:
    content = content.replace(fr_target, fr_insert)
else:
    print("Could not find fr_target")

# Add en translations
en_target = "'quickaccess.projects': 'Projects',"
en_insert = """    'quickaccess.projects': 'Projects',
    'quickaccess.empty_title': 'No project available.',
    'quickaccess.empty_desc': 'Please create a project before accessing this section.',
    'quickaccess.create_btn': 'Create a project',
    'kpi.physical': 'Physical Progress',
    'kpi.financial': 'Financial Progress',
    'kpi.tasks_running': 'Running Tasks',
    'kpi.tasks_delayed': 'Delayed Tasks',
    'kpi.incidents': 'Open Incidents',
    'kpi.latest_report': 'Latest Report',
    'kpi.no_incidents': 'No open incidents.',
    'kpi.no_reports': 'No report available.',"""

if en_target in content:
    content = content.replace(en_target, en_insert)
else:
    print("Could not find en_target")

with open('src/contexts/SettingsContext.tsx', 'w') as f:
    f.write(content)
