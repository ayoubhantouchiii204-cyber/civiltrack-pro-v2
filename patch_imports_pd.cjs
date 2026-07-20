const fs = require('fs');
let content = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');

content = content.replace(
  "import {",
  "import { UploadCloud,"
);

fs.writeFileSync('src/pages/ProjectDetails.tsx', content);
