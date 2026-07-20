const fs = require('fs');
let code = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');
code = code.replace(
  '{stakeholderForm.logo ? (',
  '{(stakeholderForm.logo && typeof stakeholderForm.logo === "string") ? ('
);
fs.writeFileSync('src/pages/ProjectDetails.tsx', code);
