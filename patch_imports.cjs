const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

content = content.replace(
  "import { ArrowLeft, Save, Trash2, Plus, UploadCloud, CheckCircle2, Image as ImageIcon } from 'lucide-react';",
  "import { ArrowLeft, Save, Trash2, Plus, UploadCloud, CheckCircle2, Image as ImageIcon, AlertTriangle } from 'lucide-react';"
);

fs.writeFileSync('src/pages/NewProject.tsx', content);
