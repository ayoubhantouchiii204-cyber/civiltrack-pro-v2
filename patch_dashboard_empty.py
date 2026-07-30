import re
with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

old_empty = """  if (!projects.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary">Aucun projet trouvé</h2>
        <p className="text-slate-500 dark:text-dark-text-disabled">Veuillez d'abord créer un projet.</p>
        <Link to="/app/projects/new" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Créer un projet</Link>
      </div>
    );
  }"""

new_empty = """  if (!projects.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4 p-8">
        <Briefcase className="w-16 h-16 text-slate-300 dark:text-dark-text-disabled mb-2" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary text-center">{t('dashboard.empty_title', 'Aucun projet disponible.')}</h2>
        <p className="text-slate-500 dark:text-dark-text-disabled text-center max-w-md">{t('dashboard.empty_desc', "Veuillez créer un projet afin d'utiliser cette fonctionnalité.")}</p>
        <Link to="/app/projects" className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors mt-4">
          {t('dashboard.create_btn', 'Créer un projet')}
        </Link>
      </div>
    );
  }"""

if old_empty in content:
    content = content.replace(old_empty, new_empty)
    with open('src/pages/Dashboard.tsx', 'w') as f:
        f.write(content)
    print("Patched Dashboard empty state")
else:
    print("Dashboard empty state not found")
