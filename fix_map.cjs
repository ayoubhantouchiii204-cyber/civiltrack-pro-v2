const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

code = code.replace(
  'projects = projects.map((p: any) => String(p.id) === String(finalProjectData.id) ? finalProjectData : p);',
  `projects = projects.map((p: any) => {
          if (String(p.id) === String(finalProjectData.id)) {
            console.log("MATCH FOUND, updating:", finalProjectData.id);
            return finalProjectData;
          }
          return p;
        });
        console.log("Projects after map:", projects);`
);

fs.writeFileSync('src/pages/NewProject.tsx', code);
