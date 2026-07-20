const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');
code = code.replace(
  'if (p.id === parseInt(id, 10) || p.id === id) {',
  'if (String(p.id) === String(id)) {'
);
fs.writeFileSync('src/pages/NewProject.tsx', code);
