const fs = require('fs');

function patchFile(file, oldSnippet, newSnippet) {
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
    const savedProjects = localStorage.getItem('civiltrack_projects');
    if (savedProjects) {
      const parsed = JSON.parse(savedProjects);
      setProjectsData(parsed);
      if (parsed.length > 0 && !selectedProjectId) {
        setSelectedProjectId(String(parsed[0].id));
      }
    }
  }, []);`;

const dpNew = `  useEffect(() => {
    const loadProjects = () => {
      const savedProjects = localStorage.getItem('civiltrack_projects');
      if (savedProjects) {
        const parsed = JSON.parse(savedProjects);
        setProjectsData(parsed);
        if (parsed.length > 0 && !selectedProjectId) {
          setSelectedProjectId(String(parsed[0].id));
        }
      }
    };
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, [selectedProjectId]);`;

patchFile('src/pages/DailyProgress.tsx', dpOld, dpNew);

const boqOld = `  useEffect(() => {
    const savedProjects = localStorage.getItem('civiltrack_projects');
    if (savedProjects) {
      setProjectsData(JSON.parse(savedProjects));
    }
  }, []);`;

const boqNew = `  useEffect(() => {
    const loadProjects = () => {
      const savedProjects = localStorage.getItem('civiltrack_projects');
      if (savedProjects) {
        setProjectsData(JSON.parse(savedProjects));
      }
    };
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, []);`;

patchFile('src/pages/Boq.tsx', boqOld, boqNew);

const photosOld = `  useEffect(() => {
    const p = JSON.parse(localStorage.getItem('civiltrack_projects') || '[]');
    setProjectsData(p);
  }, []);`;

const photosNew = `  useEffect(() => {
    const loadProjects = () => {
      const p = JSON.parse(localStorage.getItem('civiltrack_projects') || '[]');
      setProjectsData(p);
    };
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, []);`;

patchFile('src/pages/Photos.tsx', photosOld, photosNew);

