const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldCheck = `if (p.id === projectData.id) {`;
const newCheck = `if (String(p.id) === String(projectData.id)) {`;

content = content.replace(oldCheck, newCheck);

fs.writeFileSync('src/pages/NewProject.tsx', content);
