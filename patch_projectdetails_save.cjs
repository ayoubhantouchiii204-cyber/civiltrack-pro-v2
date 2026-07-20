const fs = require('fs');
let code = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');
code = code.replace(
  "localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects));",
  "try { localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des fichiers.'); return; }"
);
fs.writeFileSync('src/pages/ProjectDetails.tsx', code);
