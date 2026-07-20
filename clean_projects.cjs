const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

code = code.replace(
  "localStorage.setItem('civiltrack_projects', JSON.stringify(projects));",
  `// Clean up old duplicated data to save quota
      const cleanedProjects = projects.map((p: any) => {
        const cleaned = { ...p };
        if (cleaned.contractFile && cleaned.contractFile.content) {
          delete cleaned.contractFile.content;
        }
        if (cleaned.boqFile && cleaned.boqFile.content) {
          delete cleaned.boqFile.content;
        }
        return cleaned;
      });
      localStorage.setItem('civiltrack_projects', JSON.stringify(cleanedProjects));`
);

fs.writeFileSync('src/pages/NewProject.tsx', code);
