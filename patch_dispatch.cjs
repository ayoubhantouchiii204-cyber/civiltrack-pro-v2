const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

content = content.replace(
  "try { localStorage.setItem('civiltrack_projects', JSON.stringify(projects)); setShowToast(true); }",
  "try { localStorage.setItem('civiltrack_projects', JSON.stringify(projects)); window.dispatchEvent(new Event('projectsUpdated')); window.dispatchEvent(new Event('projectUpdated')); window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: projectData.id } })); setShowToast(true); }"
);

fs.writeFileSync('src/pages/NewProject.tsx', content);
