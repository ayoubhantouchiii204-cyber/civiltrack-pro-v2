import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

cards = """      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 shrink-0">
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled">Jours Travaillés</p>
              <Clock className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{elapsedDays}j</h3>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled">Jours Suspendus</p>
              <AlertTriangle className="w-4 h-4 text-orange-400" />
            </div>
            <h3 className="text-xl font-bold text-orange-600">{suspensionDays}j</h3>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled">Jours Restants</p>
              <Calendar className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">
              {!hasStarted ? <span className="text-slate-500 text-sm">Non démarré</span> : (isOverdue ? <span className="text-red-500">{overdueDays}j (retard)</span> : `${remainingDays}j`)}
            </h3>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled">% Avancement</p>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{parseFloat(selectedProject.progress || 0).toFixed(2)} %</h3>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled">% Suspension</p>
              <Filter className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
            </div>
            <h3 className="text-xl font-bold text-orange-500">{elapsedDays + suspensionDays > 0 ? ((suspensionDays / (elapsedDays + suspensionDays)) * 100).toFixed(1) : '0.0'} %</h3>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled">Avanc. Journalier Moyen</p>
              <LayoutList className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">
              {elapsedDays > 0 ? (parseFloat(selectedProject.progress || 0) / elapsedDays).toFixed(2) : '0.00'} %/j
            </h3>
          </CardContent>
        </Card>
      </div>"""

pattern = re.compile(r'      \{\/\* Summary Cards \*\/\}.*?<\/Card>\s*<\/div>', re.DOTALL)

if pattern.search(content):
    content = pattern.sub(cards, content)
    print("Cards updated")
else:
    print("Pattern not found!")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)

