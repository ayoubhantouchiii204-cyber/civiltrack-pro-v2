const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(
  /(\s*<\/>\s*\) : null\}\s*)(<\/div>\s*\);\s*\})$/,
  `$1      <div style={{ display: 'none' }}>
        <DashboardPrint 
          ref={printRef} 
          project={project} 
          data={{ physicalProgress, financialProgress, tasksInProgress, delayedTasks, openIncidents, latestReportDate, remainingDays, topActivities, topUpcoming, topAlerts, topPhotos, recentDocuments }} 
        />
      </div>
$2`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
