const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(
  /(\s*)<\/>(\s*\) : null\}\s*<\/div>\s*\);\s*\})$/,
  `$1        <div style={{ display: 'none' }}>
$1          <DashboardPrint 
$1            ref={printRef} 
$1            project={project} 
$1            data={{ physicalProgress, financialProgress, tasksInProgress, delayedTasks, openIncidents, latestReportDate, remainingDays, topActivities, topUpcoming, topAlerts, topPhotos, recentDocuments }} 
$1          />
$1        </div>
$1      </>$2`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
