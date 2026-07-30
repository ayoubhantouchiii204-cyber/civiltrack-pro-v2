import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

state_target = """  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [showWOModal, setShowWOModal] = useState(false);
  const [editingWO, setEditingWO] = useState<any>(null);"""

state_replacement = """  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [showWOModal, setShowWOModal] = useState(false);
  const [editingWO, setEditingWO] = useState<any>(null);
  const [woToDelete, setWoToDelete] = useState<any>(null);
  const [woDeleteError, setWoDeleteError] = useState<string | null>(null);"""
content = content.replace(state_target, state_replacement)

# Update handleDeleteWO
delete_target = """  const handleDeleteWO = (woToDelete: any) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet ordre de service ?")) return;
    
    const updatedWOs = workOrders.filter(w => w.id !== woToDelete.id);
    const err = validateWOSequence(updatedWOs);
    if (err) {
      alert("Impossible de supprimer : " + err);
      return;
    }
    
    setWorkOrders(updatedWOs);
    setIsDirty(true);
  };"""

delete_replacement = """  const handleDeleteWO = (wo: any) => {
    setWoToDelete(wo);
    setWoDeleteError(null);
  };

  const confirmDeleteWO = () => {
    if (!woToDelete) return;
    
    const updatedWOs = workOrders.filter(w => w.id !== woToDelete.id);
    const err = validateWOSequence(updatedWOs);
    if (err) {
      setWoDeleteError(err);
      return;
    }
    
    setWorkOrders(updatedWOs);
    setIsDirty(true);
    setWoToDelete(null);
  };"""
content = content.replace(delete_target, delete_replacement)

# Update onClick handler
click_target = """                          <button
                            type="button"
                            onClick={() => handleDeleteWO(wo)}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:text-dark-text-placeholder dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>"""

click_replacement = """                          <button
                            type="button"
                            onClick={() => handleDeleteWO(wo)}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:text-dark-text-placeholder dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>"""
# Wait, no change to click target needed since the function signature matches.

# Inject Delete Modal just below showWOModal
modal_target = """      {showWOModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">"""

modal_replacement = """      {woToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-dark-surface rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="p-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Delete Work Order</h3>
              <p className="text-slate-500 dark:text-dark-text-disabled text-sm">
                Are you sure you want to delete this Work Order?
              </p>
              {woDeleteError && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                  {woDeleteError}
                </div>
              )}
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => {
                  setWoToDelete(null);
                  setWoDeleteError(null);
                }}
                className="px-4 py-2 border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-disabled font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-dark-surface transition-colors text-sm"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={confirmDeleteWO}
                className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors text-sm flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {showWOModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">"""
content = content.replace(modal_target, modal_replacement)

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

