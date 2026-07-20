const fs = require('fs');
let code = fs.readFileSync('src/pages/Projects.tsx', 'utf8');
code = code.replace(
  'p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||',
  '((p.name || p.title || "").toLowerCase().includes(searchTerm.toLowerCase())) ||'
);
code = code.replace(
  'p.client.toLowerCase().includes(searchTerm.toLowerCase()) ||',
  '((p.client || "").toLowerCase().includes(searchTerm.toLowerCase())) ||'
);
fs.writeFileSync('src/pages/Projects.tsx', code);
