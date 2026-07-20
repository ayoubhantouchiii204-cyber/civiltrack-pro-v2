const fs = require('fs');
let code = fs.readFileSync('src/pages/DailyProgress.tsx', 'utf8');
code = code.replace(
  /localStorage\.setItem\('civiltrack_projects', JSON\.stringify\((.*?)\)\);/g,
  "try { localStorage.setItem('civiltrack_projects', JSON.stringify($1)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }"
);
fs.writeFileSync('src/pages/DailyProgress.tsx', code);
