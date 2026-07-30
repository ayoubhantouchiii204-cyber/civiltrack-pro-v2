import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

block_content = """  const formatDateTime = (dateString: string) => {
    if (!dateString) return '';
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return dateString;
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch {
      return dateString;
    }
  };

  const getFileIcon = (type: string, name: string) => {
    const t = (type || '').toLowerCase();
    const n = (name || '').toLowerCase();
    if (t.includes('pdf') || n.endsWith('.pdf')) return <FileText className="w-5 h-5 text-red-500" />;
    if (t.includes('word') || n.match(/\.(doc|docx)$/)) return <FileText className="w-5 h-5 text-blue-600" />;
    if (t.includes('excel') || t.includes('spreadsheet') || n.match(/\.(xls|xlsx|csv)$/)) return <FileSpreadsheet className="w-5 h-5 text-green-600" />;
    if (t.includes('zip') || t.includes('rar') || n.match(/\.(zip|rar)$/)) return <FolderOpen className="w-5 h-5 text-orange-500" />;
    if (t.includes('image') || n.match(/\.(jpg|jpeg|png)$/)) return <ImageIcon className="w-5 h-5 text-blue-500" />;
    return <FileIcon className="w-5 h-5 text-slate-500 dark:text-dark-text-disabled" />;
  };

  const formatSize = (bytes: number) => {
    if (!bytes || isNaN(bytes) || bytes === 0) return '';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const globalRecentDocuments = useMemo(() => {
    let combined: any[] = [...files].map(f => ({
      ...f,
      uploadDate: f.uploadDate || f.date || new Date().toISOString(),
      projectName: projects.find(p => String(p.id) === String(f.projectId))?.name || 'Projet Inconnu',
      category: f.category || 'Général'
    }));
    
    projects.forEach(p => {
      const pName = p.name || 'Projet Inconnu';
      
      // Project documents
      if (p.documents && Array.isArray(p.documents)) {
        p.documents.forEach((d: any) => { if (!d) return;
          combined.push({
            name: d.name || 'Document sans nom',
            type: d.type || 'unknown',
            category: 'Document de Projet',
            projectName: pName,
            uploadDate: d.date || new Date().toISOString(),
            size: d.size || 0,
            dataUrl: d.data
          });
        });
      }
      
      // Daily Report documents
      if (p.dailyReports && Array.isArray(p.dailyReports)) {
        p.dailyReports.forEach((report: any) => {
          if (report.documents && Array.isArray(report.documents)) {
            report.documents.forEach((d: any) => {
              if (!d) return;
              combined.push({
                name: d.name || 'Document sans nom',
                type: d.type || 'unknown',
                category: 'Suivi Quotidien',
                projectName: pName,
                uploadDate: report.createdAt || report.date || new Date().toISOString(),
                size: d.size || 0,
                dataUrl: d.data
              });
            });
          }
        });
      }
    });
    
    return combined.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()).slice(0, 2);
  }, [files, projects]);"""

main_return_marker = """  return (
    <div id="dashboard-content\""""

if main_return_marker in content:
    content = content.replace(main_return_marker, block_content + "\n\n" + main_return_marker, 1)
    print("Fixed scope successfully")
else:
    print("Could not find main return marker")

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)

