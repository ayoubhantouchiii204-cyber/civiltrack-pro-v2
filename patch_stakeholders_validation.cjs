const fs = require('fs');
let code = fs.readFileSync('src/pages/Stakeholders.tsx', 'utf8');
code = code.replace(
  'const stakeholders = currentProject?.stakeholders || [];',
  'const stakeholders = (currentProject?.stakeholders || []).map((s: any) => ({ ...s, logo: typeof s.logo === "string" ? s.logo : "" }));'
);
fs.writeFileSync('src/pages/Stakeholders.tsx', code);
