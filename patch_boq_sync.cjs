const fs = require('fs');
let content = fs.readFileSync('src/pages/Boq.tsx', 'utf8');

const oldSnip = `  useEffect(() => {
    loadProjects();
  }, [projectId]);`;
const newSnip = `  useEffect(() => {
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, [projectId]);`;

content = content.replace(oldSnip, newSnip);
fs.writeFileSync('src/pages/Boq.tsx', content);
