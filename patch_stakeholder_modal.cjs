const fs = require('fs');
let content = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');

const oldLogoSnip = `              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Logo de l'entreprise</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-dark-surface rounded-lg flex items-center justify-center text-slate-400 dark:text-dark-text-placeholder font-bold text-xl overflow-hidden border-[1.5px] border-slate-200 dark:border-dark-border">
                    {stakeholderForm.logo ? (
                      <img src={stakeholderForm.logo || undefined} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-300 dark:text-dark-text-disabled" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input 
                      type="file" 
                      accept=".png, .jpg, .jpeg, .svg"
                      className="hidden" 
                      id="logo-upload"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setStakeholderForm({...stakeholderForm, logo: reader.result as string});
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <div className="flex gap-2">
                      <label 
                        htmlFor="logo-upload"
                        className="px-3 py-1.5 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary rounded-lg text-sm font-medium cursor-pointer hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors"
                      >
                        Choisir une image
                      </label>
                      {stakeholderForm.logo && (
                        <button 
                          type="button" 
                          onClick={() => setStakeholderForm({...stakeholderForm, logo: ''})} 
                          className="px-3 py-1.5 bg-white dark:bg-dark-surface border border-red-200 dark:border-red-800 text-red-600 dark:text-red-500 rounded-lg text-sm font-medium hover:bg-red-50 dark:bg-red-900/30 transition-colors"
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>`;

content = content.replace(oldLogoSnip, "");

const newLogoSnip = `              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Logo de l'entreprise</label>
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 bg-white dark:bg-dark-surface rounded-xl flex items-center justify-center text-slate-400 dark:text-dark-text-placeholder font-bold border border-slate-200 dark:border-dark-border overflow-hidden shrink-0 shadow-sm">
                    {stakeholderForm.logo ? (
                      <img src={stakeholderForm.logo || undefined} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-300 dark:text-dark-text-disabled" />
                    )}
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
                          setStakeholderForm({...stakeholderForm, logo: reader.result as string});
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
                            setStakeholderForm({...stakeholderForm, logo: reader.result as string});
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
                  
                  {stakeholderForm.logo && (
                    <button type="button" onClick={() => setStakeholderForm({...stakeholderForm, logo: ''})} className="p-2 text-slate-400 hover:text-red-500 dark:text-dark-text-placeholder dark:hover:text-red-400 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-lg shadow-sm shrink-0 transition-colors" title="Supprimer le logo">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>`;

// Insert the new logo block right after "Entreprise / Nom de la société *" block
const insertPoint = `              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Entreprise / Nom de la société *</label>
                <input 
                  type="text" 
                  value={stakeholderForm.companyName}
                  onChange={e => setStakeholderForm({...stakeholderForm, companyName: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ex: BET Structure, Bureau de Contrôle..."
                />
              </div>`;

content = content.replace(insertPoint, insertPoint + "\n" + newLogoSnip);

fs.writeFileSync('src/pages/ProjectDetails.tsx', content);
