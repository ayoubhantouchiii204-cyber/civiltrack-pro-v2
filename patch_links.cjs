const fs = require('fs');

function replaceLinks(file) {
  let code = fs.readFileSync(file, 'utf8');
  let original = code;
  
  code = code.replace(/to="\/projects\/new"/g, 'to="/app/projects/new"');
  code = code.replace(/to="\/photos"/g, 'to="/app/photos"');
  code = code.replace(/to="\/files"/g, 'to="/app/files"');
  code = code.replace(/to="\/notifications"/g, 'to="/app/notifications"');
  
  if (code !== original) {
    fs.writeFileSync(file, code);
  }
}

replaceLinks('src/pages/Dashboard.tsx');
replaceLinks('src/pages/Projects.tsx');
replaceLinks('src/components/Layout.tsx');

console.log("Patched links.");
