const fs = require('fs');
['src/pages/Boq.tsx', 'src/pages/Planning.tsx', 'src/pages/Projects.tsx'].forEach(file => {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(
    /localStorage\.setItem\('civiltrack_projects', JSON\.stringify\((.*?)\)\);/g,
    "try { localStorage.setItem('civiltrack_projects', JSON.stringify($1)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }"
  );
  fs.writeFileSync(file, code);
});
