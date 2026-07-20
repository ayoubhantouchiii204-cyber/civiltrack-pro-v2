const fs = require('fs');

function replace(file, oldSnippet, newSnippet) {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes(oldSnippet)) {
    content = content.replace(oldSnippet, newSnippet);
    fs.writeFileSync(file, content);
    console.log("Patched " + file);
  } else {
    console.log("Snippet not found in " + file);
  }
}

const dpOld = `  useEffect(() => {
    loadProjects();
  }, []);`;
const dpNew = `  useEffect(() => {
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, []);`;

replace('src/pages/DailyProgress.tsx', dpOld, dpNew);

const boqOld = `  useEffect(() => {
    loadProjects();
  }, []);`;

replace('src/pages/Boq.tsx', boqOld, dpNew);

