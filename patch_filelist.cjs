const fs = require('fs');
let content = fs.readFileSync('src/pages/Files.tsx', 'utf8');
content = content.replace(/Array\.from\(files\)\.forEach\(file =>/g, 'Array.from(files as FileList).forEach((file: File) =>');
content = content.replace(/reader\.readAsDataURL\(file\)/g, 'reader.readAsDataURL(file as unknown as Blob)');
fs.writeFileSync('src/pages/Files.tsx', content);
