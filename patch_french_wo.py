import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

# 1. Update state init
state_target = """  const [woFormData, setWoFormData] = useState({ type: 'Start', date: '', orderNumber: '', description: '' });"""
state_replacement = """  const [woFormData, setWoFormData] = useState({ type: "Ordre d'Arrêt", date: '', orderNumber: '', description: '' });"""
content = content.replace(state_target, state_replacement)

# 2. Update validateWOSequence
val_target = """  const validateWOSequence = (wos: any[]) => {
    const sorted = [...wos].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let hasStart = false;
    let inSuspension = false;
    
    for (const wo of sorted) {
      if (wo.type === 'Start') {
        hasStart = true;
      } else if (wo.type === 'Suspension') {
        if (!hasStart) return "A Suspension Work Order must be later than the Project Start Work Order.";
        if (inSuspension) return "Two consecutive Suspension work orders are not allowed.";
        inSuspension = true;
      } else if (wo.type === 'Resumption') {
        if (!inSuspension) {
          if (!hasStart) return "A Resumption Work Order requires a previous Suspension Work Order.";
          return "The Resumption Work Order date must be later than the Suspension Work Order date.";
        }
        inSuspension = false;
      }
    }
    return null;
  };"""

val_replacement = """  const validateWOSequence = (wos: any[]) => {
    const sorted = [...wos].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let inSuspension = false;
    
    if (!formData.serviceOrderDate && wos.length > 0) {
      return "L'ordre de service de démarrage doit être renseigné avant d'ajouter un historique.";
    }
    const startDate = formData.serviceOrderDate ? new Date(formData.serviceOrderDate).getTime() : 0;
    
    for (const wo of sorted) {
      const woDate = new Date(wo.date).getTime();
      if (wo.type === "Ordre d'Arrêt") {
        if (woDate < startDate) return "La date de l'Ordre d'Arrêt doit être ultérieure à la date de l'Ordre de Service (OS).";
        if (inSuspension) return "Deux ordres d'arrêt consécutifs ne sont pas autorisés.";
        inSuspension = true;
      } else if (wo.type === "Ordre de Reprise") {
        if (!inSuspension) {
          return "Un Ordre de Reprise nécessite un Ordre d'Arrêt préalable.";
        }
        inSuspension = false;
      }
    }
    return null;
  };"""
content = content.replace(val_target, val_replacement)

# 3. Update handleDeleteWO
del_target = """  const handleDeleteWO = (woToDelete: any) => {
    if (!window.confirm("Are you sure you want to delete this Work Order?")) return;
    
    const updatedWOs = workOrders.filter(w => w.id !== woToDelete.id);
    const err = validateWOSequence(updatedWOs);
    if (err) {
      alert("Cannot delete: " + err);
      return;
    }"""

del_replacement = """  const handleDeleteWO = (woToDelete: any) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet ordre de service ?")) return;
    
    const updatedWOs = workOrders.filter(w => w.id !== woToDelete.id);
    const err = validateWOSequence(updatedWOs);
    if (err) {
      alert("Impossible de supprimer : " + err);
      return;
    }"""
content = content.replace(del_target, del_replacement)

# 4. Update UI labels (table header and title)
ui_target1 = """              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-dark-text-primary">Work Orders History</h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingWO(null);
                    setWoFormData({ type: workOrders.some(w => w.type === 'Start') ? 'Suspension' : 'Start', date: '', orderNumber: '', description: '' });
                    setWoError('');
                    setShowWOModal(true);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Work Order
                </button>
              </div>"""

ui_replacement1 = """              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-dark-text-primary">Historique des Ordres de Service</h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingWO(null);
                    setWoFormData({ type: workOrders.some(w => w.type === "Ordre d'Arrêt" && !workOrders.some(r => r.type === "Ordre de Reprise" && new Date(r.date) > new Date(w.date))) ? "Ordre de Reprise" : "Ordre d'Arrêt", date: '', orderNumber: '', description: '' });
                    setWoError('');
                    setShowWOModal(true);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Ajouter un Ordre de Service
                </button>
              </div>"""
content = content.replace(ui_target1, ui_replacement1)

# 5. Update Table headers and labels
ui_target2 = """                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary w-16">No.</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary">Type</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary">Date</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary">Number</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary max-w-[200px]">Description</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary text-right w-24">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...workOrders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((wo, idx) => (
                      <tr key={wo.id} className="border-b border-slate-100 dark:border-dark-border/50 hover:bg-slate-50 dark:hover:bg-dark-surface/50 transition-colors">
                        <td className="py-3 px-4 text-sm font-medium text-slate-900 dark:text-dark-text-primary">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            wo.type === 'Start' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                            wo.type === 'Suspension' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                            'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          }`}>
                            {wo.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600 dark:text-dark-text-secondary">{new Date(wo.date).toLocaleDateString('fr-FR')}</td>
                        <td className="py-3 px-4 text-sm text-slate-600 dark:text-dark-text-secondary">{wo.orderNumber || '-'}</td>
                        <td className="py-3 px-4 text-sm text-slate-600 dark:text-dark-text-secondary truncate max-w-[200px]">{wo.description || '-'}</td>
                        <td className="py-3 px-4 text-right flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingWO(wo);
                              setWoFormData({ type: wo.type, date: wo.date, orderNumber: wo.orderNumber || '', description: wo.description || '' });
                              setWoError('');
                              setShowWOModal(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-blue-600 dark:text-dark-text-placeholder dark:hover:text-blue-400 transition-colors"
                          >
                            <span className="text-xs font-semibold">Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteWO(wo)}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:text-dark-text-placeholder dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {workOrders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500 dark:text-dark-text-disabled text-sm">
                          No work orders recorded yet.
                        </td>"""

ui_replacement2 = """                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary w-16">N°</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary">Type</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary">Date</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary">Numéro</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary max-w-[200px]">Description</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary text-right w-24">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...workOrders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((wo, idx) => (
                      <tr key={wo.id} className="border-b border-slate-100 dark:border-dark-border/50 hover:bg-slate-50 dark:hover:bg-dark-surface/50 transition-colors">
                        <td className="py-3 px-4 text-sm font-medium text-slate-900 dark:text-dark-text-primary">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            wo.type === "Ordre d'Arrêt" ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                            'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          }`}>
                            {wo.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600 dark:text-dark-text-secondary">{new Date(wo.date).toLocaleDateString('fr-FR')}</td>
                        <td className="py-3 px-4 text-sm text-slate-600 dark:text-dark-text-secondary">{wo.orderNumber || '-'}</td>
                        <td className="py-3 px-4 text-sm text-slate-600 dark:text-dark-text-secondary truncate max-w-[200px]">{wo.description || '-'}</td>
                        <td className="py-3 px-4 text-right flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingWO(wo);
                              setWoFormData({ type: wo.type, date: wo.date, orderNumber: wo.orderNumber || '', description: wo.description || '' });
                              setWoError('');
                              setShowWOModal(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-blue-600 dark:text-dark-text-placeholder dark:hover:text-blue-400 transition-colors"
                          >
                            <span className="text-xs font-semibold">Modifier</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteWO(wo)}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:text-dark-text-placeholder dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {workOrders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500 dark:text-dark-text-disabled text-sm">
                          Aucun ordre de service enregistré.
                        </td>"""
content = content.replace(ui_target2, ui_replacement2)

# 6. Update modal strings
modal_target = """              <h3 className="font-bold text-slate-800 dark:text-dark-text-primary">
                {editingWO ? 'Edit Work Order' : 'Add Work Order'}
              </h3>
              <button type="button" onClick={() => setShowWOModal(false)} className="text-slate-500 hover:text-slate-700 dark:text-dark-text-disabled dark:hover:text-dark-text-secondary transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              {woError && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-medium rounded-lg border border-red-200 dark:border-red-800">
                  {woError}
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Type <span className="text-red-500">*</span></label>
                <select
                  value={woFormData.type}
                  onChange={(e) => setWoFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full theme-input"
                >
                  {(!workOrders.some(w => w.type === 'Start' && w.id !== editingWO?.id)) && <option value="Start">Start</option>}
                  <option value="Suspension">Suspension</option>
                  <option value="Resumption">Resumption</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  value={woFormData.date}
                  onChange={(e) => setWoFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full theme-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Order Number</label>
                <input
                  type="text"
                  value={woFormData.orderNumber}
                  onChange={(e) => setWoFormData(prev => ({ ...prev, orderNumber: e.target.value }))}
                  className="w-full theme-input"
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Description</label>
                <textarea
                  value={woFormData.description}
                  onChange={(e) => setWoFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full theme-input"
                  rows={2}
                  placeholder="Optional"
                ></textarea>
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-dark-border flex justify-end gap-3 bg-slate-50 dark:bg-dark-bg/50">
              <button
                type="button"
                onClick={() => setShowWOModal(false)}
                className="px-4 py-2 border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-disabled font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-dark-surface transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveWO}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save
              </button>"""

modal_replacement = """              <h3 className="font-bold text-slate-800 dark:text-dark-text-primary">
                {editingWO ? "Modifier l'Ordre de Service" : "Ajouter un Ordre de Service"}
              </h3>
              <button type="button" onClick={() => setShowWOModal(false)} className="text-slate-500 hover:text-slate-700 dark:text-dark-text-disabled dark:hover:text-dark-text-secondary transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              {woError && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-medium rounded-lg border border-red-200 dark:border-red-800">
                  {woError}
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Type <span className="text-red-500">*</span></label>
                <select
                  value={woFormData.type}
                  onChange={(e) => setWoFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full theme-input"
                >
                  <option value="Ordre d'Arrêt">Ordre d'Arrêt</option>
                  <option value="Ordre de Reprise">Ordre de Reprise</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  value={woFormData.date}
                  onChange={(e) => setWoFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full theme-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Numéro d'Ordre</label>
                <input
                  type="text"
                  value={woFormData.orderNumber}
                  onChange={(e) => setWoFormData(prev => ({ ...prev, orderNumber: e.target.value }))}
                  className="w-full theme-input"
                  placeholder="Optionnel"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Description</label>
                <textarea
                  value={woFormData.description}
                  onChange={(e) => setWoFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full theme-input"
                  rows={2}
                  placeholder="Optionnel"
                ></textarea>
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-dark-border flex justify-end gap-3 bg-slate-50 dark:bg-dark-bg/50">
              <button
                type="button"
                onClick={() => setShowWOModal(false)}
                className="px-4 py-2 border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-disabled font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-dark-surface transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSaveWO}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Enregistrer
              </button>"""
content = content.replace(modal_target, modal_replacement)

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

