const fs = require('fs');
let code = fs.readFileSync('src/pages/Dashboard.tsx', 'utf-8');

const lines = code.split('\n');
const topPart = lines.slice(0, 41).join('\n');

const middlePart = `
    return () => window.removeEventListener('projectsUpdated', loadData);
  }, []);
`;

const projectLineIndex = lines.findIndex(l => l.includes('const project = projects.find(p => String(p.id) === String(selectedProjectId));'));
const bottomPart = lines.slice(projectLineIndex).join('\n');

fs.writeFileSync('src/pages/Dashboard.tsx', topPart + '\n' + middlePart + '\n' + bottomPart);
