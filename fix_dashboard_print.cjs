const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

// Add imports
content = content.replace(
  /import React, \{ useState, useEffect \} from 'react';/,
  `import React, { useState, useEffect, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { DashboardPrint } from '../components/DashboardPrint';`
);

// Add ref
content = content.replace(
  /const \[exportMenuOpen, setExportMenuOpen\] = useState\(false\);/,
  `const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);`
);

// Replace handlePrint
content = content.replace(
  /const handlePrint = \(\) => \{\s*window\.print\(\);\s*\};/,
  `const handlePrintFn = useReactToPrint({
    content: () => printRef.current,
    documentTitle: project ? \`Dashboard_\${project.name}\` : 'Dashboard',
  });
  
  const handlePrint = () => {
    if (handlePrintFn) handlePrintFn();
  };`
);

// In handleExport, call handlePrint() instead of window.print() for PDF
content = content.replace(
  /if \(type === 'PDF'\) \{\s*window\.print\(\);\s*\}/,
  `if (type === 'PDF') {
      handlePrint();
    }`
);

// Add the hidden DashboardPrint at the end of the return statement
content = content.replace(
  /(\s*)(<\/div>\s*\);\s*\})/,
  `$1  <div style={{ display: 'none' }}>
$1    <DashboardPrint 
$1      ref={printRef} 
$1      project={project} 
$1      data={{ physicalProgress, financialProgress, tasksInProgress, delayedTasks, openIncidents, latestReportDate, remainingDays, topActivities, topUpcoming, topAlerts, topPhotos, recentDocuments }} 
$1    />
$1  </div>
$1$2`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
