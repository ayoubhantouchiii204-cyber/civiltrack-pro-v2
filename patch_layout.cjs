const fs = require('fs');
let code = fs.readFileSync('src/components/Layout.tsx', 'utf8');

code = code.replace(/path: '\/'/g, "path: '/app/dashboard'");
code = code.replace(/path: '\/projects'/g, "path: '/app/projects'");
code = code.replace(/path: '\/boq'/g, "path: '/app/boq'");
code = code.replace(/path: '\/schedule'/g, "path: '/app/schedule'");
code = code.replace(/path: '\/progress'/g, "path: '/app/progress'");
code = code.replace(/path: '\/analytics'/g, "path: '/app/analytics'");
code = code.replace(/path: '\/reports'/g, "path: '/app/reports'");
code = code.replace(/path: '\/photos'/g, "path: '/app/photos'");
code = code.replace(/path: '\/notifications'/g, "path: '/app/notifications'");
code = code.replace(/path: '\/stakeholders'/g, "path: '/app/stakeholders'");
code = code.replace(/path: '\/ai'/g, "path: '/app/ai'");
code = code.replace(/path: '\/files'/g, "path: '/app/files'");
code = code.replace(/path: '\/settings'/g, "path: '/app/settings'");
code = code.replace(/path: '\/about'/g, "path: '/app/about'");

// Let's also update handleLogout if it exists
// Wait, is there a handleLogout?
fs.writeFileSync('src/components/Layout.tsx', code);
