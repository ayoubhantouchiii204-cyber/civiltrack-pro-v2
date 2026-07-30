import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useReactToPrint } from 'react-to-print';
import { DashboardPrint } from '../components/DashboardPrint';
import { useSettings } from '../contexts/SettingsContext';
import { usePhotos } from '../contexts/PhotosContext';
import { calculateRemainingDays } from '../utils/dateUtils';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, CalendarDays, Clock, AlertTriangle, CheckCircle2,
  FileText, Activity, Image as ImageIcon, FolderOpen, PieChart,
  Users, Bell, ListTodo, TrendingUp, Briefcase, Calendar,
  Printer, Download, FileSpreadsheet, File as FileIcon,
  ChevronDown
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { X } from 'lucide-react';


const QuickAccessCard: React.FC<{ link: any, index: number, selectedProjectId: string | number }> = ({ link, index, selectedProjectId }) => {
  const navigate = useNavigate();
  const [isClicked, setIsClicked] = useState(false);

  const handleClick = () => {
    setIsClicked(true);
    // Smooth transition delay
    setTimeout(() => {
      navigate(`/app${link.path}${selectedProjectId ? '?projectId=' + selectedProjectId : ''}`);
    }, 200);
  };

  

  return (
    <div 
      onClick={handleClick}
      className={`relative overflow-hidden flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 dark:border-dark-border ${link.hover} transition-all duration-200 group bg-white dark:bg-dark-card hover:shadow-md cursor-pointer hover:scale-[1.03] ${isClicked ? 'opacity-70 scale-95' : ''}`}
    >
      {isClicked && (
        <span className="absolute inset-0 bg-black/5 dark:bg-white/5 animate-ping opacity-50 rounded-xl"></span>
      )}
      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 bg-slate-50 dark:bg-dark-bg ${link.groupHover} transition-colors duration-300`}>
        <link.icon className={`w-5 h-5 ${link.color} transition-transform duration-300 group-hover:scale-110`} />
      </div>
      <span className="text-xs font-bold text-slate-700 dark:text-dark-text-secondary select-none">{link.name}</span>
    </div>
  );
};

export function Dashboard() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | number>('');
  const [files, setFiles] = useState<any[]>([]);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  const [previewPhoto, setPreviewPhoto] = useState<any>(null);

  useEffect(() => {
    const loadData = () => {
      const p = JSON.parse(localStorage.getItem('civiltrack_projects') || '[]');
      setProjects(p);
      if (p.length > 0) {
        setSelectedProjectId(prev => prev ? prev : p[0].id);
      }
      
      const f = JSON.parse(localStorage.getItem('civiltrack_files') || '[]');
      setFiles(f);
    };

    loadData();

    window.addEventListener('projectsUpdated', loadData);

    return () => window.removeEventListener('projectsUpdated', loadData);
  }, []);

  const project = projects.find(p => String(p.id) === String(selectedProjectId));

  // --- Compute Data ---
  let physicalProgress = 0;
  let financialProgress = 0;
  let tasksInProgress = 0;
  let delayedTasks = 0;
  let openIncidents = 0;
  let latestReportDate = 'Aucun';
  let remainingDays = 0;
  
  const activities: any[] = [];
  const upcomingEvents: any[] = [];
  const criticalAlerts: any[] = [];
  const { photos: globalPhotos } = usePhotos();
  let recentPhotos: any[] = globalPhotos.filter(p => String(p.projectId) === String(selectedProjectId));
  let recentDocuments: any[] = [];

  if (project) {
    const today = new Date().getTime();

    // 1. Progress & Tasks
    if (project.planningTasks && project.planningTasks.length > 0) {
      let totalProg = 0;
      project.planningTasks.forEach((t: any) => {
        const p = Number(t.progress) || 0;
        totalProg += p;
        if (p > 0 && p < 100) tasksInProgress++;
        
        const endDate = new Date(t.endDate || t.end).getTime();
        let isTaskDelayed = p < 100 && endDate < today;
        
        if (isTaskDelayed && project.suspensionDate && !project.resumptionDate) {
           const susTime = new Date(project.suspensionDate).getTime();
           if (endDate >= susTime) {
              isTaskDelayed = false; // Task was supposed to end after suspension started, so it's paused, not delayed.
           }
        }
        
        if (isTaskDelayed) {
          delayedTasks++;
          criticalAlerts.push({
            type: 'delay',
            title: 'Tâche en retard',
            desc: `La tâche "${t.name}" est en retard.`,
            date: t.endDate || t.end,
            icon: Clock,
            color: 'text-orange-500',
            bg: 'bg-orange-50 dark:bg-orange-900/20',
            border: 'border-orange-100 dark:border-orange-800/50'
          });
        }

        if (p < 100 && endDate > today && endDate - today < 7 * 86400000) {
          upcomingEvents.push({
            title: `Fin prévue : ${t.name}`,
            date: t.endDate || t.end,
            days: Math.ceil((endDate - today) / 86400000)
          });
        }
        
        const startDate = new Date(t.startDate || t.start).getTime();
        if (p === 0 && startDate > today && startDate - today < 7 * 86400000) {
          upcomingEvents.push({
            title: `Début prévu : ${t.name}`,
            date: t.startDate || t.start,
            days: Math.ceil((startDate - today) / 86400000)
          });
        }
      });
      physicalProgress = totalProg / project.planningTasks.length;
    } else {
      physicalProgress = project.progress || 0;
    }

    // 2. Financial Progress
    if (project.boqFile && project.boqFile.parsedData) {
      let contractAmt = 0;
      let execAmt = 0;
      project.boqFile.parsedData.forEach((item: any) => {
        const a = parseFloat(String(item.amount || item.total || 0).replace(/[^0-9.-]+/g, '')) || 0;
        const e = parseFloat(String(item.execAmt || 0).replace(/[^0-9.-]+/g, '')) || 0;
        contractAmt += a;
        execAmt += e;
      });
      if (contractAmt > 0) {
        financialProgress = (execAmt / contractAmt) * 100;
      }
    }

    // 3. Daily Reports
    if (project.dailyReports && project.dailyReports.length > 0) {
      const sortedReports = [...project.dailyReports].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      latestReportDate = sortedReports[0].date;
      
      sortedReports.forEach((r: any) => {
        if (r.issues && r.issues.trim() !== '') {
          openIncidents++;
          criticalAlerts.push({
            type: 'incident',
            title: 'Incident signalé',
            desc: r.issues,
            date: r.date,
            icon: AlertTriangle,
            color: 'text-red-500',
            bg: 'bg-red-50 dark:bg-red-900/20',
            border: 'border-red-100 dark:border-red-800/50'
          });
        }
        
        activities.push({
          title: 'Rapport Journalier',
          desc: `Rapport du ${r.date} ajouté.`,
          date: r.date,
          icon: FileText,
          color: 'text-blue-500'
        });
      });
    }

    // 4. Documents
    const projectFiles = files.filter((f: any) => String(f.projectId) === String(project.id));
    recentDocuments = [...projectFiles].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
    
    projectFiles.forEach(f => {
      activities.push({
        title: 'Document importé',
        desc: f.name,
        date: f.date,
        icon: FolderOpen,
        color: 'text-emerald-500'
      });
    });

    // Dates
    const { remainingDays: calcRem, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
    remainingDays = calcRem;
    
    if (isSuspended) {
      criticalAlerts.push({
        type: 'warning',
        title: 'Projet suspendu',
        desc: `Le projet est suspendu (Arrêt depuis ${suspensionDays}j).`,
        date: new Date().toISOString(),
        icon: AlertTriangle,
        color: 'text-orange-500',
        bg: 'bg-orange-50 dark:bg-orange-900/20',
        border: 'border-orange-100 dark:border-orange-800/50'
      });
    } else if (isOverdue) {
      criticalAlerts.push({
        type: 'deadline',
        title: 'Projet en retard',
        desc: `Le projet a dépassé son délai de ${overdueDays} jours.`,
        date: new Date().toISOString(),
        icon: AlertTriangle,
        color: 'text-red-500',
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-100 dark:border-red-800/50'
      });
    } else if (hasStarted && remainingDays > 0 && remainingDays < 30) {
      criticalAlerts.push({
        type: 'deadline',
        title: 'Fin de projet imminente',
        desc: `Le projet se termine dans ${remainingDays} jours.`,
        date: new Date().toISOString(),
        icon: AlertTriangle,
        color: 'text-orange-500',
        bg: 'bg-orange-50 dark:bg-orange-900/20',
        border: 'border-orange-100 dark:border-orange-800/50'
      });
    }
  }

  activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  upcomingEvents.sort((a, b) => a.days - b.days);
  recentPhotos.sort((a, b) => new Date(b.uploadDate || b.date).getTime() - new Date(a.uploadDate || a.date).getTime());

  const topActivities = activities.slice(0, 6);
  const topUpcoming = upcomingEvents.slice(0, 4);
  const topAlerts = criticalAlerts.slice(0, 4);
  const topPhotos = recentPhotos.slice(0, 2);

  const handlePrintFn = useReactToPrint({
    contentRef: printRef,
    documentTitle: project ? `Dashboard_${project.name}` : 'Dashboard',
  });
  
  const handlePrint = () => {
    if (handlePrintFn) handlePrintFn();
  };

  const handleExport = (type: string) => {
    setExportMenuOpen(false);
    if (!project) return;
    
    const dateStr = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    const fileName = `Dashboard_${project.name?.replace(/\s+/g, '_')}_${dateStr}`;
    
    if (type === 'PDF') {
      handlePrint();
    } else if (type === 'Word' || type === 'Excel') {
      const dashboard = document.getElementById('dashboard-content');
      if (!dashboard) return;
      
      const xmlns = type === 'Word' ? "xmlns:w='urn:schemas-microsoft-com:office:word'" : "xmlns:x='urn:schemas-microsoft-com:office:excel'";
      const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' ${xmlns} xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export</title></head><body>`;
      const footer = "</body></html>";
      
      // We clone the node to strip out script tags or non-printable things if necessary,
      // but innerHTML is fine for a quick export.
      const clone = dashboard.cloneNode(true) as HTMLElement;
      const hiddenElements = clone.querySelectorAll('.print\\:hidden');
      hiddenElements.forEach(el => el.remove());
      const sourceHTML = header + clone.innerHTML + footer;
      
      const mimeType = type === 'Word' ? 'application/vnd.ms-word' : 'application/vnd.ms-excel';
      const ext = type === 'Word' ? '.doc' : '.xls';
      const source = `data:${mimeType};charset=utf-8,` + encodeURIComponent(sourceHTML);
      
      const fileDownload = document.createElement("a");
      document.body.appendChild(fileDownload);
      fileDownload.href = source;
      fileDownload.download = fileName + ext;
      fileDownload.click();
      document.body.removeChild(fileDownload);
    }
  };


  const getStakeholderName = (role) => {
    if (project && project.stakeholders && project.stakeholders.length > 0) {
      const s = project.stakeholders.find((s) => s.organizationType === role);
      if (s && s.companyName) return s.companyName;
    }
    return null;
  };

  const displayClient = getStakeholderName("Maître d'Ouvrage") || (project ? project.client : null) || "Non renseignée";
  const displayCompany = getStakeholderName("Entreprise") || (project ? project.company : null) || "Non renseignée";

  const formatMonthYear = (dateString, rawDate) => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const formatDate = (d) => {
      if (isNaN(d.getTime())) return null;
      return months[d.getMonth()] + ' ' + d.getFullYear();
    };
    if (rawDate) {
      const d = new Date(rawDate);
      const formatted = formatDate(d);
      if (formatted) return formatted;
    }
    if (!dateString) return null;
    const parts = dateString.split('/');
    if (parts.length === 3) {
      const d = new Date(parts[2] + '-' + parts[1] + '-' + parts[0]);
      const formatted = formatDate(d);
      if (formatted) return formatted;
    }
    const d = new Date(dateString);
    const formatted = formatDate(d);
    if (formatted) return formatted;
    return null;
  };

  const displayStartDate = project ? formatMonthYear(project.startDate, project.rawStartDate) : 'N/A';
  const displayEndDate = project ? formatMonthYear(project.endDate, null) : 'N/A';
  const displayDelays = (displayStartDate && displayStartDate !== 'N/A' && displayEndDate && displayEndDate !== 'N/A') ? (displayStartDate + ' - ' + displayEndDate) : 'N/A';

  const formatDateTime = (dateString: string) => {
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
  }, [files, projects]);

  if (!projects.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4 p-8">
        <Briefcase className="w-16 h-16 text-slate-300 dark:text-dark-text-disabled mb-2" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary text-center">{t('dashboard.empty_title', 'Aucun projet disponible.')}</h2>
        <p className="text-slate-500 dark:text-dark-text-disabled text-center max-w-md">{t('dashboard.empty_desc', "Veuillez créer un projet afin d'utiliser cette fonctionnalité.")}</p>
        <Link to="/app/projects" className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors mt-4">
          {t('dashboard.create_btn', 'Créer un projet')}
        </Link>
      </div>
    );
  }


  return (
    <div id="dashboard-content" className="space-y-6 pb-12 print:p-0 print:bg-white print:text-black">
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
        {project && (
           <div className="mt-6 flex justify-between text-sm text-slate-900">
              <p><strong>Projet :</strong> {project.name || project.title}</p>
              <p><strong>Contrat N° :</strong> {project.contractNumber || 'Non défini'}</p>
           </div>
        )}
      </div>
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">Tableau de Bord</h1>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 w-full sm:w-auto">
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
      </div>

      {project ? (
        <>
          {/* Project Details Header */}
          <div className="theme-card p-6 border-l-4 border-l-blue-600 dark:border-l-blue-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="col-span-1 md:col-span-3 flex items-center gap-4 border-b border-slate-100 dark:border-dark-border pb-5">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0 overflow-hidden">
                  {(project.image && project.image !== 'https://images.unsplash.com/photo-1541888081628-912b7f300c3b?w=800&auto=format&fit=crop&q=60') ? (
                    <img src={project.image} alt={project.name || project.title} className="w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{project.name || project.title}</h2>
                  <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled mt-0.5">Contrat N°: {project.contractNumber || 'Non défini'}</p>
                </div>
              </div>
              
              <div className="flex flex-col">
                <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Users className="w-3 h-3" /> Maître d'Ouvrage</p>
                <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">{displayClient}</p>
              </div>
              <div className="flex flex-col">
                <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Briefcase className="w-3 h-3" /> Entreprise</p>
                <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">{displayCompany}</p>
              </div>
              <div className="flex flex-col items-start">
                <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><CalendarDays className="w-3 h-3" /> Délais</p>
                <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">
                  {(() => {
                    const { adjustedEndDate } = calculateRemainingDays(project);
                    const ds = project ? formatMonthYear(project.startDate, project.rawStartDate) : 'N/A';
                    const de = adjustedEndDate ? formatMonthYear(adjustedEndDate.toISOString(), null) : (project ? formatMonthYear(project.endDate, null) : 'N/A');
                    return (ds && ds !== 'N/A' && de && de !== 'N/A') ? (ds + ' - ' + de) : 'N/A';
                  })()}
                </p>
                                {(() => {
                  const { remainingDays: rd, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
                  if (!hasStarted) {
                    return <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold mt-1 bg-slate-100 dark:bg-slate-800 inline-block px-1.5 py-0.5 rounded-sm">Projet non démarré</p>;
                  }
                  if (isSuspended) {
                    return <p className="text-[11px] text-orange-600 dark:text-orange-400 font-bold mt-1 bg-orange-50 dark:bg-orange-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet suspendu ({suspensionDays}j)</p>;
                  }
                  if (isOverdue) {
                    return <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mt-1 bg-red-50 dark:bg-red-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet en retard (+{overdueDays} jours)</p>;
                  }
                  return (
                    <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{rd} jours restants</p>
                  );
                })()}
              </div>
            </div>
          </div>

                    {/* Interactive KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* 1. Avancement Physique */}
            <div 
              onClick={() => navigate(`/app/analytics?projectId=${project.id}&focus=physical`)}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mb-3 group-hover:bg-emerald-100 transition-colors">
                <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{physicalProgress.toFixed(1)}%</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.physical', 'Avancement Physique')}</p>
            </div>

            {/* 2. Avancement Financier */}
            <div 
              onClick={() => navigate(`/app/analytics?projectId=${project.id}&focus=financial`)}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mb-3 group-hover:bg-indigo-100 transition-colors">
                <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{financialProgress.toFixed(1)}%</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.financial', 'Avancement Financier')}</p>
            </div>

            {/* 3. Tâches en cours */}
            <div 
              onClick={() => navigate(`/app/schedule?projectId=${project.id}&filter=encours`)}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
                <ListTodo className="w-5 h-5 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{tasksInProgress}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.tasks_running', 'Tâches en cours')}</p>
            </div>

            {/* 4. Tâches en retard */}
            <div 
              onClick={() => navigate(`/app/schedule?projectId=${project.id}&filter=enretard`)}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center mb-3 group-hover:bg-orange-100 transition-colors">
                <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{delayedTasks}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.tasks_delayed', 'Tâches en retard')}</p>
            </div>

            {/* 5. Incidents ouverts */}
            <div 
              onClick={() => {
                if (openIncidents === 0) {
                  alert(t('kpi.no_incidents', 'Aucun incident ouvert.'));
                } else {
                  navigate(`/app/progress?projectId=${project.id}&filter=incidents`);
                }
              }}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-3 group-hover:bg-red-100 transition-colors">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{openIncidents}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.incidents', 'Incidents ouverts')}</p>
            </div>

            {/* 6. Dernier Rapport */}
            <div 
              onClick={() => {
                if (latestReportDate === 'Aucun' || !latestReportDate) {
                  alert(t('kpi.no_reports', 'Aucun rapport disponible.'));
                } else {
                  navigate(`/app/reports?projectId=${project.id}&action=latest`);
                }
              }}
              className="theme-card p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:bg-slate-200 transition-colors">
                <FileText className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-base font-bold text-slate-900 dark:text-dark-text-primary mt-1">{latestReportDate}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mt-1">{t('kpi.latest_report', 'Dernier Rapport')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Access */}
            <div className="theme-card p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary mb-5">{t('quickaccess.title', 'Accès Rapide')}</h3>
              
              {!project ? (
                <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-dark-bg rounded-xl border border-dashed border-slate-200 dark:border-dark-border text-center">
                  <Briefcase className="w-12 h-12 text-slate-300 dark:text-dark-text-disabled mb-4" />
                  <h4 className="text-sm font-bold text-slate-900 dark:text-dark-text-primary mb-2">{t('quickaccess.empty_title', 'Aucun projet disponible.')}</h4>
                  <p className="text-xs text-slate-500 dark:text-dark-text-secondary mb-4 max-w-xs">{t('quickaccess.empty_desc', "Veuillez créer un projet avant d'accéder à cette section.")}</p>
                  <Link to="/app/projects" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors">
                    {t('quickaccess.create_btn', 'Créer un projet')}
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { name: t('quickaccess.boq', 'BPU'), path: '/boq', icon: FileSpreadsheet, color: 'text-emerald-500', hover: 'hover:border-emerald-500', groupHover: 'group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20' },
                    { name: t('quickaccess.schedule', 'Planning'), path: '/schedule', icon: CalendarDays, color: 'text-blue-500', hover: 'hover:border-blue-500', groupHover: 'group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20' },
                    { name: t('quickaccess.reports', 'Rapports'), path: '/reports', icon: FileText, color: 'text-orange-500', hover: 'hover:border-orange-500', groupHover: 'group-hover:bg-orange-50 dark:group-hover:bg-orange-900/20' },
                    { name: t('quickaccess.analytics', 'Analyses'), path: '/analytics', icon: PieChart, color: 'text-purple-500', hover: 'hover:border-purple-500', groupHover: 'group-hover:bg-purple-50 dark:group-hover:bg-purple-900/20' },
                    { name: t('quickaccess.documents', 'Documents'), path: '/files', icon: FolderOpen, color: 'text-slate-500', hover: 'hover:border-slate-500', groupHover: 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50' },
                    { name: t('quickaccess.photos', 'Photos'), path: '/photos', icon: ImageIcon, color: 'text-pink-500', hover: 'hover:border-pink-500', groupHover: 'group-hover:bg-pink-50 dark:group-hover:bg-pink-900/20' },
                    { name: t('quickaccess.network', 'Réseau'), path: '/stakeholders', icon: Users, color: 'text-cyan-500', hover: 'hover:border-cyan-500', groupHover: 'group-hover:bg-cyan-50 dark:group-hover:bg-cyan-900/20' },
                    { name: t('quickaccess.projects', 'Projets'), path: '/projects', icon: Briefcase, color: 'text-indigo-500', hover: 'hover:border-indigo-500', groupHover: 'group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/20' }
                  ].map((link, i) => (
                    <QuickAccessCard key={i} link={link} index={i} selectedProjectId={selectedProjectId} />
                  ))}
                </div>
              )}
            </div>


            <div className="flex flex-col gap-6">
              {/* Recent Photos */}
              <div className="theme-card p-6 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary">{t('dashboard.recent_photos', 'Photos Récentes')}</h3>
                  <Link to="/app/photos" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">{t('dashboard.see_all', 'Voir tout')}</Link>
                </div>
                {topPhotos.length > 0 ? (
                  <div className={`grid gap-4 ${topPhotos.length === 1 ? 'grid-cols-1 max-w-sm mx-auto' : 'grid-cols-2'}`}>
                    {topPhotos.map((photo, i) => (
                      <div 
                        key={i} 
                        className="relative aspect-video rounded-xl overflow-hidden group cursor-pointer border border-slate-100 dark:border-dark-border shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300" 
                        onClick={() => navigate(`/app/photos?projectId=${project.id}&photoId=${photo.id}`)}
                      >
                        <img src={photo.url || photo.data || undefined} alt={photo.caption || photo.name || photo.desc} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-100 flex flex-col justify-end p-3">
                          <p className="text-[10px] text-blue-300 font-bold mb-0.5">{photo.projectName} • {new Date(photo.date).toLocaleDateString('fr-FR')}</p>
                          <p className="text-[11px] font-medium text-white line-clamp-2 leading-tight">{photo.caption || photo.name || photo.desc || 'Photo de chantier'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 rounded-xl border border-dashed border-slate-200 dark:border-dark-border text-center">
                    <span className="text-3xl mb-2">📷</span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-dark-text-primary mb-1">{t('dashboard.no_recent_photos_title', 'Aucune photo récente')}</h4>
                    <p className="text-xs text-slate-500 dark:text-dark-text-disabled max-w-[200px]">{t('dashboard.no_recent_photos_desc', 'Les photos ajoutées dans les rapports journaliers apparaîtront ici.')}</p>
                  </div>
                )}
              </div>

              {/* Recent Documents */}
              <div className="theme-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary">Derniers Documents</h3>
                  <Link to="/app/files" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Voir tout</Link>
                </div>
                <div className="space-y-3">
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
                </div>
              </div>
            </div>
          </div>
        </>
) : null}
      <div style={{ display: "none" }}>
        <DashboardPrint
          ref={printRef}
          project={project}
          data={{ physicalProgress, financialProgress, tasksInProgress, delayedTasks, openIncidents, latestReportDate, remainingDays, topActivities, topUpcoming, topAlerts, topPhotos, recentDocuments }}
        />
      </div>
    </div>
  );
}
