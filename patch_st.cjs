const fs = require('fs');
let code = fs.readFileSync('src/pages/Stakeholders.tsx', 'utf8');
code = code.replace(
  '<img src={s.logo || undefined}',
  '<img src={(typeof s.logo === "string") ? s.logo : undefined}'
);
fs.writeFileSync('src/pages/Stakeholders.tsx', code);
