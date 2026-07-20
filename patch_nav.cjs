const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.resolve(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      /* Recurse into a subdirectory */
      results = results.concat(walk(file));
    } else { 
      /* Is a file */
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('src/pages');

files.forEach(file => {
  if (file.includes('/auth/')) return;

  let code = fs.readFileSync(file, 'utf8');

  code = code.replace(/navigate\('\/'\)/g, "navigate('/app/dashboard')");
  code = code.replace(/navigate\('\/analytics'\)/g, "navigate('/app/analytics')");
  code = code.replace(/navigate\('\/boq'\)/g, "navigate('/app/boq')");
  code = code.replace(/navigate\('\/schedule'\)/g, "navigate('/app/schedule')");
  code = code.replace(/navigate\('\/progress'\)/g, "navigate('/app/progress')");
  code = code.replace(/navigate\('\/photos'\)/g, "navigate('/app/photos')");
  code = code.replace(/navigate\('\/files'\)/g, "navigate('/app/files')");
  code = code.replace(/navigate\('\/projects'\)/g, "navigate('/app/projects')");
  code = code.replace(/navigate\(`\/projects\/\${/g, "navigate(`/app/projects/${");
  code = code.replace(/navigate\(`\/projects\/edit\/\${/g, "navigate(`/app/projects/edit/${");

  if (code !== fs.readFileSync(file, 'utf8')) {
    fs.writeFileSync(file, code);
  }
});
