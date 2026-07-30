const fs = require('fs');
let code = fs.readFileSync('src/pages/Planning.tsx', 'utf-8');

code = code.replace(
  'Select All',
  'Tout sélectionner'
);

code = code.replace(
  'Delete Selected',
  'Supprimer la sélection'
);

code = code.replace(
  'Cancel Selection',
  'Annuler la sélection'
);

code = code.replace(
  'Delete Tasks',
  'Supprimer les tâches'
);

fs.writeFileSync('src/pages/Planning.tsx', code);
