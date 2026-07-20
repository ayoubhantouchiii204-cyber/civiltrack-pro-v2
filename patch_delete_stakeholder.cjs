const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldRemove = `  const removeStakeholder = (id: number) => {
    setStakeholders(stakeholders.filter(s => s.id !== id));
    setIsDirty(true);
  };`;

const newRemove = `  const [stakeholderToDelete, setStakeholderToDelete] = useState<number | null>(null);

  const removeStakeholder = (id: number) => {
    setStakeholderToDelete(id);
  };

  const confirmDeleteStakeholder = () => {
    if (stakeholderToDelete !== null) {
      const newStakeholders = stakeholders.filter(s => s.id !== stakeholderToDelete);
      setStakeholders(newStakeholders);
      setIsDirty(true);
      setStakeholderToDelete(null);

      if (isEditMode) {
        const savedProjects = localStorage.getItem('civiltrack_projects');
        if (savedProjects) {
          let projects = JSON.parse(savedProjects);
          projects = projects.map((p: any) => {
            if (String(p.id) === String(id)) {
              return { ...p, stakeholders: newStakeholders };
            }
            return p;
          });
          localStorage.setItem('civiltrack_projects', JSON.stringify(projects));
          window.dispatchEvent(new Event('projectsUpdated'));
          window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: id } }));
        }
      }
    }
  };`;

content = content.replace(oldRemove, newRemove);

const oldModalEnd = `    <div className="max-w-5xl mx-auto space-y-6 pb-12 relative">`;
const newModalEnd = `    <div className="max-w-5xl mx-auto space-y-6 pb-12 relative">
      {stakeholderToDelete !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-dark-surface rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="p-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Are you sure you want to remove this stakeholder?</h3>
              <p className="text-slate-500 dark:text-dark-text-disabled text-sm">
                This action cannot be undone.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => setStakeholderToDelete(null)}
                className="px-4 py-2 border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-secondary rounded-lg font-medium hover:bg-slate-100 dark:hover:bg-dark-surface/50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={confirmDeleteStakeholder}
                className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}`;

content = content.replace(oldModalEnd, newModalEnd);

fs.writeFileSync('src/pages/NewProject.tsx', content);
