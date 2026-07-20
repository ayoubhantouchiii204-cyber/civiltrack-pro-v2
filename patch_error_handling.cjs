const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldState = `const [showToast, setShowToast] = useState(false);`;
const newState = `const [showToast, setShowToast] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);`;
content = content.replace(oldState, newState);

const oldTryCatch = `    try { 
      localStorage.setItem('civiltrack_projects', JSON.stringify(projects)); 
      window.dispatchEvent(new Event('projectsUpdated')); 
      window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: projectData.id } })); 
      setShowToast(true); 
      setIsDirty(false); // Reset dirty state since we saved
      
      if (!isEditMode) {
        setTimeout(() => {
          navigate('/projects');
        }, 1500);
      } else {
        setTimeout(() => {
          setShowToast(false);
        }, 3000);
      }
    } catch (e) { 
       console.error('LocalStorage quota exceeded:', e); 
       alert('Erreur : Espace de stockage insuffisant pour sauvegarder le projet avec ses documents (limite de 5 Mo dépassée). Veuillez réduire la taille de vos fichiers.'); 
       return; 
     }`;

const newTryCatch = `    try { 
      setSaveError(null);
      localStorage.setItem('civiltrack_projects', JSON.stringify(projects)); 
      window.dispatchEvent(new Event('projectsUpdated')); 
      window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: projectData.id } })); 
      setShowToast(true); 
      setIsDirty(false); 
      
      if (!isEditMode) {
        setTimeout(() => {
          navigate('/projects');
        }, 1500);
      } else {
        setTimeout(() => {
          setShowToast(false);
        }, 3000);
      }
    } catch (e: any) { 
       console.error('Save error:', e); 
       setSaveError(e.name === 'QuotaExceededError' 
         ? 'Espace de stockage insuffisant (limite de 5 Mo dépassée). Veuillez réduire la taille des fichiers.'
         : 'Une erreur est survenue lors de la sauvegarde du projet.');
    }`;
content = content.replace(oldTryCatch, newTryCatch);

const oldBtns = `        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-dark-border">`;
const newBtns = `        {saveError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 font-medium">
            <AlertTriangle className="w-5 h-5 inline mr-2" />
            {saveError}
          </div>
        )}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-dark-border">`;
content = content.replace(oldBtns, newBtns);

fs.writeFileSync('src/pages/NewProject.tsx', content);
