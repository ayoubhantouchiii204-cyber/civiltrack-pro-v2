const fs = require('fs');
let code = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');
code = code.replace(
  '{s.logo ? <img src={s.logo || undefined}',
  '{(s.logo && typeof s.logo === "string") ? <img src={s.logo}'
);
fs.writeFileSync('src/pages/ProjectDetails.tsx', code);
