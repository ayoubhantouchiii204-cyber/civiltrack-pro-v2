const fs = require('fs');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = dir + '/' + file;
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk('./src');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  content = content.replace(/ group-hover:scale-\[1\.01\]/g, '');
  content = content.replace(/ group-hover:scale-105/g, '');
  content = content.replace(/ group-hover:scale-110/g, '');
  content = content.replace(/ group-hover:-translate-y-\[1px\]/g, '');
  content = content.replace(/ group-hover:-translate-y-1/g, '');
  content = content.replace(/ hover:-translate-y-1/g, '');
  content = content.replace(/ transition-transform/g, '');
  content = content.replace(/ duration-200/g, '');
  content = content.replace(/ duration-500/g, '');
  if (content !== original) {
    fs.writeFileSync(file, content);
  }
});
