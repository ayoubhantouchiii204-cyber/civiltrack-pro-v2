const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

content = content.replace(
  "{isEditMode ? 'Project updated successfully.' : 'Project created successfully.'}",
  "{isEditMode ? 'Projet mis à jour avec succès.' : 'Projet créé avec succès.'}"
);

fs.writeFileSync('src/pages/NewProject.tsx', content);
