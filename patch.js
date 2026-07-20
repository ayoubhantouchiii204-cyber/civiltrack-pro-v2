const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

code = code.replace(
  'const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {\n    e.preventDefault();\n    \n    try {',
  'const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {\n    e.preventDefault();\n    console.log("handleSubmit called with formData:", formData, "id:", id, "isEditMode:", isEditMode);\n    try {'
);

fs.writeFileSync('src/pages/NewProject.tsx', code);
