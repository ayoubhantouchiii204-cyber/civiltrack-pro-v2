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

const photoOld = `  useEffect(() => {
    const raw = localStorage.getItem('civiltrack_projects');
    if (raw) setProjects(JSON.parse(raw));
  }, []);`;
const photoNew = `  useEffect(() => {
    const loadProjects = () => {
      const raw = localStorage.getItem('civiltrack_projects');
      if (raw) setProjects(JSON.parse(raw));
    };
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, []);`;

replace('src/pages/Photos.tsx', photoOld, photoNew);

