const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldTryCatch = `    try { localStorage.setItem('civiltrack_projects', JSON.stringify(projects)); window.dispatchEvent(new Event('projectsUpdated')); window.dispatchEvent(new Event('projectUpdated')); window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: projectData.id } })); setShowToast(true); } catch (e) { console.error('LocalStorage quota exceeded:', e); alert('Erreur : Espace de stockage insuffisant pour sauvegarder le projet avec ses documents (limite de 5 Mo dépassée). Veuillez réduire la taille de vos fichiers.'); return; }
    setTimeout(() => {
      navigate('/projects');
    }, 1500);`;

const newTryCatch = `    try { 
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

content = content.replace(oldTryCatch, newTryCatch);

fs.writeFileSync('src/pages/NewProject.tsx', content);
