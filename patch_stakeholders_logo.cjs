const fs = require('fs');
let code = fs.readFileSync('src/pages/Stakeholders.tsx', 'utf8');
code = code.replace(
  '{s.logo ? (',
  '{(s.logo && typeof s.logo === "string") ? ('
);
code = code.replace(
  '<img src={selectedStakeholder.logo || undefined}',
  '<img src={(typeof selectedStakeholder.logo === "string") ? selectedStakeholder.logo : undefined}'
);
code = code.replace(
  '<img src={selectedStakeholder.logo || undefined}',
  '<img src={(typeof selectedStakeholder.logo === "string") ? selectedStakeholder.logo : undefined}'
);
fs.writeFileSync('src/pages/Stakeholders.tsx', code);
