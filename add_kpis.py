with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

kpi_cards = """          {/* Interactive KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* 1. Avancement Physique */}
            <div 
              onClick={() => navigate(`/app/analytics?projectId=${project.id}&focus=physical`)}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mb-3 group-hover:bg-emerald-100 transition-colors">
                <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{physicalProgress.toFixed(1)}%</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.physical', 'Avancement Physique')}</p>
            </div>

            {/* 2. Avancement Financier */}
            <div 
              onClick={() => navigate(`/app/analytics?projectId=${project.id}&focus=financial`)}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mb-3 group-hover:bg-indigo-100 transition-colors">
                <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{financialProgress.toFixed(1)}%</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.financial', 'Avancement Financier')}</p>
            </div>

            {/* 3. Tâches en cours */}
            <div 
              onClick={() => navigate(`/app/schedule?projectId=${project.id}&filter=encours`)}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
                <ListTodo className="w-5 h-5 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{tasksInProgress}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.tasks_running', 'Tâches en cours')}</p>
            </div>

            {/* 4. Tâches en retard */}
            <div 
              onClick={() => navigate(`/app/schedule?projectId=${project.id}&filter=enretard`)}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center mb-3 group-hover:bg-orange-100 transition-colors">
                <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{delayedTasks}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.tasks_delayed', 'Tâches en retard')}</p>
            </div>

            {/* 5. Incidents ouverts */}
            <div 
              onClick={() => {
                if (openIncidents === 0) {
                  alert(t('kpi.no_incidents', 'Aucun incident ouvert.'));
                } else {
                  navigate(`/app/progress?projectId=${project.id}&filter=incidents`);
                }
              }}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-3 group-hover:bg-red-100 transition-colors">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{openIncidents}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.incidents', 'Incidents ouverts')}</p>
            </div>

            {/* 6. Dernier Rapport */}
            <div 
              onClick={() => {
                if (latestReportDate === 'Aucun' || !latestReportDate) {
                  alert(t('kpi.no_reports', 'Aucun rapport disponible.'));
                } else {
                  navigate(`/app/reports?projectId=${project.id}&action=latest`);
                }
              }}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:bg-slate-200 transition-colors">
                <FileText className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-base font-bold text-slate-900 dark:text-dark-text-primary mt-1">{latestReportDate}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.latest_report', 'Dernier Rapport')}</p>
            </div>
          </div>
"""

content = content.replace('<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">', kpi_cards + '\n          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">')

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)
