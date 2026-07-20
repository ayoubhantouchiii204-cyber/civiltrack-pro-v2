const fs = require('fs');
let code = fs.readFileSync('src/pages/Boq.tsx', 'utf8');
code = code.replace(
  'const found = parsed.find((p: any) => p.id === projectId);',
  'const found = parsed.find((p: any) => String(p.id) === String(projectId));'
);
fs.writeFileSync('src/pages/Boq.tsx', code);
