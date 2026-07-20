const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

content = content.replace(
  "{isEditMode ? 'Le projet a été modifié avec succès.' : 'Projet créé avec succès !'}",
  "{isEditMode ? 'Project updated successfully.' : 'Project created successfully.'}"
);

fs.writeFileSync('src/pages/NewProject.tsx', content);
