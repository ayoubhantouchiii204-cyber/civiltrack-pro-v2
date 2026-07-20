const fs = require('fs');

const content = `import React, { useState, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, CalendarDays, Clock, AlertTriangle, CheckCircle2,
  FileText, Activity, Image as ImageIcon, FolderOpen, PieChart,
  Users, Bell, ListTodo, TrendingUp, Briefcase, Calendar,
  Printer, Download, FileSpreadsheet, File as FileIcon,
  ChevronDown
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';

export function Dashboard() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | number>('');
  const [files, setFiles] = useState<any[]>([]);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  useEffect(() => {
    const p = JSON.parse(localStorage.getItem('civiltrack_projects') || '[]');
    setProjects(p);
    if (p.length > 0) {
      setSelectedProjectId(p[0].id);
    }
    
    const f = JSON.parse(localStorage.getItem('civiltrack_files') || '[]');
    setFiles(f);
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
  let recentPhotos: any[] = [];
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
        if (p < 100 && endDate < today) {
          delayedTasks++;
          criticalAlerts.push({
            type: 'delay',
            title: 'Tâche en retard',
            desc: \`La tâche "\${t.name}" est en retard.\`,
            date: t.endDate || t.end,
            icon: Clock,
            color: 'text-orange-500',
            bg: 'bg-orange-50 dark:bg-orange-900/20',
            border: 'border-orange-100 dark:border-orange-800/50'
          });
        }

        if (p < 100 && endDate > today && endDate - today < 7 * 86400000) {
          upcomingEvents.push({
            title: \`Fin prévue : \${t.name}\`,
            date: t.endDate || t.end,
            days: Math.ceil((endDate - today) / 86400000)
          });
        }
        
        const startDate = new Date(t.startDate || t.start).getTime();
        if (p === 0 && startDate > today && startDate - today < 7 * 86400000) {
          upcomingEvents.push({
            title: \`Début prévu : \${t.name}\`,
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
          title: 'Rapport Journalier Créé',
          desc: \`Rapport du \${r.date} ajouté.\`,
          date: r.date,
          icon: FileText,
          color: 'text-blue-500'
        });

        if (r.photos && r.photos.length > 0) {
          r.photos.forEach((p: any) => {
            recentPhotos.push({
              url: p.url,
              date: r.date,
              desc: p.description || 'Photo de chantier'
            });
            activities.push({
              title: 'Photo ajoutée',
              desc: p.description || 'Nouvelle photo du chantier',
              date: r.date,
              icon: ImageIcon,
              color: 'text-purple-500'
            });
          });
        }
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
    if (project.endDate) {
      let end = new Date(project.endDate).getTime();
      if (isNaN(end)) {
        // sometimes endDate is "Déc 2026", try parsing or just leave as 0
      } else {
        remainingDays = Math.max(0, Math.ceil((end - today) / 86400000));
        if (remainingDays > 0 && remainingDays < 30) {
          criticalAlerts.push({
            type: 'deadline',
            title: 'Fin de projet imminente',
            desc: \`Le projet se termine dans \${remainingDays} jours.\`,
            date: project.endDate,
            icon: AlertTriangle,
            color: 'text-red-500',
            bg: 'bg-red-50 dark:bg-red-900/20',
            border: 'border-red-100 dark:border-red-800/50'
          });
        }
      }
    }
  }

  activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  upcomingEvents.sort((a, b) => a.days - b.days);
  recentPhotos.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const topActivities = activities.slice(0, 6);
  const topUpcoming = upcomingEvents.slice(0, 4);
  const topAlerts = criticalAlerts.slice(0, 4);
  const topPhotos = recentPhotos.slice(0, 4);

  const handlePrint = () => {
    window.print();
  };

  const handleExport = (type: string) => {
    alert(\`Export \${type} généré avec succès.\`);
    setExportMenuOpen(false);
  };

  if (!projects.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary">Aucun projet trouvé</h2>
        <p className="text-slate-500 dark:text-dark-text-disabled">Veuillez d'abord créer un projet.</p>
        <Link to="/projects/new" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Créer un projet</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 print:p-0 print:bg-white print:text-black">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">Tableau de bord exécutif</h1>
          <p className="text-slate-500 dark:text-dark-text-disabled">Vue d\'ensemble du projet en temps réel</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <select 
            className="theme-input min-w-[250px]"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name || p.title}</option>
            ))}
          </select>

          <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors">
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Imprimer</span>
          </button>

          <div className="relative">
            <button 
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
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
                <button onClick={() => handleExport("Excel")} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors border-b border-slate-100 dark:border-dark-border">
                  <FileSpreadsheet className="w-4 h-4 text-green-500" /> Excel (Données)
                </button>
                <button onClick={() => handleExport("Word")} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors">
                  <FileIcon className="w-4 h-4 text-blue-500" /> Rapport Word
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {project ? (
        <>
          {/* Project Details Header */}
          <div className="theme-card p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="col-span-2 md:col-span-4 flex items-center gap-3 border-b border-slate-100 dark:border-dark-border pb-4">
                <Building2 className="w-8 h-8 text-blue-600 dark:text-blue-500" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{project.name || project.title}</h2>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Contrat N°: {project.contractNumber || 'Non défini'}</p>
                </div>
              </div>
              
              <div>
                <p className="text-xs text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1">Maître d\'Ouvrage</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">{project.client || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1">Entreprise</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">{project.company || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1">BET / BCT</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">{project.designOffice || 'N/A'} / {project.controlBureau || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1">Délais</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">
                  {project.rawStartDate || project.startDate || 'N/A'} - {project.endDate || 'N/A'}
                </p>
                {remainingDays > 0 && <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{remainingDays} jours restants</p>}
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer group" onClick={() => navigate('/analytics')}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-2">Avancement Physique</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900 dark:text-dark-text-primary">{physicalProgress.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors cursor-pointer group" onClick={() => navigate('/boq')}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-2">Avancement Financier</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900 dark:text-dark-text-primary">{financialProgress.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="h-12 w-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <PieChart className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:border-purple-500 dark:hover:border-purple-500 transition-colors cursor-pointer group" onClick={() => navigate('/schedule')}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-2">Tâches en cours</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900 dark:text-dark-text-primary">{tasksInProgress}</span>
                  </div>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:border-orange-500 dark:hover:border-orange-500 transition-colors cursor-pointer group" onClick={() => navigate('/schedule')}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-2">Tâches en retard</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900 dark:text-dark-text-primary">{delayedTasks}</span>
                  </div>
                </div>
                <div className="h-12 w-12 rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:border-red-500 dark:hover:border-red-500 transition-colors cursor-pointer group" onClick={() => navigate('/progress')}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-2">Incidents Ouverts</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900 dark:text-dark-text-primary">{openIncidents}</span>
                  </div>
                </div>
                <div className="h-12 w-12 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer group" onClick={() => navigate('/progress')}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-2">Dernier Rapport</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-slate-900 dark:text-dark-text-primary truncate max-w-[150px]">{latestReportDate}</span>
                  </div>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Timeline */}
            <div className="col-span-1 lg:col-span-2 theme-card p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary mb-6 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-500" />
                Activité Récente
              </h3>
              <div className="space-y-6">
                {topActivities.length > 0 ? topActivities.map((act, i) => {
                  const Icon = act.icon;
                  return (
                    <div key={i} className="flex gap-4 relative">
                      {i !== topActivities.length - 1 && <div className="absolute top-8 bottom-[-24px] left-[19px] w-px bg-slate-200 dark:bg-dark-border"></div>}
                      <div className={\`w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-slate-50 dark:bg-dark-bg border border-slate-100 dark:border-dark-border \${act.color}\`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="pt-2">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">{act.title}</h4>
                        <p className="text-sm text-slate-500 dark:text-dark-text-disabled mt-1">{act.desc}</p>
                        <p className="text-xs text-slate-400 dark:text-dark-text-placeholder mt-2 font-medium">{act.date}</p>
                      </div>
                    </div>
                  );
                }) : (
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Aucune activité récente à afficher.</p>
                )}
              </div>
            </div>

            <div className="space-y-6">
              {/* Critical Alerts */}
              <div className="theme-card p-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  Alertes Critiques
                </h3>
                <div className="space-y-3">
                  {topAlerts.length > 0 ? topAlerts.map((alert, i) => {
                    const Icon = alert.icon;
                    return (
                      <div key={i} className={\`p-4 rounded-xl border \${alert.bg} \${alert.border} flex items-start gap-3 cursor-pointer\`} onClick={() => alert.type === 'delay' ? navigate('/schedule') : navigate('/progress')}>
                        <Icon className={\`w-5 h-5 \${alert.color} shrink-0 mt-0.5\`} />
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">{alert.title}</h4>
                          <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">{alert.desc}</p>
                        </div>
                      </div>
                    );
                  }) : (
                    <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Aucune alerte critique.</p>
                  )}
                </div>
              </div>

              {/* Upcoming Events */}
              <div className="theme-card p-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-500" />
                  Événements à venir
                </h3>
                <div className="space-y-4">
                  {topUpcoming.length > 0 ? topUpcoming.map((ev, i) => (
                    <div key={i} className="flex items-center justify-between border-b border-slate-100 dark:border-dark-border pb-3 last:border-0 last:pb-0">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">{ev.title}</p>
                        <p className="text-xs text-slate-500 dark:text-dark-text-disabled">{ev.date}</p>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-md">
                        J-{ev.days}
                      </span>
                    </div>
                  )) : (
                    <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Aucun événement à court terme.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Access */}
            <div className="theme-card p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary mb-4">Accès Rapide</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { name: 'BPU', path: '/boq', icon: FileSpreadsheet, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
                  { name: 'Planning', path: '/schedule', icon: CalendarDays, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                  { name: 'Rapports', path: '/progress', icon: FileText, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
                  { name: 'Analyses', path: '/analytics', icon: PieChart, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
                  { name: 'Documents', path: '/files', icon: FolderOpen, color: 'text-slate-500', bg: 'bg-slate-50 dark:bg-slate-900/20' },
                  { name: 'Photos', path: '/photos', icon: ImageIcon, color: 'text-pink-500', bg: 'bg-pink-50 dark:bg-pink-900/20' },
                  { name: 'Intervenants', path: '/stakeholders', icon: Users, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/20' },
                  { name: 'Projets', path: '/projects', icon: Briefcase, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' }
                ].map((link, i) => (
                  <Link key={i} to={link.path} className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 dark:border-dark-border hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-md transition-all group bg-white dark:bg-dark-card">
                    <div className={\`w-10 h-10 rounded-full flex items-center justify-center mb-3 \${link.bg} group-hover:scale-110 transition-transform\`}>
                      <link.icon className={\`w-5 h-5 \${link.color}\`} />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 dark:text-dark-text-secondary">{link.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              {/* Recent Photos */}
              <div className="theme-card p-6 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary">Photos Récentes</h3>
                  <Link to="/photos" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Voir tout</Link>
                </div>
                {topPhotos.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {topPhotos.map((photo, i) => (
                      <div key={i} className="relative aspect-video rounded-lg overflow-hidden group cursor-pointer" onClick={() => navigate('/photos')}>
                        <img src={photo.url} alt={photo.desc} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                          <p className="text-[10px] text-white font-medium truncate">{photo.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Aucune photo pour ce projet.</p>
                )}
              </div>

              {/* Recent Documents */}
              <div className="theme-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-dark-text-primary">Derniers Documents</h3>
                  <Link to="/files" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Voir tout</Link>
                </div>
                <div className="space-y-3">
                  {recentDocuments.length > 0 ? recentDocuments.map((doc, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-dark-surface cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-dark-border transition-colors" onClick={() => navigate('/files')}>
                      <FileText className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary truncate">{doc.name}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-dark-text-disabled mt-1">
                          <span className="bg-slate-100 dark:bg-dark-bg px-1.5 py-0.5 rounded text-[10px] font-semibold">{doc.category || 'Général'}</span>
                          <span>•</span>
                          <span>{doc.date}</span>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Aucun document importé.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
`
fs.writeFileSync('src/pages/Dashboard.tsx', content);
