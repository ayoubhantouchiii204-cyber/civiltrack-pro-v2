const fs = require('fs');
let code = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');
code = code.replace(
  'const found = parsed.find((p: any) => p.id === Number(id));',
  'const found = parsed.find((p: any) => String(p.id) === String(id));'
);
fs.writeFileSync('src/pages/ProjectDetails.tsx', code);
