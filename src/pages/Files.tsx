import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Upload, User, FolderOpen, FileText, Search, Filter, Download, Printer, Trash2, FileSpreadsheet, File, MoreVertical, UploadCloud, Folder, Clock, History, Edit2, Eye, AlertCircle, X, FileArchive, Briefcase, PieChart, Move, FileImage } from 'lucide-react';

interface FileVersion {
  version: number;
  uploadDate: string;
  uploadedBy: string;
  size: number;
  dataUrl?: string;
}

interface AppFile {
  id: string;
  name: string;
  type: string;
  folder: string;
  category: string;
  projectId: string;
  projectName: string;
  uploadDate: string;
  size: number;
  version: number;
  uploadedBy: string;
  isAuto: boolean;
  originModule?: string;
  dataUrl?: string;
  reportId?: string;
  reportDate?: string;
  description?: string;
  history?: FileVersion[];
}

const DEFAULT_FOLDERS = [
  'Documents Contractuels',
  'Plans',
  'Correspondances',
  'Divers'
];

export function Files() {
  const { t } = useSettings();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  
  const [manualFiles, setManualFiles] = useState<AppFile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>(DEFAULT_FOLDERS[0]);
      
    const [uploadFolder, setUploadFolder] = useState(DEFAULT_FOLDERS[0]);
  const [projId, setUploadProject] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedFile, setSelectedFile] = useState<AppFile | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<AppFile | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  
  const [editName, setEditName] = useState('');
  const [targetFolder, setTargetFolder] = useState('');
  
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const fetchProjects = () => {
    const rawProjects = localStorage.getItem('civiltrack_projects');
    if (rawProjects) {
      const p = JSON.parse(rawProjects);
      setProjects(p);
      if (p.length > 0) {
        setUploadProject(prev => prev || String(p[0].id));
      }
    }
  };

  useEffect(() => {
    fetchProjects();
    const rawFiles = localStorage.getItem('civiltrack_files');
    if (rawFiles) {
      setManualFiles(JSON.parse(rawFiles));
    }
    const targetId = new URLSearchParams(window.location.search).get('projectId');
    if (targetId) setSelectedProjectId(targetId);
    
    const handleUpdate = () => fetchProjects();
    window.addEventListener('projectsUpdated', handleUpdate);
    return () => window.removeEventListener('projectsUpdated', handleUpdate);
  }, []);

  const saveManualFiles = (files: AppFile[]) => {
    setManualFiles(files);
    try {
      localStorage.setItem('civiltrack_files', JSON.stringify(files));
    } catch (e) {
      showToast("Erreur: Espace de stockage insuffisant pour ce fichier.");
    }
  };

  const allFiles = useMemo(() => {
    let combined: AppFile[] = [...manualFiles];
    
    projects.forEach(p => {
      const pId = String(p.id);
      const pName = p.name || 'Projet Inconnu';
      
// Project documents (Manual but inside project)
      if (p.documents && Array.isArray(p.documents)) {
        p.documents.forEach((d: any) => { if (!d) return;
          combined.push({
            id: `doc-${d.id}`,
            name: d.name || 'Document sans nom',
            type: d.type || 'unknown',
            folder: 'Documents Contractuels',
            category: 'Document de Projet',
            projectId: pId,
            projectName: pName,
            uploadDate: d.date || new Date().toISOString(),
            size: d.size || 0,
            version: d.version || 1,
            history: d.history || [],
            uploadedBy: 'Système',
            isAuto: true,
            originModule: 'Projects',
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
                id: `dr-doc-${report.id}-${d.id}`,
                name: d.name || 'Document sans nom',
                type: d.type || 'unknown',
                folder: 'Divers',
                category: 'Suivi Quotidien',
                projectId: pId,
                projectName: pName,
                uploadDate: report.createdAt || new Date().toISOString(),
                size: d.size || 0,
                version: 1,
                uploadedBy: report.preparedBy || 'Système',
                isAuto: true,
                originModule: 'DailyReport',
                dataUrl: d.data,
                // store reportId so we can delete it from the daily report
                reportId: report.id,
                reportDate: report.date,
                description: report.observations || ''
              });
            });
          }
        });
      }
    });
    
    // Sort by upload date desc
    combined.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
    return combined;
  }, [manualFiles, projects]);

  const filteredFiles = useMemo(() => {
    let result = allFiles;
    if (selectedProjectId !== 'all') {
      result = result.filter(f => String((f as any).projectId) === selectedProjectId);
    }
    if (true) {
      result = result.filter(f => f.folder === selectedFolder);
    }
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(f => 
        (f as any).name.toLowerCase().includes(lower) || 
        (f as any).type.toLowerCase().includes(lower) ||
        ((f as any).uploadedBy || '').toLowerCase().includes(lower) ||
        new Date((f as any).uploadDate).toLocaleDateString('fr-FR').includes(lower)
      );
    }
    return result;
  }, [allFiles, selectedProjectId, selectedFolder, searchTerm]);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['O', 'Ko', 'Mo', 'Go'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string, name: string) => {
    const t = type.toLowerCase();
    const n = name.toLowerCase();
    if (t.includes('pdf') || n.endsWith('.pdf')) return <FileText className="w-8 h-8 text-red-500" />;
    if (t.includes('excel') || t.includes('spreadsheet') || n.endsWith('.xls') || n.endsWith('.xlsx')) return <FileSpreadsheet className="w-8 h-8 text-emerald-500" />;
    if (n.endsWith('.dwg') || n.endsWith('.ifc')) return <Folder className="w-8 h-8 text-indigo-500" />;
    if (t.includes('zip') || t.includes('rar')) return <FileArchive className="w-8 h-8 text-orange-500" />;
    if (t.includes('image') || n.match(/\.(jpg|jpeg|png)$/)) return <FileImage className="w-8 h-8 text-blue-500" />;
    return <File className="w-8 h-8 text-slate-500 dark:text-dark-text-disabled" />;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, targetFolderStr: string) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    let projId = selectedProjectId !== 'all' ? selectedProjectId : (projects.length > 0 ? String(projects[0].id) : null);
    if (!projId) {
      showToast("Veuillez créer un projet d'abord.");
      return;
    }
    
    const p = projects.find(p => String(p.id) === projId);
    const pName = p ? p.name : 'Projet Inconnu';
    
    const newFiles: AppFile[] = [];
    const pendingManuals = [...manualFiles];
    
    Array.from(files as FileList).forEach((file: File) => {
      const isAutoConflict = allFiles.find(f => f.name === file.name && f.folder === targetFolderStr && String((f as any).projectId) === String(projId) && f.isAuto);
      if (isAutoConflict) {
        showToast("Ce document est géré par le module Projets. Pour le modifier ou le remplacer, veuillez vous rendre sur la page Projets.");
        return;
      }

      const existingIdx = pendingManuals.findIndex(f => f.name === file.name && f.folder === targetFolderStr && (f as any).projectId === projId);
      let version = 1;
      let history: FileVersion[] = [];
      
      if (existingIdx !== -1) {
        const existing = pendingManuals[existingIdx];
        version = existing.version + 1;
        history = [...(existing.history || []), {
          version: existing.version,
          uploadDate: existing.uploadDate,
          uploadedBy: existing.uploadedBy,
          size: existing.size,
          dataUrl: existing.dataUrl
        }];
        pendingManuals.splice(existingIdx, 1);
      }
      
      const reader = new FileReader();
      reader.onload = (ev) => {
        const f: AppFile = {
          id: `manual-${Date.now()}-${Math.random()}`,
          name: file.name,
          type: file.type || 'unknown',
          folder: targetFolderStr,
          category: 'Document',
          projectId: projId,
          projectName: pName,
          uploadDate: new Date().toISOString(),
          size: file.size,
          version,
          uploadedBy: 'Utilisateur Courant',
          isAuto: false,
          dataUrl: ev.target?.result as string,
          history
        };
        newFiles.push(f);
        
        if (newFiles.length === files.length) {
          saveManualFiles([...newFiles, ...pendingManuals]);
          showToast(`${newFiles.length} document(s) ajouté(s) avec succès.`);
                    if (e.target) {
            e.target.value = '';
          }
        }
      };
      reader.readAsDataURL(file as unknown as Blob);
    });
  };

  const checkAutoAndWarn = (file: AppFile) => {
    if (file.isAuto && file.originModule !== 'DailyReport') {
      showToast(`Ce document est géré par son module d'origine (${file.originModule}). Opération impossible ici.`);
      return true;
    }
    return false;
  };

  const handleDelete = (file: AppFile) => {
    if (checkAutoAndWarn(file)) return;
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce document ?")) {
      if (file.isAuto && file.originModule === 'DailyReport') {
        const pId = (file as any).projectId;
        const rId = (file as any).reportId;
        const newProjects = projects.map(p => {
          if (String(p.id) === String(pId)) {
            const newReports = (p.dailyReports || []).map((r: any) => {
              if (String(r.id) === String(rId)) {
                // Determine the original document ID (we prefixed it with dr-doc-reportId-)
                const prefix = `dr-doc-${r.id}-`;
                const docId = file.id.startsWith(prefix) ? file.id.substring(prefix.length) : file.id;
                return { ...r, documents: (r.documents || []).filter((d: any) => String(d.id) !== String(docId)) };
              }
              return r;
            });
            return { ...p, dailyReports: newReports };
          }
          return p;
        });
        setProjects(newProjects);
        try { localStorage.setItem('civiltrack_projects', JSON.stringify(newProjects)); } catch(e) {}
        window.dispatchEvent(new Event('projectsUpdated'));
      } else {
        const updated = manualFiles.filter(f => f.id !== file.id);
        saveManualFiles(updated);
      }
      showToast("Document supprimé.");
    }
  };

  const handleRename = () => {
    if (!selectedFile || checkAutoAndWarn(selectedFile)) return;
    if (!editName.trim()) return;
    
    const updated = manualFiles.map(f => {
      if (f.id === selectedFile.id) {
        return { ...f, name: editName };
      }
      return f;
    });
    saveManualFiles(updated);
    showToast("Document renommé avec succès.");
    setShowRenameModal(false);
  };

  const handleMove = () => {
    if (!selectedFile || checkAutoAndWarn(selectedFile)) return;
    if (!targetFolder) return;
    
    const updated = manualFiles.map(f => {
      if (f.id === selectedFile.id) {
        return { ...f, folder: targetFolder };
      }
      return f;
    });
    saveManualFiles(updated);
    showToast("Document déplacé avec succès.");
    setShowMoveModal(false);
  };

  

  const handlePrint = (targetId?: string) => {
    if (targetId) {
      document.body.classList.add('print-isolated');
      const el = document.getElementById(targetId);
      if (el) el.classList.add('isolated-target');
      window.print();
      const cleanup = () => {
        document.body.classList.remove('print-isolated');
        if (el) el.classList.remove('isolated-target');
        window.removeEventListener('afterprint', cleanup);
      };
      window.addEventListener('afterprint', cleanup);
    } else {
      window.print();
    }
  };

    // Group filtered files by folder
  const groupedFiles = useMemo(() => {
    const groups: Record<string, AppFile[]> = {};
    DEFAULT_FOLDERS.forEach(f => { groups[f] = []; });
    filteredFiles.forEach(file => {
      if (groups[file.folder]) {
        groups[file.folder].push(file);
      }
    });
    return groups;
  }, [filteredFiles]);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  const onDropToFolder = (e: React.DragEvent, folder: string) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const event = { target: { files: e.dataTransfer.files, value: '' } } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleFileUpload(event, folder);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto pb-12 space-y-6">
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 dark:bg-dark-secondary text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <AlertCircle className="w-5 h-5 text-blue-400" />
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-xl flex items-center justify-center">
            <FolderOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{t('nav.files')}</h1>
            <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Système de gestion documentaire (DMS)</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-1  flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder ml-2" />
            <select 
              value={selectedProjectId} 
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-transparent border-none text-sm font-medium text-slate-700 dark:text-dark-text-secondary py-1.5 focus:ring-0 outline-none w-48"
            >
              <option value="all">Tous les Projets</option>
              {projects.map(p => (
                <option key={p.id} value={String(p.id)}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Folders */}
        <div className="w-full md:w-64 shrink-0 space-y-1 print:hidden">
          <div className="text-xs font-bold text-slate-400 dark:text-dark-text-placeholder uppercase tracking-wider mb-3 px-3">Dossiers</div>
          {DEFAULT_FOLDERS.map(folder => (
            <button
              key={folder}
              onClick={() => setSelectedFolder(folder)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFolder === folder ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'text-slate-600 dark:text-dark-text-disabled hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50'}`}
            >
              <div className="flex items-center gap-3">
                <Folder className={`w-5 h-5 ${selectedFolder === folder ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-dark-text-placeholder'}`} />
                {folder}
              </div>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col space-y-4">
          

          {/* Folders & Files Rendering */}
          <div className="space-y-6">
            {DEFAULT_FOLDERS.map(folder => {
              if (selectedFolder !== folder) return null;
              
              return (
                <div key={folder} className="bg-white dark:bg-dark-card rounded-xl border-[1.5px] border-slate-200 dark:border-dark-border  overflow-hidden" id={`folder-${folder}`}>
                  {/* Folder Header */}
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-border flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50 dark:bg-dark-surface/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                        <Folder className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary">{folder}</h2>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 print:hidden">
                      {/* Search inside folder */}
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
                        <input 
                          type="text"
                          placeholder="Rechercher..."
                          value={searchTerm}
                          onChange={e => setSearchTerm(e.target.value)}
                          className="w-full md:w-48 pl-9 pr-4 py-2 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                      
                      {/* Upload Actions */}
                      <div className="relative">
                        <input 
                          type="file" 
                          multiple 
                          id={`upload-${folder}`}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          onChange={(e) => handleFileUpload(e, folder)}
                        />
                        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors ">
                          <Upload className="w-4 h-4" />
                          Upload Document
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Dropzone */}
                  <div 
                    className="p-6 border-b border-slate-100 dark:border-dark-border border-dashed bg-slate-50 dark:bg-dark-bg hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface transition-colors print:hidden cursor-pointer"
                    onDragOver={onDragOver}
                    onDrop={(e) => onDropToFolder(e, folder)}
                    onClick={() => document.getElementById(`upload-${folder}`)?.click()}
                  >
                    <div className="flex flex-col items-center justify-center text-center">
                      <UploadCloud className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder mb-2" />
                      <p className="text-sm font-medium text-slate-600 dark:text-dark-text-disabled">Drag & Drop Documents Here</p>
                      <p className="text-xs text-slate-400 dark:text-dark-text-placeholder mt-1">ou utilisez le bouton "Upload Document"</p>
                    </div>
                  </div>

                  {/* Files List */}
                  <div className="p-6">
                    {groupedFiles[folder] && groupedFiles[folder].length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {groupedFiles[folder].map((file) => (
                          <div key={file.id} className="group relative bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border hover:border-indigo-300 hover: rounded-xl p-4 transition-all">
                            <div className="flex items-start gap-3 mb-3">
                              <div className="shrink-0 p-2 bg-slate-50 dark:bg-dark-bg rounded-lg">
                                {getFileIcon(file.type, file.name)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-dark-text-primary truncate" title={file.name}>{file.name}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${file.isAuto ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800' : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'}`}>
                                    {file.isAuto ? file.originModule : 'Manuel'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="space-y-2 mt-4 pt-3 border-t border-slate-100 dark:border-dark-border">
                              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-dark-text-disabled">
                                <div className="flex items-center gap-1 truncate max-w-[120px]" title={file.projectName}>
                                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">{file.projectName}</span>
                                </div>
                                <span title={new Date(file.uploadDate).toLocaleString('fr-FR')}>{new Date(file.uploadDate).toLocaleDateString('fr-FR')}</span>
                              </div>
                              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-dark-text-disabled">
                                <div className="flex items-center gap-1">
                                  <User className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate max-w-[100px]" title={file.uploadedBy}>{file.uploadedBy}</span>
                                </div>
                                <span>{formatSize(file.size)}</span>
                              </div>
                              {file.reportDate && (
                                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-dark-text-disabled mt-1">
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5 shrink-0" />
                                    <span title="Date du rapport">Rapport: {new Date(file.reportDate).toLocaleDateString('fr-FR')}</span>
                                  </div>
                                </div>
                              )}
                              {file.description && (
                                <div className="text-xs text-slate-500 dark:text-dark-text-disabled mt-1 truncate" title={file.description}>
                                  <FileText className="w-3.5 h-3.5 inline mr-1" />
                                  {file.description}
                                </div>
                              )}
                              <div className="flex justify-between items-center">
                                <button 
                                  onClick={() => {
                                     if (!file.isAuto && file.history && file.history.length > 0) {
                                       setSelectedFile(file);
                                       setShowHistoryModal(true);
                                     }
                                  }}
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${file.history?.length ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:bg-blue-900/50 cursor-pointer' : 'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-dark-text-disabled'} border-[1.5px] border-slate-200 dark:border-dark-border`}
                                >
                                  v{file.version}
                                </button>
                                
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:opacity-100">
                                  <button onClick={() => { setSelectedFile(file); setShowPreview(true); }} className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 rounded transition-colors" title="Aperçu / Imprimer">
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  {file.dataUrl && (
                                    <a href={file.dataUrl} download={file.name} className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-emerald-600 dark:text-emerald-500 hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 rounded transition-colors" title="Télécharger">
                                      <Download className="w-4 h-4" />
                                    </a>
                                  )}
                                  
                                  {/* Dropdown Menu Trigger for Manual Files */}
                                  <div className="relative dropdown-container">
                                      <button 
                                        className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-900 dark:hover:text-dark-text-primary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 rounded transition-colors dropdown-btn"
                                        onClick={(e) => {
                                          const menu = e.currentTarget.nextElementSibling;
                                          document.querySelectorAll('.dropdown-menu').forEach(el => el !== menu && el.classList.add('hidden'));
                                          menu?.classList.toggle('hidden');
                                        }}
                                      >
                                        <MoreVertical className="w-4 h-4" />
                                      </button>
                                      <div className="dropdown-menu hidden absolute right-0 bottom-full mb-1 w-48 bg-white dark:bg-dark-dialog border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg shadow-xl py-1 z-10 print:hidden">
                                        <button onClick={() => { 
                                          if (file.isAuto && file.originModule !== "DailyReport") {
                                            showToast("Ce document est géré par le module Projets. Pour le modifier ou le remplacer, veuillez vous rendre sur la page Projets.");
                                          } else {
                                            setSelectedFile(file); setEditName(file.name); setShowRenameModal(true); 
                                          }
                                        }} className="w-full text-left px-3 py-1.5 text-xs text-slate-600 dark:text-dark-text-disabled hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 hover:text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                                          <Edit2 className="w-3.5 h-3.5" /> Renommer
                                        </button>
                                        <button onClick={() => { 
                                          if (file.isAuto && file.originModule !== "DailyReport") {
                                            showToast("Ce document est géré par le module Projets. Pour le modifier ou le remplacer, veuillez vous rendre sur la page Projets.");
                                          } else {
                                            setSelectedFile(file); setTargetFolder(file.folder); setShowMoveModal(true); 
                                          }
                                        }} className="w-full text-left px-3 py-1.5 text-xs text-slate-600 dark:text-dark-text-disabled hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 hover:text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                                          <Move className="w-3.5 h-3.5" /> Déplacer
                                        </button>
                                        <div className="h-px bg-slate-100 dark:bg-dark-surface my-1"></div>
                                        <button onClick={() => { 
                                          if (file.isAuto && file.originModule !== "DailyReport") {
                                            showToast("Ce document est géré par le module Projets. Pour le modifier ou le remplacer, veuillez vous rendre sur la page Projets.");
                                          } else {
                                            setFileToDelete(file); setShowDeleteModal(true); 
                                          }
                                        }} className="w-full text-left px-3 py-1.5 text-xs text-red-600 dark:text-red-500 hover:bg-red-50 dark:bg-red-900/30 flex items-center gap-2">
                                          <Trash2 className="w-3.5 h-3.5" /> Supprimer
                                        </button>
                                      </div>
                                    </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-dark-bg text-slate-300 dark:text-dark-text-disabled rounded-full flex items-center justify-center mx-auto mb-3">
                          <Folder className="w-8 h-8" />
                        </div>
                        <p className="text-slate-500 dark:text-dark-text-disabled font-medium">Aucun document dans ce dossier</p>
                        <p className="text-sm text-slate-400 dark:text-dark-text-placeholder mt-1">Glissez-déposez des fichiers pour les ajouter</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
            
      {/* Delete Modal */}
      {showDeleteModal && fileToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 z-50 flex items-center justify-center p-4">
          <div className="theme-dialog w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-dark-text-primary">Confirmer la suppression</h3>
              <button onClick={() => { setShowDeleteModal(false); setFileToDelete(null); }} className="text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-slate-600 dark:text-dark-text-disabled">
                Êtes-vous sûr de vouloir supprimer définitivement le document <strong>{fileToDelete.name}</strong> ?
              </p>
            </div>
            <div className="px-6 py-4 bg-slate-50 dark:bg-dark-bg border-t border-slate-100 dark:border-dark-border flex items-center justify-end gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setFileToDelete(null); }}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:text-slate-900 dark:hover:text-dark-text-primary"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  if (fileToDelete.isAuto && fileToDelete.originModule === 'DailyReport') {
                    const pId = (fileToDelete as any).projectId;
                    const rId = (fileToDelete as any).reportId;
                    const newProjects = projects.map(p => {
                      if (String(p.id) === String(pId)) {
                        const newReports = (p.dailyReports || []).map((r: any) => {
                          if (String(r.id) === String(rId)) {
                            const prefix = "dr-doc-" + r.id + "-";
                            const docId = fileToDelete.id.startsWith(prefix) ? fileToDelete.id.substring(prefix.length) : fileToDelete.id;
                            return { ...r, documents: (r.documents || []).filter((d: any) => String(d.id) !== String(docId)) };
                          }
                          return r;
                        });
                        return { ...p, dailyReports: newReports };
                      }
                      return p;
                    });
                    setProjects(newProjects);
                    try { localStorage.setItem('civiltrack_projects', JSON.stringify(newProjects)); } catch(e) {}
                    window.dispatchEvent(new Event('projectsUpdated'));
                    showToast("Document supprimé du rapport journalier.");
                  } else {
                    const updated = manualFiles.filter(f => f.id !== fileToDelete.id);
                    saveManualFiles(updated);
                    showToast("Document supprimé avec succès.");
                  }
                  setShowDeleteModal(false);
                  setFileToDelete(null);
                }}
                className="px-4 py-2 bg-red-600 text-white dark:text-dark-text-primary text-sm font-medium rounded-lg hover:bg-red-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {showRenameModal && selectedFile && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-dialog rounded-2xl w-full max-w-sm shadow-xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-dark-text-primary">Renommer le document</h3>
              <button onClick={() => setShowRenameModal(false)} className="p-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-full text-slate-500 dark:text-dark-text-disabled"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-4">
              <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full border border-slate-300 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" autoFocus />
            </div>
            <div className="p-4 bg-slate-50 dark:bg-dark-bg flex justify-end gap-2">
              <button onClick={() => setShowRenameModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:bg-slate-200 dark:bg-dark-border rounded-lg">Annuler</button>
              <button onClick={handleRename} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Sauvegarder</button>
            </div>
          </div>
        </div>
      )}

      {/* Move Modal */}
      {showMoveModal && selectedFile && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-dialog rounded-2xl w-full max-w-sm shadow-xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-dark-text-primary">Déplacer le document</h3>
              <button onClick={() => setShowMoveModal(false)} className="p-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-full text-slate-500 dark:text-dark-text-disabled"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-4 space-y-2">
              {DEFAULT_FOLDERS.map(f => (
                <button 
                  key={f} 
                  onClick={() => setTargetFolder(f)}
                  className={`w-full text-left px-4 py-2 text-sm font-medium rounded-lg transition-colors ${targetFolder === f ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface text-slate-700 dark:text-dark-text-secondary'}`}
                >
                  <Folder className="w-4 h-4 inline-block mr-2" /> {f}
                </button>
              ))}
            </div>
            <div className="p-4 bg-slate-50 dark:bg-dark-bg flex justify-end gap-2">
              <button onClick={() => setShowMoveModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:bg-slate-200 dark:bg-dark-border rounded-lg">Annuler</button>
              <button onClick={handleMove} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Déplacer</button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && selectedFile && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-dialog rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between bg-slate-50 dark:bg-dark-bg">
              <h3 className="font-bold text-slate-900 dark:text-dark-text-primary flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Historique des versions
              </h3>
              <button onClick={() => setShowHistoryModal(false)} className="p-2 hover:bg-slate-200 dark:bg-dark-border rounded-full transition-colors text-slate-500 dark:text-dark-text-disabled">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                {/* Current Version */}
                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-indigo-50 dark:bg-indigo-900/300 text-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2  z-10">
                    <span className="text-xs font-bold">v{selectedFile.version}</span>
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30 ">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-indigo-900 dark:text-indigo-400">Version Actuelle</span>
                      <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{new Date(selectedFile.uploadDate).toLocaleDateString('fr-FR')} {new Date(selectedFile.uploadDate).toLocaleTimeString('fr-FR')}</span>
                    </div>
                    <p className="text-xs text-indigo-800 dark:text-indigo-300">Par: {selectedFile.uploadedBy}</p>
                    <p className="text-xs text-indigo-800 dark:text-indigo-300">Taille: {formatSize(selectedFile.size)}</p>
                  </div>
                </div>

                {/* Previous Versions */}
                {[...(selectedFile.history || [])].reverse().map(h => (
                  <div key={h.version} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-slate-200 dark:bg-dark-border text-slate-500 dark:text-dark-text-disabled shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <span className="text-xs font-bold">v{h.version}</span>
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 theme-card ">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-700 dark:text-dark-text-secondary">Ancienne Version</span>
                        <span className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled">{new Date(h.uploadDate).toLocaleDateString('fr-FR')} {new Date(h.uploadDate).toLocaleTimeString('fr-FR')}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Par: {h.uploadedBy}</p>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled mb-3">Taille: {formatSize(h.size)}</p>
                      {h.dataUrl && (
                        <a href={h.dataUrl} download={`${selectedFile.name.split('.')[0]}_v${h.version}.${selectedFile.name.split('.').pop()}`} className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:bg-dark-border text-slate-700 dark:text-dark-text-secondary rounded-lg text-xs font-medium transition-colors">
                          <Download className="w-3.5 h-3.5" /> Télécharger v{h.version}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && selectedFile && (
        <div id="file-preview-modal" className="fixed inset-0 bg-slate-900 dark:bg-dark-secondary/95 backdrop-blur-sm z-50 flex flex-col">
          <div className="p-4 flex items-center justify-between text-white border-b border-white/10 bg-black/20 print:hidden">
            <div className="flex items-center gap-3">
              {getFileIcon(selectedFile.type, selectedFile.name)}
              <div>
                <h3 className="font-bold">{selectedFile.name}</h3>
                <p className="text-xs text-slate-400 dark:text-dark-text-placeholder">Version {selectedFile.version} • Modifié le {new Date(selectedFile.uploadDate).toLocaleDateString('fr-FR')} {new Date(selectedFile.uploadDate).toLocaleTimeString('fr-FR')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => handlePrint('file-preview-modal')} className="p-2 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium mr-2">
                <Printer className="w-4 h-4" /> Imprimer
              </button>
              {selectedFile.dataUrl && (
                <a href={selectedFile.dataUrl} download={selectedFile.name} className="p-2 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium">
                  <Download className="w-4 h-4" /> Télécharger
                </a>
              )}
              <div className="w-px h-6 bg-white/20 mx-2"></div>
              <button onClick={() => setShowPreview(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 flex items-center justify-center p-8 overflow-hidden print:p-0 print:bg-white dark:bg-dark-surface">
            {selectedFile.dataUrl ? (
               selectedFile.type.includes('image') || selectedFile.name.match(/\.(jpg|jpeg|png)$/i) ? (
                 <img src={selectedFile.dataUrl || undefined} alt={selectedFile.name} className="max-w-full max-h-full object-contain rounded-lg shadow-2xl print:shadow-none" />
               ) : selectedFile.type === 'application/pdf' || selectedFile.name.endsWith('.pdf') ? (
                 <iframe src={selectedFile.dataUrl || undefined} className="w-full h-full rounded-lg bg-white dark:bg-dark-surface shadow-2xl print:shadow-none" title={selectedFile.name} />
               ) : (
                 <div className="text-center text-white space-y-4 print:text-black">
                   <FileText className="w-24 h-24 mx-auto text-slate-600 dark:text-dark-text-disabled print:text-slate-300 dark:text-dark-text-disabled" />
                   <p className="text-lg font-medium">Aperçu non disponible pour ce format</p>
                   <p className="text-sm text-slate-400 dark:text-dark-text-placeholder print:text-slate-600 dark:text-dark-text-disabled">Veuillez télécharger le document pour le consulter.</p>
                 </div>
               )
            ) : (
              <div className="text-center text-white space-y-4 print:text-black">
                <AlertCircle className="w-24 h-24 mx-auto text-slate-600 dark:text-dark-text-disabled print:text-slate-300 dark:text-dark-text-disabled" />
                <p className="text-lg font-medium">Document synchronisé automatiquement</p>
                <p className="text-sm text-slate-400 dark:text-dark-text-placeholder print:text-slate-600 dark:text-dark-text-disabled">Consultez ce document complet dans son module d'origine ({selectedFile.originModule}).</p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
