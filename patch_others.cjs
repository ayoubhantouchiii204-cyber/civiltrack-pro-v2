const fs = require('fs');

function replaceFile(path, oldText, newText) {
  if (fs.existsSync(path)) {
    let code = fs.readFileSync(path, 'utf8');
    let replaced = code.split(oldText).join(newText);
    fs.writeFileSync(path, replaced);
  }
}

replaceFile('src/pages/Planning.tsx', 'p.id === targetId', 'String(p.id) === String(targetId)');
replaceFile('src/utils/printBoq.ts', 'p.id === initialProject.id || p.id === Number(initialProject.id)', 'String(p.id) === String(initialProject.id)');
replaceFile('src/utils/printPlanning.ts', 'p.id === initialProject.id || p.id === Number(initialProject.id)', 'String(p.id) === String(initialProject.id)');
replaceFile('src/utils/printProject.ts', 'p.id === initialProject.id || p.id === Number(initialProject.id)', 'String(p.id) === String(initialProject.id)');
