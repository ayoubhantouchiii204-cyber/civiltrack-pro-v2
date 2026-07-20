const fs = require('fs');

let content = fs.readFileSync('src/pages/Files.tsx', 'utf8');
content = content.replace(/<iframe src=\{selectedFile\.dataUrl\}/g, '<iframe src={selectedFile.dataUrl || undefined}');
fs.writeFileSync('src/pages/Files.tsx', content);
