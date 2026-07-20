const fs = require('fs');
let code = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');
code = code.replace(
  'const updatedProjects = projects.map(p => p.id === project.id ? updatedProject : p);',
  'const updatedProjects = projects.map(p => String(p.id) === String(project.id) ? updatedProject : p);'
);
fs.writeFileSync('src/pages/ProjectDetails.tsx', code);
