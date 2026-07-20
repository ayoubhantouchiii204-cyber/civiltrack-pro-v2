const fs = require('fs');
let content = fs.readFileSync('src/components/DashboardPrint.tsx', 'utf8');

content = content.replace(
  /import \{ \n  CalendarDays/,
  `import { Logo } from './Logo';\nimport { \n  CalendarDays`
);

content = content.replace(
  /<h1 className="text-2xl font-bold text-slate-900">CivilTrack Pro<\/h1>/,
  `<Logo className="w-8 h-8" />\n              <h1 className="text-2xl font-bold text-slate-900">CivilTrack Pro</h1>`
);

fs.writeFileSync('src/components/DashboardPrint.tsx', content);
