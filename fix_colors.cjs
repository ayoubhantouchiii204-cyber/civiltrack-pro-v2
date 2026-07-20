const fs = require('fs');
let content = fs.readFileSync('src/components/DashboardPrint.tsx', 'utf8');

content = content.replace(
  /className="bg-white text-black p-8 max-w-\[210mm\] mx-auto min-h-screen box-border"/,
  `className="bg-white text-black p-8 max-w-[210mm] mx-auto min-h-screen box-border" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}`
);

fs.writeFileSync('src/components/DashboardPrint.tsx', content);
