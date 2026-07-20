const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');
code = code.replace(
  'if (boqFile !== undefined) finalProjectData.boqFile = boqFile ? { name: boqFile.name, size: boqFile.size, date: boqFile.date } : null;',
  'if (boqFile !== undefined) finalProjectData.boqFile = boqFile ? { name: boqFile.name, size: boqFile.size, date: boqFile.date, parsedData: boqFile.parsedData, columns: boqFile.columns } : null;'
);
fs.writeFileSync('src/pages/NewProject.tsx', code);
