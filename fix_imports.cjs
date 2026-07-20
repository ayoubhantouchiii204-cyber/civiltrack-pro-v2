const fs = require('fs');
let content = fs.readFileSync('src/pages/ProjectDetails.tsx', 'utf8');

content = content.replace("import { UploadCloud, useSettings } from '../contexts/SettingsContext';", "import { useSettings } from '../contexts/SettingsContext';");
content = content.replace(
  "import { ArrowLeft", 
  "import { UploadCloud, ArrowLeft"
);

fs.writeFileSync('src/pages/ProjectDetails.tsx', content);
