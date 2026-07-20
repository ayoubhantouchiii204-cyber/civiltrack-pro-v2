const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldDialog = `<h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Are you sure you want to remove this stakeholder?</h3>`;
const newDialog = `<h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Remove this stakeholder?</h3>`;

content = content.replace(oldDialog, newDialog);

const oldFunc = `  const confirmDeleteStakeholder = () => {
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

const newFunc = `  const [deleteError, setDeleteError] = useState<string | null>(null);

  const confirmDeleteStakeholder = () => {
    if (stakeholderToDelete === null) return;
    
    try {
      if (stakeholders.length <= 1) {
        throw new Error("Cannot remove the last stakeholder. A project must have at least one stakeholder.");
      }

      const newStakeholders = stakeholders.filter(s => s.id !== stakeholderToDelete);
      setStakeholders(newStakeholders);
      setIsDirty(true);
      setStakeholderToDelete(null);
      setDeleteError(null);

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
    } catch (error: any) {
      setDeleteError(error.message || "An unexpected error occurred.");
    }
  };`;

content = content.replace(oldFunc, newFunc);

const oldModalContent = `              <p className="text-slate-500 dark:text-dark-text-disabled text-sm">
                This action cannot be undone.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => setStakeholderToDelete(null)}`;

const newModalContent = `              <p className="text-slate-500 dark:text-dark-text-disabled text-sm">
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
                type="button"
                onClick={() => {
                  setStakeholderToDelete(null);
                  setDeleteError(null);
                }}`;

content = content.replace(oldModalContent, newModalContent);

fs.writeFileSync('src/pages/NewProject.tsx', content);
