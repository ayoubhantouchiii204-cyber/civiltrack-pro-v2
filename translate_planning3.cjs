const fs = require('fs');
let code = fs.readFileSync('src/pages/Planning.tsx', 'utf-8');

code = code.replace(
  'Cancel\n              </button>\n              <button \n                onClick={handleDeleteSelectedTasks} \n                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium">\n                Delete',
  'Annuler\n              </button>\n              <button \n                onClick={handleDeleteSelectedTasks} \n                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium">\n                Supprimer'
);

fs.writeFileSync('src/pages/Planning.tsx', code);
