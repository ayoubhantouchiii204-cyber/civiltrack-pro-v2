const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldLogoSnip = `                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Logo</label>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="w-12 h-12 bg-slate-100 dark:bg-dark-surface rounded-md flex items-center justify-center text-slate-400 dark:text-dark-text-placeholder font-bold border-[1.5px] border-slate-200 dark:border-dark-border overflow-hidden shrink-0">
                        {s.logo ? <img src={s.logo || undefined} alt="Logo" className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-slate-300 dark:text-dark-text-disabled" />}
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <label className="px-3 py-1.5 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary rounded-md text-xs font-medium cursor-pointer hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors">
                            Choisir une image
                            <input 
                              type="file" 
                              accept=".png, .jpg, .jpeg" 
                              className="hidden" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    updateStakeholder(s.id, 'logo', reader.result as string);
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                          {s.logo && (
                            <button type="button" onClick={() => updateStakeholder(s.id, 'logo', '')} className="px-3 py-1.5 bg-white dark:bg-dark-surface border border-red-200 dark:border-red-800 text-red-600 dark:text-red-500 rounded-md text-xs font-medium hover:bg-red-50 dark:bg-red-900/30 transition-colors">
                              Supprimer
                            </button>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 dark:text-dark-text-placeholder">PNG, JPG ou JPEG acceptés</p>
                      </div>
                    </div>
                  </div>`;

// Remove the old logo block
content = content.replace(oldLogoSnip, "");

const newLogoSnip = `                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Logo de l'entreprise</label>
                    <div className="flex items-start gap-4">
                      <div className="w-20 h-20 bg-white dark:bg-dark-surface rounded-xl flex items-center justify-center text-slate-400 dark:text-dark-text-placeholder font-bold border border-slate-200 dark:border-dark-border overflow-hidden shrink-0 shadow-sm">
                        {s.logo ? <img src={s.logo || undefined} alt="Logo" className="w-full h-full object-cover" /> : <ImageIcon className="w-6 h-6 text-slate-300 dark:text-dark-text-disabled" />}
                      </div>
                      
                      <div 
                        className="flex-1 relative border-2 border-dashed border-slate-200 dark:border-dark-border rounded-xl p-4 hover:bg-slate-50 dark:hover:bg-dark-surface/50 transition-colors flex flex-col items-center justify-center text-center group cursor-pointer"
                        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); e.currentTarget.classList.add('border-blue-500', 'bg-blue-50', 'dark:bg-blue-900/10'); }}
                        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50', 'dark:bg-blue-900/10'); }}
                        onDrop={(e) => {
                          e.preventDefault(); 
                          e.stopPropagation();
                          e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50', 'dark:bg-blue-900/10');
                          const file = e.dataTransfer.files?.[0];
                          if (file && (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/svg+xml')) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              updateStakeholder(s.id, 'logo', reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      >
                        <input 
                          type="file" 
                          accept=".png, .jpg, .jpeg, .svg" 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                updateStakeholder(s.id, 'logo', reader.result as string);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        <div className="flex flex-col items-center gap-1">
                          <UploadCloud className="w-6 h-6 text-slate-400 dark:text-dark-text-placeholder group-hover:text-blue-500 transition-colors" />
                          <p className="text-sm font-medium text-slate-700 dark:text-dark-text-primary">Cliquez ou glissez-déposez le logo ici</p>
                          <p className="text-xs text-slate-500 dark:text-dark-text-disabled">PNG, JPG, JPEG, SVG acceptés</p>
                        </div>
                      </div>
                      
                      {s.logo && (
                        <button type="button" onClick={() => updateStakeholder(s.id, 'logo', '')} className="p-2 text-slate-400 hover:text-red-500 dark:text-dark-text-placeholder dark:hover:text-red-400 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-lg shadow-sm shrink-0 transition-colors" title="Supprimer le logo">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>`;

const insertPoint = `                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Nom de l'entreprise</label>
                    <input type="text" value={s.companyName || ''} onChange={(e) => updateStakeholder(s.id, 'companyName', e.target.value)} className="w-full px-3 py-1.5 theme-input" placeholder="Entreprise / Organisme" />
                  </div>`;

content = content.replace(insertPoint, insertPoint + "\n\n" + newLogoSnip);

fs.writeFileSync('src/pages/NewProject.tsx', content);
