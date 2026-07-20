const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldBtn = `<button 
                type="button" 
                onClick={addStakeholder} 
                className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-dark-border text-blue-600 dark:text-blue-400 font-medium rounded-lg hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" /> Ajouter un intervenant
              </button>`;

const newBtn = `<div className="flex justify-end mt-4">
              <button 
                type="button" 
                onClick={addStakeholder} 
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm flex items-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" /> Ajouter
              </button>
            </div>`;

content = content.replace(oldBtn, newBtn);
fs.writeFileSync('src/pages/NewProject.tsx', content);
