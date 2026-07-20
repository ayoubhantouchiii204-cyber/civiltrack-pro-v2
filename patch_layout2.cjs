const fs = require('fs');
let code = fs.readFileSync('src/components/Layout.tsx', 'utf8');

code = code.replace(
  '<NavLink to="/login" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 hover:text-red-600 dark:text-red-500 transition-all">',
  '<button onClick={() => { localStorage.removeItem("civiltrack_user"); window.location.href = "/auth/login"; }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 hover:text-red-600 dark:text-red-500 transition-all">'
);
code = code.replace(
  '{sidebarOpen && <span>{t(\'nav.logout\') || \'Déconnexion\'}</span>}\n          </NavLink>',
  '{sidebarOpen && <span>{t(\'nav.logout\') || \'Déconnexion\'}</span>}\n          </button>'
);

fs.writeFileSync('src/components/Layout.tsx', code);
