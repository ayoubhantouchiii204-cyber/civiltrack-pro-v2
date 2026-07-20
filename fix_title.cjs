const fs = require('fs');

let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(
  /<h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">Tableau de bord exécutif<\/h1>\s*<p className="text-slate-500 dark:text-dark-text-disabled">Vue d'ensemble du projet en temps réel<\/p>/g,
  '<h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">Tableau de Bord</h1>'
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
