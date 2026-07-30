with open('src/contexts/SettingsContext.tsx', 'r') as f:
    content = f.read()

# Add fr translations
fr_target = "'dashboard.create_btn': 'Créer un projet',"
fr_insert = """    'dashboard.create_btn': 'Créer un projet',
    'dashboard.recent_photos': 'Photos Récentes',
    'dashboard.see_all': 'Voir tout',
    'dashboard.no_recent_photos_title': 'Aucune photo récente',
    'dashboard.no_recent_photos_desc': 'Les photos ajoutées dans les rapports journaliers apparaîtront ici.',"""

if fr_target in content:
    content = content.replace(fr_target, fr_insert)

# Add en translations
en_target = "'dashboard.create_btn': 'Create a project',"
en_insert = """    'dashboard.create_btn': 'Create a project',
    'dashboard.recent_photos': 'Recent Photos',
    'dashboard.see_all': 'See all',
    'dashboard.no_recent_photos_title': 'No recent photos',
    'dashboard.no_recent_photos_desc': 'Photos added in daily reports will appear here.',"""

if en_target in content:
    content = content.replace(en_target, en_insert)

with open('src/contexts/SettingsContext.tsx', 'w') as f:
    f.write(content)
