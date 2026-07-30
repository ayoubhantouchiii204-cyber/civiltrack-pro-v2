import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

# Add workOrders state
state_target = """  const [stakeholders, setStakeholders] = useState(["""
state_replacement = """  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [showWOModal, setShowWOModal] = useState(false);
  const [editingWO, setEditingWO] = useState<any>(null);
  const [woFormData, setWoFormData] = useState({ type: 'Start', date: '', orderNumber: '', description: '' });
  const [woError, setWoError] = useState('');

  const [stakeholders, setStakeholders] = useState(["""
if state_target in content:
    content = content.replace(state_target, state_replacement)
else:
    print("state_target not found")

# Insert handleSaveWO and handleDeleteWO
func_target = """  const addStakeholder = () => {"""
func_replacement = """  const validateWOSequence = (wos: any[]) => {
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
  };

  const handleSaveWO = () => {
    if (!woFormData.date) {
      setWoError("Date is required.");
      return;
    }
    
    let updatedWOs = [...workOrders];
    if (editingWO) {
      updatedWOs = updatedWOs.map(w => w.id === editingWO.id ? { ...w, ...woFormData } : w);
    } else {
      updatedWOs.push({ id: Date.now().toString(), ...woFormData });
    }
    
    const err = validateWOSequence(updatedWOs);
    if (err) {
      setWoError(err);
      return;
    }
    
    setWorkOrders(updatedWOs);
    setIsDirty(true);
    setShowWOModal(false);
  };

  const handleDeleteWO = (woToDelete: any) => {
    if (!window.confirm("Are you sure you want to delete this Work Order?")) return;
    
    const updatedWOs = workOrders.filter(w => w.id !== woToDelete.id);
    const err = validateWOSequence(updatedWOs);
    if (err) {
      alert("Cannot delete: " + err);
      return;
    }
    
    setWorkOrders(updatedWOs);
    setIsDirty(true);
  };

  const addStakeholder = () => {"""
if func_target in content:
    content = content.replace(func_target, func_replacement)
else:
    print("func_target not found")

# Load workOrders in useEffect
load_target = """            setStakeholders((project.stakeholders || []).map((s: any) => ({ ...s, logo: typeof s.logo === "string" ? s.logo : "" })));
          }"""
load_replacement = """            setStakeholders((project.stakeholders || []).map((s: any) => ({ ...s, logo: typeof s.logo === "string" ? s.logo : "" })));
          }
          if (project.workOrders) {
            setWorkOrders(project.workOrders);
          }"""
if load_target in content:
    content = content.replace(load_target, load_replacement)
else:
    print("load_target not found")

# Save workOrders
save_target = """      if (stakeholders !== undefined) finalProjectData.stakeholders = stakeholders;"""
save_replacement = """      if (stakeholders !== undefined) finalProjectData.stakeholders = stakeholders;
      if (workOrders !== undefined) finalProjectData.workOrders = workOrders;"""
if save_target in content:
    content = content.replace(save_target, save_replacement)
else:
    print("save_target not found")

# Remove suspension and resumption inputs, add Work Orders table
ui_target = """              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de l'ordre de service (OS) <span className="text-red-500">*</span></label>
                <input name="serviceOrderDate" required value={formData.serviceOrderDate} onChange={handleChange} type="date" className="w-full theme-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de suspension (OS d'arrêt)</label>
                <input name="suspensionDate" value={formData.suspensionDate} onChange={handleChange} type="date" min={formData.serviceOrderDate || ''} className="w-full theme-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de reprise (OS de reprise)</label>
                <input name="resumptionDate" value={formData.resumptionDate} onChange={handleChange} type="date" min={formData.suspensionDate || formData.serviceOrderDate || ''} className="w-full theme-input" />
              </div>"""
ui_replacement = """              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de l'ordre de service (OS) <span className="text-red-500">*</span></label>
                <input name="serviceOrderDate" required value={formData.serviceOrderDate} onChange={handleChange} type="date" className="w-full theme-input" />
              </div>
            </div>

            <div className="mt-8 border-t border-slate-200 dark:border-dark-border pt-6">
              <div className="flex items-center justify-between mb-4">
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
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-surface">
                      <th className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-dark-text-secondary w-16">No.</th>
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
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">"""
if ui_target in content:
    content = content.replace(ui_target, ui_replacement)
else:
    print("ui_target not found")

# Add Modal rendering at the end
modal_target = """      <MapPickerModal"""
modal_replacement = """      {showWOModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-dark-surface w-full max-w-md rounded-xl shadow-xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 dark:border-dark-border flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-dark-text-primary">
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
              </button>
            </div>
          </div>
        </div>
      )}

      <MapPickerModal"""
if modal_target in content:
    content = content.replace(modal_target, modal_replacement)
else:
    print("modal_target not found")

import_target = """import { ArrowLeft, Save, Trash2, Plus, UploadCloud, CheckCircle2, Image as ImageIcon, AlertTriangle, MapPin } from 'lucide-react';"""
import_replacement = """import { ArrowLeft, Save, Trash2, Plus, UploadCloud, CheckCircle2, Image as ImageIcon, AlertTriangle, MapPin, X } from 'lucide-react';"""
if import_target in content:
    content = content.replace(import_target, import_replacement)
else:
    print("import_target not found")

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

