const fs = require('fs');
let code = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

code = code.replace(
  /dataUrl: existingContract\.data/g,
  '// removed dataUrl from history to save space'
);

code = code.replace(
  /dataUrl: existingBoq\.data/g,
  '// removed dataUrl from history to save space'
);

fs.writeFileSync('src/pages/NewProject.tsx', code);
