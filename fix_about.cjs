const fs = require('fs');
let content = fs.readFileSync('src/pages/About.tsx', 'utf8');

content = content.replace(
  /<InfoRow label="Lead Developer" value=\{BRANDING\.developer\} \/>\n/g,
  ''
);
// Also rename the card title if we want to, but the user said "Keep all other About page sections unchanged".
// So let's just remove that one row.

fs.writeFileSync('src/pages/About.tsx', content);
