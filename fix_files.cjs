const fs = require('fs');
let content = fs.readFileSync('src/pages/Files.tsx', 'utf8');

// just replace specific strings
content = content.replace(/f\.name\.toLowerCase\(\)/g, '(f as any).name.toLowerCase()');
content = content.replace(/f\.type/g, '(f as any).type');
content = content.replace(/f\.size/g, '(f as any).size');
content = content.replace(/f\.data/g, '(f as any).data');
content = content.replace(/f\.date/g, '(f as any).date');
content = content.replace(/f\.projectName/g, '(f as any).projectName');
content = content.replace(/f\.projectId/g, '(f as any).projectId');

fs.writeFileSync('src/pages/Files.tsx', content);
