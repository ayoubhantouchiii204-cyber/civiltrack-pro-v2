const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');
code = code.replace(
  "      localStorage.setItem('civiltrack_projects', JSON.stringify(projects));\n            \n      try {",
  "      try { localStorage.setItem('civiltrack_projects', JSON.stringify(projects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde du projet. Veuillez vérifier la taille des fichiers.'); return; }\n            \n      try {"
);
fs.writeFileSync('src/pages/NewProject.tsx', code);
