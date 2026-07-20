const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');
content = content.replace(
  'const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {',
  'const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {\n    try {'
);
content = content.replace(
  '    } catch (e) {\n       console.error(\'LocalStorage quota exceeded:\', e);\n       alert(\'Erreur : Espace de stockage insuffisant pour sauvegarder le projet avec ses documents (limite de 5 Mo dépassée). Veuillez réduire la taille de vos fichiers.\');\n       return;\n     }\n  };',
  '    } catch (e) {\n       console.error(\'Error during save:\', e);\n       alert(\'Erreur lors de la sauvegarde : \' + (e.message || e));\n    }\n  };'
);
fs.writeFileSync('src/pages/NewProject.tsx', content);
