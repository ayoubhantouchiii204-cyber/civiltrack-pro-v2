const fs = require('fs');
let content = fs.readFileSync('src/config/branding.ts', 'utf8');

content = content.replace(
  /\s*developer: 'Ayoub Hantouchi',/g,
  ''
);

fs.writeFileSync('src/config/branding.ts', content);
