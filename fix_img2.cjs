const fs = require('fs');
let content = fs.readFileSync('src/pages/Stakeholders.tsx', 'utf8');

content = content.replace(/<img src=\{s\.logo\}/g, '<img src={s.logo || undefined}');
content = content.replace(/<img src=\{selectedStakeholder\.logo\}/g, '<img src={selectedStakeholder.logo || undefined}');

fs.writeFileSync('src/pages/Stakeholders.tsx', content);
