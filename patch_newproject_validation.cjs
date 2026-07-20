const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');
code = code.replace(
  'setStakeholders(existingProject.stakeholders);',
  'setStakeholders(existingProject.stakeholders.map((s: any) => ({ ...s, logo: typeof s.logo === "string" ? s.logo : "" })));'
);
fs.writeFileSync('src/pages/NewProject.tsx', code);
