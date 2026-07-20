const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');
code = code.replace(
  '{s.logo ? <img src={s.logo || undefined}',
  '{(s.logo && typeof s.logo === "string") ? <img src={s.logo}'
);
fs.writeFileSync('src/pages/NewProject.tsx', code);
