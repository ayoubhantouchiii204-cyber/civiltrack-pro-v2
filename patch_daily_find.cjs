const fs = require('fs');
let code = fs.readFileSync('src/pages/DailyProgress.tsx', 'utf8');
code = code.replace(
  'return projects.find((p: any) => p.id === Number(selectedProjectId) || p.id === selectedProjectId);',
  'return projects.find((p: any) => String(p.id) === String(selectedProjectId));'
);
code = code.replace(
  'const proj = projects.find(p => p.id === reportToDelete.projectId);',
  'const proj = projects.find(p => String(p.id) === String(reportToDelete.projectId));'
);
code = code.replace(
  'generateDailyReportPDF(report, projects.find(p => p.id === report.projectId), \'print\');',
  'generateDailyReportPDF(report, projects.find(p => String(p.id) === String(report.projectId)), \'print\');'
);
code = code.replace(
  'generateDailyReportPDF(report, projects.find(p => p.id === report.projectId), \'download\');',
  'generateDailyReportPDF(report, projects.find(p => String(p.id) === String(report.projectId)), \'download\');'
);
fs.writeFileSync('src/pages/DailyProgress.tsx', code);
