const fs = require('fs');
let content = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');

const oldHandleDelete = `  const handleDeleteStakeholder = (id: number) => {
    if (confirm("Supprimer cet intervenant ?")) {
      const updatedStakeholders = stakeholders.filter((s: any) => s.id !== id);
      updateProject({ ...project, stakeholders: updatedStakeholders });
      setToastMessage("Intervenant supprimé");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };`;

const newHandleDelete = `  const [stakeholderToDelete, setStakeholderToDelete] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteStakeholder = (id: number) => {
    setStakeholderToDelete(id);
    setDeleteError(null);
  };

  const confirmDeleteStakeholder = () => {
    if (stakeholderToDelete === null) return;
    
    try {
      const stakeholder = stakeholders.find((s: any) => s.id === stakeholderToDelete);
      if (!stakeholder) {
        throw new Error("Stakeholder not found.");
      }

      // Check if it's the last stakeholder
      if (stakeholders.length <= 1) {
        throw new Error("Cannot remove the last stakeholder. A project must have at least one stakeholder.");
      }

      // If it's the only Maître d'Ouvrage, maybe warn? We'll just allow it unless it breaks.
      const updatedStakeholders = stakeholders.filter((s: any) => s.id !== stakeholderToDelete);
      
      const updatedProject = { ...project, stakeholders: updatedStakeholders };
      updateProject(updatedProject);
      
      // Dispatch events to synchronize other modules
      window.dispatchEvent(new Event('projectsUpdated'));
      window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: project.id } }));
      
      setToastMessage("Intervenant supprimé");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      setStakeholderToDelete(null);
    } catch (error: any) {
      setDeleteError(error.message || "An unexpected error occurred while deleting the stakeholder.");
    }
  };`;

content = content.replace(oldHandleDelete, newHandleDelete);

const oldModal = `      {showToast && (`;
const newModal = `      {stakeholderToDelete !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-dark-surface rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="p-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Remove this stakeholder?</h3>
              <p className="text-slate-500 dark:text-dark-text-disabled text-sm">
                This action cannot be undone.
              </p>
              {deleteError && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                  {deleteError}
                </div>
              )}
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 flex justify-end gap-3">
              <button 
                onClick={() => {
                  setStakeholderToDelete(null);
                  setDeleteError(null);
                }}
                className="px-4 py-2 border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-secondary rounded-lg font-medium hover:bg-slate-100 dark:hover:bg-dark-surface/50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDeleteStakeholder}
                className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      
      {showToast && (`;

content = content.replace(oldModal, newModal);

fs.writeFileSync('src/pages/ProjectDetails.tsx', content);
