const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

// 1. Remove the dropzone logo block
const dropzoneSnip = content.substring(
  content.indexOf('                  <div className="space-y-1.5 md:col-span-2">\n                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Logo de l\'entreprise</label>'),
  content.indexOf('                  <div className="space-y-1.5">\n                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Personne à contacter</label>')
);
content = content.replace(dropzoneSnip, "");

// 2. Remove the original logo block
const origLogoSnip = content.substring(
  content.indexOf('                  <div className="space-y-1.5 md:col-span-2">\n                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Logo</label>'),
  content.indexOf('                        <p className="text-[10px] text-slate-400 dark:text-dark-text-placeholder">PNG, JPG ou JPEG acceptés</p>\n                      </div>\n                    </div>\n                  </div>') + '                        <p className="text-[10px] text-slate-400 dark:text-dark-text-placeholder">PNG, JPG ou JPEG acceptés</p>\n                      </div>\n                    </div>\n                  </div>'.length
);
content = content.replace(origLogoSnip, "");

// 3. Re-insert the original logo block immediately after "Nom de l'entreprise"
const insertPoint = `                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Nom de l'entreprise</label>
                    <input type="text" value={s.companyName || ''} onChange={(e) => updateStakeholder(s.id, 'companyName', e.target.value)} className="w-full px-3 py-1.5 theme-input" placeholder="Entreprise / Organisme" />
                  </div>`;

content = content.replace(insertPoint, insertPoint + "\n\n" + origLogoSnip);

fs.writeFileSync('src/pages/NewProject.tsx', content);
