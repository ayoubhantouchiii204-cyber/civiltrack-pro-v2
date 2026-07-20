const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');
code = code.replace(
  'const project = projects.find((p: any) => p.id === parseInt(id, 10) || p.id === id);',
  'const project = projects.find((p: any) => String(p.id) === String(id));'
);
code = code.replace(
  'const found = parsed.find((p: any) => p.id === parseInt(id, 10) || p.id === id);',
  'const found = parsed.find((p: any) => String(p.id) === String(id));'
);
fs.writeFileSync('src/pages/NewProject.tsx', code);
