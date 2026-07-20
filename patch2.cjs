const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

code = code.replace(
  "localStorage.setItem('civiltrack_projects', JSON.stringify(projects));",
  "console.log('saving projects to localStorage:', projects);\n      localStorage.setItem('civiltrack_projects', JSON.stringify(projects));"
);

fs.writeFileSync('src/pages/NewProject.tsx', code);
