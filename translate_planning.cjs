const fs = require('fs');
let code = fs.readFileSync('src/pages/Planning.tsx', 'utf-8');

code = code.replace(
  'setToastMessage(`✓ ${deletedCount} tasks deleted successfully.`);',
  'setToastMessage(`✓ ${deletedCount} tâche${deletedCount > 1 ? "s" : ""} supprimée${deletedCount > 1 ? "s" : ""} avec succès.`);'
);

code = code.replace(
  '<span className="hidden sm:inline">Select</span>',
  '<span className="hidden sm:inline">Sélectionner</span>'
);

code = code.replace(
  "{selectedTaskIds.length} {selectedTaskIds.length > 1 ? 'tasks' : 'task'} selected",
  '{selectedTaskIds.length} tâche{selectedTaskIds.length > 1 ? "s" : ""} sélectionnée{selectedTaskIds.length > 1 ? "s" : ""}'
);

code = code.replace(
  />\\s*Select All\\s*</,
  '>Tout sélectionner<'
);

code = code.replace(
  />\\s*Delete Selected\\s*</,
  '>Supprimer la sélection<'
);

code = code.replace(
  />\\s*Cancel Selection\\s*</,
  '>Annuler la sélection<'
);

code = code.replace(
  />\\s*Delete Tasks\\s*</,
  '>Supprimer les tâches<'
);

code = code.replace(
  /Are you sure you want to delete the <strong>\{selectedTaskIds\.length\}<\/strong> selected tasks\?/,
  '{selectedTaskIds.length > 1 ? <>Êtes-vous sûr de vouloir supprimer les <strong>{selectedTaskIds.length}</strong> tâches sélectionnées ?</> : "Êtes-vous sûr de vouloir supprimer cette tâche ?"}'
);

code = code.replace(
  />\\s*Cancel\\s*<\/button>/g,
  '>Annuler</button>'
);

code = code.replace(
  />\\s*Delete\\s*<\/button>/,
  '>Supprimer</button>'
);

fs.writeFileSync('src/pages/Planning.tsx', code);
