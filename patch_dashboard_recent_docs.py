import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

# Add useMemo to imports if missing
if "useMemo" not in content:
    content = content.replace("import React, { useState, useEffect, useRef } from 'react';", "import React, { useState, useEffect, useRef, useMemo } from 'react';")

# 1. Add helper functions and globalRecentDocuments calculation before the return statement.
calc_target = "return ("

calc_new = """  const formatDateTime = (dateString: string) => {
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
    if (!bytes) return '';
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
  }, [files, projects]);

  return ("""

if calc_target in content:
    content = content.replace(calc_target, calc_new, 1)


# 2. Update the rendering of Derniers Documents
old_render = """                <div className="space-y-3">
                  {recentDocuments.length > 0 ? recentDocuments.map((doc, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-surface cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-dark-border transition-colors group" onClick={() => navigate('/app/files')}>
                      <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-dark-text-primary truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{doc.name}</p>
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">
                          <span className="bg-slate-100 dark:bg-dark-bg px-1.5 py-0.5 rounded-md text-[10px]">{doc.category || 'Général'}</span>
                          <span>•</span>
                          <span>{doc.date}</span>
                        </div>
                      </div>
                    </div>
                  )) : (
                     <div className="p-4 flex items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-dark-border">
                       <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Aucun document importé.</p>
                     </div>
                  )}
                </div>"""

new_render = """                <div className="space-y-3">
                  {globalRecentDocuments.length > 0 ? globalRecentDocuments.map((doc, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-surface cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-dark-border transition-colors group" 
                      onClick={() => {
                        if (doc.dataUrl) {
                          const win = window.open();
                          if (win) {
                            win.document.write(`<iframe src="${doc.dataUrl}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                          }
                        } else {
                          navigate('/app/files');
                        }
                      }}
                    >
                      <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-dark-bg flex items-center justify-center shrink-0">
                        {getFileIcon(doc.type, doc.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-dark-text-primary truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{doc.name}</p>
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">
                          <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded-md text-[10px] font-semibold">{doc.category || 'Général'}</span>
                          <span>•</span>
                          <span className="truncate">{doc.projectName}</span>
                          <span>•</span>
                          <span>{formatDateTime(doc.uploadDate)}</span>
                          {doc.size > 0 && (
                            <>
                              <span>•</span>
                              <span>{formatSize(doc.size)}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )) : (
                     <div className="py-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-dark-border">
                       <FileIcon className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder mb-2" />
                       <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Aucun document importé.</p>                     </div>
                  )}
                </div>"""

if old_render in content:
    content = content.replace(old_render, new_render, 1)

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)

print("Dashboard patched")
