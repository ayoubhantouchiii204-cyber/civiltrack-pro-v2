const fs = require('fs');
let code = fs.readFileSync('src/main.tsx', 'utf8');
code = code.replace(
  'if (p.contractFile) delete p.contractFile.content;',
  'if (p.contractFile) delete p.contractFile.content;\n             if (p.stakeholders) { p.stakeholders = p.stakeholders.map((s: any) => ({ ...s, logo: (s.logo && typeof s.logo === "string" && s.logo.length > 50000) ? null : s.logo })); }'
);
fs.writeFileSync('src/main.tsx', code);
