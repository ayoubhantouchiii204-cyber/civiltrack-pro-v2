const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

code = code.replace(
  '      if (boqFile !== undefined) finalProjectData.boqFile = boqFile;\n      if (contractFile !== undefined) finalProjectData.contractFile = contractFile;',
  `      let oldContractName = isEditMode ? projects.find((p: any) => String(p.id) === String(currentId))?.contractFile?.name : null;
      let oldBoqName = isEditMode ? projects.find((p: any) => String(p.id) === String(currentId))?.boqFile?.name : null;

      if (boqFile !== undefined) finalProjectData.boqFile = boqFile ? { name: boqFile.name, size: boqFile.size, date: boqFile.date } : null;
      if (contractFile !== undefined) finalProjectData.contractFile = contractFile ? { name: contractFile.name, size: contractFile.size, date: contractFile.date } : null;`
);

code = code.replace(
  'const isNewContract = !finalProjectData.contractFile || contractFile.name !== finalProjectData.contractFile.name;',
  'const isNewContract = !oldContractName || contractFile.name !== oldContractName;'
);

code = code.replace(
  'const isNewBoq = !finalProjectData.boqFile || boqFile.name !== finalProjectData.boqFile.name;',
  'const isNewBoq = !oldBoqName || boqFile.name !== oldBoqName;'
);

fs.writeFileSync('src/pages/NewProject.tsx', code);
