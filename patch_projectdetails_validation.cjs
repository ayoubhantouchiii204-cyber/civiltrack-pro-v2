const fs = require('fs');
let code = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');
code = code.replace(
  'const stakeholders = project.stakeholders || [];',
  'const stakeholders = (project.stakeholders || []).map((s: any) => ({ ...s, logo: typeof s.logo === "string" ? s.logo : "" }));'
);
fs.writeFileSync('src/pages/ProjectDetails.tsx', code);
