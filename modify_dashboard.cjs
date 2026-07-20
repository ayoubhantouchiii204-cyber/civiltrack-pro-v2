const fs = require('fs');

let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

// 1. Change Title and Remove Subtitle
content = content.replace(
  /<h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">Tableau de bord exécutif<\/h1>[\s\S]*?<p className="text-slate-500 dark:text-dark-text-disabled">Vue d\\'ensemble du projet en temps réel<\/p>/,
  '<h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">Tableau de Bord</h1>'
);

// 2. Reorder Buttons and modify the action container
content = content.replace(
  /<div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/,
  `<div className="flex flex-wrap items-center justify-end gap-3 w-full sm:w-auto">
          <select 
            className="theme-input min-w-[250px] bg-white dark:bg-dark-input"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name || p.title}</option>
            ))}
          </select>

          <div className="relative">
            <button 
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exporter</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            {exportMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-lg shadow-xl z-50 overflow-hidden">
                <button onClick={() => handleExport("PDF")} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors border-b border-slate-100 dark:border-dark-border">
                  <FileText className="w-4 h-4 text-red-500" /> PDF Exécutif
                </button>
                <button onClick={() => handleExport("Word")} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors border-b border-slate-100 dark:border-dark-border">
                  <FileIcon className="w-4 h-4 text-blue-500" /> Rapport Word
                </button>
                <button onClick={() => handleExport("Excel")} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors">
                  <FileSpreadsheet className="w-4 h-4 text-green-500" /> Excel (Données)
                </button>
              </div>
            )}
          </div>
          
          <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors">
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Imprimer</span>
          </button>
        </div>
      </div>`
);

// 3. Update handleExport
content = content.replace(
  /const handleExport = \(type: string\) => \{[\s\S]*?setExportMenuOpen\(false\);\s*\};/,
  `const handleExport = (type: string) => {
    setExportMenuOpen(false);
    if (!project) return;
    
    const dateStr = new Date().toLocaleDateString('fr-FR').replace(/\\//g, '-');
    const fileName = \`Dashboard_\${project.name?.replace(/\\s+/g, '_')}_\${dateStr}\`;
    
    if (type === 'PDF') {
      window.print();
    } else if (type === 'Word' || type === 'Excel') {
      const dashboard = document.getElementById('dashboard-content');
      if (!dashboard) return;
      
      const xmlns = type === 'Word' ? "xmlns:w='urn:schemas-microsoft-com:office:word'" : "xmlns:x='urn:schemas-microsoft-com:office:excel'";
      const header = \`<html xmlns:o='urn:schemas-microsoft-com:office:office' \${xmlns} xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export</title></head><body>\`;
      const footer = "</body></html>";
      
      // We clone the node to strip out script tags or non-printable things if necessary,
      // but innerHTML is fine for a quick export.
      const sourceHTML = header + dashboard.innerHTML + footer;
      
      const mimeType = type === 'Word' ? 'application/vnd.ms-word' : 'application/vnd.ms-excel';
      const ext = type === 'Word' ? '.doc' : '.xls';
      const source = \`data:\${mimeType};charset=utf-8,\` + encodeURIComponent(sourceHTML);
      
      const fileDownload = document.createElement("a");
      document.body.appendChild(fileDownload);
      fileDownload.href = source;
      fileDownload.download = fileName + ext;
      fileDownload.click();
      document.body.removeChild(fileDownload);
    }
  };`
);

// 4. Add id="dashboard-content" and Print Header
content = content.replace(
  /<div className="space-y-6 pb-12 print:p-0 print:bg-white print:text-black">/,
  `<div id="dashboard-content" className="space-y-6 pb-12 print:p-0 print:bg-white print:text-black">
      {/* Print Header */}
      <div className="hidden print:block mb-8 pb-4 border-b-2 border-slate-800">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">CivilTrack Pro</h1>
          </div>
          <div className="text-right text-sm text-slate-900">
            <p><strong>Date d'impression :</strong> {new Date().toLocaleDateString('fr-FR')}</p>
            <p><strong>Période :</strong> A ce jour</p>
          </div>
        </div>
        <h2 className="text-3xl font-black text-center mt-4 text-slate-900 uppercase">Tableau de Bord</h2>
      </div>`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
