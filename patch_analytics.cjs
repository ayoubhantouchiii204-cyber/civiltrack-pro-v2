const fs = require('fs');
let code = fs.readFileSync('src/components/analytics/AnalyticsCharts.tsx', 'utf-8');

// Remove allTasksHaveBOQ logic
code = code.replace(
  /const allTasksHaveBOQ = validTasks\.length > 0 && validTasks\.every\(\(t: any\) => \{[\s\S]*?\}\);/,
  `const allTasksHaveBOQ = true;`
);

code = code.replace(
  /else if \(!allTasksHaveBOQ\) errorMsg = "Certaines tâches du planning ne sont pas correctement liées au devis \(BOQ\)\.";/,
  ``
);

code = code.replace(
  /if \(!hasPlanningTasks \|\| !hasDailyReports \|\| !allTasksHaveBOQ\) \{/,
  `if (!hasPlanningTasks || !hasDailyReports) {`
);

// We also need to fix pi.boqId matching. Let's make sure it checks both boqId and itemNumber
code = code.replace(
  /const pItem = \(r\.progress \|\| \[\]\)\.find\(\(pi: any\) => String\(pi\.boqId\) === String\(boqItem\.id\)\);/,
  `const pItem = (r.progress || []).find((pi: any) => String(pi.boqId) === String(boqItem.id) || String(pi.itemNumber) === String(boqItem.id));`
);

fs.writeFileSync('src/components/analytics/AnalyticsCharts.tsx', code);
