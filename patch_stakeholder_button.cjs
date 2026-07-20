const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldHeader = `<CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Intervenants</CardTitle>
            <button type="button" onClick={addStakeholder} className="text-sm text-blue-600 dark:text-blue-500 font-medium flex items-center gap-1 hover:text-blue-700 dark:text-blue-400">
              <Plus className="w-4 h-4" /> Ajouter
            </button>
          </CardHeader>`;

const newHeader = `<CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Intervenants</CardTitle>
          </CardHeader>`;

content = content.replace(oldHeader, newHeader);

const oldFooter = `            ))}
          </CardContent>`;

const newFooter = `            ))}
            <div className="pt-2">
              <button 
                type="button" 
                onClick={addStakeholder} 
                className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-dark-border text-blue-600 dark:text-blue-400 font-medium rounded-lg hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" /> Ajouter un intervenant
              </button>
            </div>
          </CardContent>`;

content = content.replace(oldFooter, newFooter);
fs.writeFileSync('src/pages/NewProject.tsx', content);
