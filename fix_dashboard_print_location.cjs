const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

// Remove from the wrong place
content = content.replace(
  /\s*<div style=\{\{ display: 'none' \}\}>\s*<DashboardPrint\s*ref=\{printRef\}\s*project=\{project\}\s*data=\{\{ [^\}]+ \}\}\s*\/>\s*<\/div>/g,
  ''
);

// Add to the correct place (end of the main return)
content = content.replace(
  /(<\/div>\s*\);\s*\})$/,
  `      <div style={{ display: 'none' }}>
        <DashboardPrint 
          ref={printRef} 
          project={project} 
          data={{ physicalProgress, financialProgress, tasksInProgress, delayedTasks, openIncidents, latestReportDate, remainingDays, topActivities, topUpcoming, topAlerts, topPhotos, recentDocuments }} 
        />
      </div>
    </div>
  );
}`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
