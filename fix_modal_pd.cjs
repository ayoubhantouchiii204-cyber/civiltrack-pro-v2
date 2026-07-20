const fs = require('fs');
let content = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');

const startIdx = content.indexOf('<div className="p-4 space-y-4">');
const endIdx = content.indexOf('<div className="p-4 bg-slate-50 dark:bg-dark-bg border-t border-slate-100 dark:border-dark-border flex justify-end gap-3">');

const newForm = `<div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Type d'intervenant <span className="text-red-500">*</span></label>
                <select 
                  value={stakeholderForm.organizationType || ''} 
                  onChange={e => setStakeholderForm({...stakeholderForm, organizationType: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-surface dark:text-dark-text-primary"
                >
                  <option value="">Sélectionner...</option>
                  <option value="Maître d'Ouvrage">Maître d'Ouvrage</option>
                  <option value="Entreprise">Entreprise</option>
                  <option value="Bureau d'Études">Bureau d'Études</option>
                  <option value="Bureau de Contrôle">Bureau de Contrôle</option>
                  <option value="Laboratoire">Laboratoire</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>

              {stakeholderForm.organizationType === 'Autre' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Préciser le type d'intervenant <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={stakeholderForm.customOrganizationType || ''}
                    onChange={e => setStakeholderForm({...stakeholderForm, customOrganizationType: e.target.value})}
                    className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                    placeholder="Ex: Municipalité"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Nom de l'entreprise *</label>
                <input 
                  type="text" 
                  value={stakeholderForm.companyName || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, companyName: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Ex: BET Structure, Bureau de Contrôle..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Logo</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-dark-surface rounded-lg flex items-center justify-center text-slate-400 dark:text-dark-text-placeholder font-bold text-xl overflow-hidden border-[1.5px] border-slate-200 dark:border-dark-border shrink-0">
                    {stakeholderForm.logo ? (
                      <img src={stakeholderForm.logo || undefined} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-300 dark:text-dark-text-disabled" />
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <label 
                        className="px-3 py-1.5 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary rounded-lg text-sm font-medium cursor-pointer hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors"
                      >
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
                                setStakeholderForm({...stakeholderForm, logo: reader.result});
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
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
                    <p className="text-xs text-slate-500 dark:text-dark-text-disabled">PNG, JPG ou JPEG acceptés</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Personne de contact</label>
                <input 
                  type="text" 
                  value={stakeholderForm.contactPerson || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, contactPerson: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Nom et prénom"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Fonction</label>
                <input 
                  type="text" 
                  value={stakeholderForm.position || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, position: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Ex: Maître d'Ouvrage Délégué"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Téléphone</label>
                  <input 
                    type="text" 
                    value={stakeholderForm.phone || ''}
                    onChange={e => setStakeholderForm({...stakeholderForm, phone: e.target.value})}
                    className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Email</label>
                  <input 
                    type="email" 
                    value={stakeholderForm.email || ''}
                    onChange={e => setStakeholderForm({...stakeholderForm, email: e.target.value})}
                    className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Adresse</label>
                <input 
                  type="text" 
                  value={stakeholderForm.address || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, address: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Adresse complète"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Notes</label>
                <textarea 
                  value={stakeholderForm.notes || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, notes: e.target.value})}
                  rows={2}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Informations complémentaires..."
                ></textarea>
              </div>

            </div>
            `;

const patched = content.substring(0, startIdx) + newForm + content.substring(endIdx);
fs.writeFileSync('src/pages/ProjectDetails.tsx', patched);
