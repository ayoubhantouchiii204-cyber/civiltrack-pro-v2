import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

stats_ui = """                </div>

                {(() => {
                  const tStart = new Date(editingTask.originalStartDate || editingTask.startDate);
                  const tEnd = new Date(editingTask.endDate);
                  
                  const overlaps = projectSuspensions.filter(sus => tStart <= sus.end && tEnd >= sus.start);
                  if (overlaps.length === 0) return null;
                  
                  let totalSuspended = 0;
                  const executionHistory = [];
                  
                  let currentWorkStart = tStart;
                  
                  overlaps.sort((a,b) => a.start.getTime() - b.start.getTime()).forEach((sus, i) => {
                     const overlapStart = new Date(Math.max(sus.start.getTime(), tStart.getTime()));
                     const overlapEnd = new Date(Math.min(sus.end.getTime(), tEnd.getTime()));
                     
                     if (overlapStart < overlapEnd) {
                        const dur = Math.ceil((overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 3600 * 24));
                        totalSuspended += dur;
                        
                        // Working segment before this suspension
                        if (currentWorkStart < overlapStart) {
                           executionHistory.push({
                              type: 'work',
                              start: new Date(currentWorkStart),
                              end: new Date(overlapStart),
                              days: Math.ceil((overlapStart.getTime() - currentWorkStart.getTime()) / (1000 * 3600 * 24))
                           });
                        }
                        
                        executionHistory.push({
                           type: 'suspend',
                           start: new Date(overlapStart),
                           end: new Date(overlapEnd),
                           days: dur
                        });
                        
                        currentWorkStart = new Date(overlapEnd);
                     }
                  });
                  
                  if (currentWorkStart < tEnd) {
                     executionHistory.push({
                        type: 'work',
                        start: new Date(currentWorkStart),
                        end: new Date(tEnd),
                        days: Math.ceil((tEnd.getTime() - currentWorkStart.getTime()) / (1000 * 3600 * 24))
                     });
                  }
                  
                  return (
                    <div className="mt-6 border-t border-slate-200 dark:border-dark-border pt-4">
                      <h3 className="text-sm font-semibold text-slate-800 dark:text-dark-text-primary mb-3 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-500" /> Historique d'exécution (Gantt)
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                        <div className="bg-slate-50 dark:bg-dark-surface p-2 rounded border border-slate-100 dark:border-dark-border">
                          <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Début original</p>
                          <p className="text-sm font-medium">{tStart.toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-dark-surface p-2 rounded border border-slate-100 dark:border-dark-border">
                          <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Fin ajustée</p>
                          <p className="text-sm font-medium">{tEnd.toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-dark-surface p-2 rounded border border-slate-100 dark:border-dark-border">
                          <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Jours suspendus</p>
                          <p className="text-sm font-medium text-orange-600">{totalSuspended} j</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-dark-border before:to-transparent">
                        {executionHistory.map((seg, idx) => (
                          <div key={idx} className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active`}>
                            <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-white dark:border-dark-surface bg-slate-200 dark:bg-dark-border shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" style={{ backgroundColor: seg.type === 'work' ? '#3b82f6' : '#f97316' }}></div>
                            <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-2 rounded shadow-sm border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface">
                               <div className="flex justify-between items-center mb-1">
                                  <span className={`text-xs font-bold ${seg.type === 'work' ? 'text-blue-600' : 'text-orange-600'}`}>{seg.type === 'work' ? 'Travail' : 'Suspension'}</span>
                                  <span className="text-xs font-medium text-slate-500">{seg.days} j</span>
                               </div>
                               <p className="text-xs text-slate-600 dark:text-dark-text-secondary">{seg.start.toLocaleDateString('fr-FR')} ➔ {seg.end.toLocaleDateString('fr-FR')}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Remarques</label>"""

pattern = re.compile(r'                </div>\s+<div>\s+<label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Remarques</label>')

if pattern.search(content):
    content = pattern.sub(stats_ui, content)
    print("Modal stats injected")
else:
    print("Pattern not found!")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)

