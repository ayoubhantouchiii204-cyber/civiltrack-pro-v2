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
  if (content.includes('group-hover:scale-110') || content.includes('group-hover:scale-105') || content.includes('group-hover:-translate-y-1')) {
    content = content.replace(/group-hover:scale-110/g, 'group-hover:scale-[1.01]');
    content = content.replace(/group-hover:scale-105/g, 'group-hover:scale-[1.01]');
    content = content.replace(/group-hover:-translate-y-1/g, 'group-hover:-translate-y-[1px]');
    content = content.replace(/duration-500/g, 'duration-200');
    content = content.replace(/duration-300/g, 'duration-200');
    fs.writeFileSync(file, content);
  }
});
