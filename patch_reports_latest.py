import re
with open('src/pages/Reports.tsx', 'r') as f:
    content = f.read()

replacement = """  useEffect(() => {
    loadData();
    window.addEventListener('projectsUpdated', loadData);
    return () => window.removeEventListener('projectsUpdated', loadData);
  }, []);

  const loadData = () => {
    const savedProjects = localStorage.getItem('civiltrack_projects');
    if (savedProjects) {
      const parsed = JSON.parse(savedProjects);
      setProjects(parsed);
      const searchParams = new URLSearchParams(window.location.search);
      const targetId = searchParams.get('projectId');
      if (targetId) setSelectedProjectId(targetId);

      if (searchParams.get('action') === 'latest' && targetId) {
        const p = parsed.find((p: any) => String(p.id) === targetId);
        if (p && p.dailyReports && p.dailyReports.length > 0) {
          const sorted = [...p.dailyReports].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
          const latestDate = sorted[0].date;
          setReportType('Daily');
          setDate(latestDate);
          
          setTimeout(() => {
            const btn = document.getElementById('btn-generate');
            if (btn) btn.click();
          }, 300);
        }
      }
    }
  };"""

old = """  useEffect(() => {
    loadData();
    window.addEventListener('projectsUpdated', loadData);
    return () => window.removeEventListener('projectsUpdated', loadData);
  }, []);

  const loadData = () => {
    const savedProjects = localStorage.getItem('civiltrack_projects');
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects));
      const targetId = new URLSearchParams(window.location.search).get('projectId');
      if (targetId) setSelectedProjectId(targetId);
    }
  };"""

if old in content:
    content = content.replace(old, replacement)

# Add ID to button
btn_old = """            onClick={generateReport}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all  "
          >"""

btn_new = """            id="btn-generate"
            onClick={generateReport}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all  "
          >"""

content = content.replace(btn_old, btn_new)

with open('src/pages/Reports.tsx', 'w') as f:
    f.write(content)
