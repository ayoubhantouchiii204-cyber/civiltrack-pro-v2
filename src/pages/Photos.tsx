import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useEffect, useMemo } from 'react';
import { useAnalyticsData, PeriodType } from '../hooks/useAnalyticsData';
import { usePhotos } from '../contexts/PhotosContext';
import { BRANDING } from '../config/branding';
import { 
  Filter, Download, Search, ZoomIn, ZoomOut, RotateCw, 
  ChevronLeft, ChevronRight, X, Printer, Image as ImageIcon, 
  Calendar, Maximize, FileText, ChevronDown
} from 'lucide-react';
import { exportToWord } from '../utils/exportWord';
import { format } from 'date-fns';

export function Photos() {
  const { t } = useSettings();
  const [selectedProject, setSelectedProject] = useState<number | 'all'>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('month');
  
  const [projects, setProjects] = useState<any[]>([]);
  useEffect(() => {
    const loadProjects = () => {
      const raw = localStorage.getItem('civiltrack_projects');
      if (raw) setProjects(JSON.parse(raw));
    };
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, []);

  const { data, isLoading } = useAnalyticsData(selectedProject, selectedPeriod);
  const { photos: globalPhotos } = usePhotos();

  // Search and Sort
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<'date' | 'upload' | 'reportNumber'>('date');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Viewer State
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // We need to group photos by report ID.
  const processedPhotos = useMemo(() => {
    let filtered = globalPhotos;
    
    // Filter by project
    if (selectedProject !== 'all') {
      filtered = filtered.filter(p => String(p.projectId) === String(selectedProject));
    }
    
    // Filter by period
    const now = new Date();
    filtered = filtered.filter(p => {
      if (!p.date) return true;
      const pDate = new Date(p.date);
      if (selectedPeriod === 'today') {
        return pDate.toDateString() === now.toDateString();
      }
      if (selectedPeriod === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return pDate >= weekAgo;
      }
      if (selectedPeriod === 'month') {
        return pDate.getMonth() === now.getMonth() && pDate.getFullYear() === now.getFullYear();
      }
      if (selectedPeriod === 'year') {
        return pDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
    
    filtered = filtered.filter((p: any) => {
       const searchStr = searchTerm.toLowerCase();
       const captionMatch = p.caption?.toLowerCase().includes(searchStr) || p.name?.toLowerCase().includes(searchStr);
       const reportMatch = p.reportId?.toLowerCase().includes(searchStr);
       const dateMatch = p.date?.includes(searchStr);
       return captionMatch || reportMatch || dateMatch;
    });

    // Sort
    filtered.sort((a: any, b: any) => {
      let valA, valB;
      if (sortField === 'date') {
        valA = new Date(a.date).getTime();
        valB = new Date(b.date).getTime();
      } else if (sortField === 'upload') {
        // Since we don't have exact upload date, we use the photo ID or date
        valA = a.id;
        valB = b.id;
      } else {
        valA = a.reportId;
        valB = b.reportId;
      }
      
      if (valA < valB) return sortOrder === 'desc' ? 1 : -1;
      if (valA > valB) return sortOrder === 'desc' ? -1 : 1;
      return 0;
    });

    return filtered;
  }, [globalPhotos, selectedProject, selectedPeriod, searchTerm, sortField, sortOrder]);

  const reportsMap = useMemo(() => {
    const map = new Map<string, any[]>();
    processedPhotos.forEach((p: any) => {
      const key = `${p.reportId}::${p.date}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    });
    return Array.from(map.entries()).map(([key, photos]) => {
      const [reportId, date] = key.split('::');
      return { reportId, date, photos };
    });
  }, [processedPhotos]);

  // When viewing, we want a flat list of photos for next/prev
  const flatPhotosList = useMemo(() => {
    return reportsMap.flatMap(r => r.photos);
  }, [reportsMap]);


  const downloadImage = (photo: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = photo.data || photo.url;
    link.download = photo.name || photo.caption || `photo-${photo.reportId}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintAll = () => {
    window.print();
  };

  const handleIsolatedPrint = (id: string) => {
    document.body.classList.add('print-isolated');
    const el = document.getElementById(id);
    if (el) el.classList.add('isolated-target');
    
    const header = document.getElementById('global-print-header');
    if (header) header.classList.add('isolated-target');

    setTimeout(() => {
      try {
        window.print();
      } catch (err) {
        console.error("Print failed", err);
      }
    }, 100);

    const cleanup = () => {
      document.body.classList.remove('print-isolated');
      if (el) el.classList.remove('isolated-target');
      if (header) header.classList.remove('isolated-target');
      window.removeEventListener('afterprint', cleanup);
      window.removeEventListener('focus', cleanup);
      window.removeEventListener('mousemove', cleanup);
    };

    window.addEventListener('afterprint', cleanup);
    window.addEventListener('focus', cleanup);
    window.addEventListener('mousemove', cleanup);
  };
  
  const handleExportWord = async () => {
    await exportToWord("photos-content", `Photos_Report_${new Date().toISOString().slice(0, 10)}.doc`);
    setShowExportMenu(false);
  };

  // Viewer controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedPhotoIndex === null) return;
      if (e.key === 'Escape') {
         if (isFullscreen) {
            document.exitFullscreen().catch(err => console.error(err));
            setIsFullscreen(false);
         } else {
            setSelectedPhotoIndex(null);
         }
      }
      if (e.key === 'ArrowRight') {
         setSelectedPhotoIndex(prev => prev! < flatPhotosList.length - 1 ? prev! + 1 : prev);
         setZoom(1); setRotation(0);
      }
      if (e.key === 'ArrowLeft') {
         setSelectedPhotoIndex(prev => prev! > 0 ? prev! - 1 : prev);
         setZoom(1); setRotation(0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPhotoIndex, flatPhotosList, isFullscreen]);

  const handleWheel = (e: React.WheelEvent) => {
     if (selectedPhotoIndex !== null) {
       // Only zoom if ctrl/cmd is pressed or just scroll wheel? Let's just do it directly.
       if (e.deltaY < 0) {
           setZoom(prev => Math.min(prev + 0.1, 5));
       } else {
           setZoom(prev => Math.max(0.5, prev - 0.1));
       }
     }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
        });
        setIsFullscreen(true);
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
        setIsFullscreen(false);
    }
  };

  const currentProjectName = selectedProject === 'all' 
    ? 'Tous les Projets' 
    : projects.find(p => p.id === selectedProject)?.name || 'Projet Inconnu';

  const currentContractNumber = selectedProject === 'all'
    ? 'Multi-Contrats'
    : projects.find(p => p.id === selectedProject)?.contractNumber || 'N/A';

  const periodLabel = selectedPeriod === 'today' ? "Aujourd'hui" : 
                      selectedPeriod === 'week' ? "Cette Semaine" : 
                      selectedPeriod === 'month' ? "Ce Mois" : "Cette Année";

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 break-inside-avoid print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{t('nav.photos')}</h1>
          <p className="text-slate-500 dark:text-dark-text-disabled text-sm mt-1">Photos extraites automatiquement des rapports journaliers.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-1 ">
            <Filter className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder ml-2" />
            <select 
              value={selectedProject} 
              onChange={(e) => setSelectedProject(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 dark:text-dark-text-secondary py-1.5 cursor-pointer outline-none"
            >
              <option value="all">Tous les Projets</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-1 ">
            <Calendar className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder ml-2" />
            <select 
              value={selectedPeriod} 
              onChange={(e) => setSelectedPeriod(e.target.value as PeriodType)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 dark:text-dark-text-secondary py-1.5 cursor-pointer outline-none"
            >
              <option value="today">Aujourd'hui</option>
              <option value="week">Cette Semaine</option>
              <option value="month">Ce Mois</option>
              <option value="year">Cette Année</option>
            </select>
          </div>

          <div className="w-px h-8 bg-slate-200 dark:bg-dark-border mx-1 hidden md:block"></div>

          <button onClick={handlePrintAll} className="p-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-disabled rounded-lg hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors " title="Imprimer Tout / PDF">
            <Printer className="w-5 h-5" />
          </button>
          
          <div className="relative">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 bg-blue-600 text-white dark:text-dark-text-primary px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors "
            >
              <Download className="w-4 h-4" />
              <span>Exporter</span>
              <ChevronDown className="w-4 h-4 ml-1" />
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 theme-dialog border-[1.5px] border-slate-100 dark:border-dark-border overflow-hidden z-50">
                <button 
                  onClick={handlePrintAll}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors text-left"
                >
                  <FileText className="w-4 h-4 text-red-500" /> Format PDF
                </button>
                <button 
                  onClick={handleExportWord}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors text-left border-t border-slate-100 dark:border-dark-border"
                >
                  <FileText className="w-4 h-4 text-blue-500" /> Format Word (.docx)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-dark-card p-4 rounded-xl border-[1.5px] border-slate-200 dark:border-dark-border  print:hidden">
         <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
            <input 
              type="text" 
              placeholder="Rechercher par rapport, date, légende..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
         </div>
         <div className="flex items-center gap-3 w-full md:w-auto">
             <span className="text-sm text-slate-500 dark:text-dark-text-disabled font-medium whitespace-nowrap">Trier par:</span>
             <select 
                value={sortField}
                onChange={(e) => setSortField(e.target.value as any)}
                className="bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border text-sm font-medium rounded-lg px-3 py-2 text-slate-700 dark:text-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-blue-500"
             >
                <option value="date">Date du Rapport</option>
                <option value="upload">Date d'Upload</option>
                <option value="reportNumber">Numéro du Rapport</option>
             </select>
             <button 
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                className="p-2 bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg text-slate-600 dark:text-dark-text-disabled hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface"
                title={sortOrder === 'asc' ? "Ordre Croissant" : "Ordre Décroissant"}
             >
                <Filter className={`w-4 h-4 transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
             </button>
         </div>
      </div>

      <div id="photos-content" className="bg-transparent">
        {/* Global Print Header */}
        <div id="global-print-header" className="hidden print:block mb-8 border-b-2 border-slate-800 dark:border-dark-border pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                CT
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{BRANDING.appName}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-dark-text-primary uppercase tracking-tight">Galerie de Photos</h1>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 dark:text-dark-text-disabled font-medium mt-6">
            <div className="space-y-1">
                <p><span className="text-slate-400 dark:text-dark-text-placeholder">Projet:</span> <span className="text-slate-900 dark:text-dark-text-primary">{currentProjectName}</span></p>
                <p><span className="text-slate-400 dark:text-dark-text-placeholder">N° Contrat:</span> <span className="text-slate-900 dark:text-dark-text-primary">{currentContractNumber}</span></p>
            </div>
            <div className="space-y-1 text-right">
              <p><span className="text-slate-400 dark:text-dark-text-placeholder">Période:</span> <span className="text-slate-900 dark:text-dark-text-primary">{periodLabel}</span></p>
              <p><span className="text-slate-400 dark:text-dark-text-placeholder">Imprimé le:</span> <span className="text-slate-900 dark:text-dark-text-primary">{new Date().toLocaleDateString('fr-FR')}</span></p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-dark-text-disabled print:hidden">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p>Chargement des photos...</p>
          </div>
        ) : reportsMap.length === 0 ? (
          <div className="theme-card p-12 text-center flex flex-col items-center justify-center">
             <div className="w-16 h-16 bg-slate-50 dark:bg-dark-bg rounded-full flex items-center justify-center mb-4">
                <ImageIcon className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder" />
             </div>
             <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Aucune photo disponible</h3>
             <p className="text-slate-500 dark:text-dark-text-disabled max-w-md mx-auto text-sm">
               Il n'y a aucune photo pour la période et le projet sélectionnés. Les photos sont extraites automatiquement des rapports journaliers.
             </p>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in">
            {reportsMap.map((report, idx) => (
              <section key={`${report.reportId}-${idx}`} id={`report-group-${report.reportId}`} className="bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-xl overflow-hidden  break-inside-avoid print:shadow-none print:border-none print:mb-8 print:break-inside-avoid">
                <div className="bg-slate-50 dark:bg-dark-bg border-b border-slate-200 dark:border-dark-border px-6 py-4 flex items-center justify-between print:bg-transparent print:border-b-2 print:border-slate-800 dark:border-dark-border print:px-0">
                   <div>
                     <h2 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary">Rapport Journalier N° {report.reportId}</h2>
                     <p className="text-sm text-slate-500 dark:text-dark-text-disabled font-medium">Date: {new Date(report.date).toLocaleDateString('fr-FR')}</p>
                   </div>
                   <button onClick={() => handleIsolatedPrint(`report-group-${report.reportId}`)} className="p-2 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg print:hidden" title="Imprimer le rapport">
                     <Printer className="w-4 h-4" />
                   </button>
                </div>
                
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 print:grid-cols-2 print:gap-4">
                   {report.photos.map((photo: any, i: number) => {
                      const globalIndex = flatPhotosList.findIndex(p => p === photo);
                      return (
                      <div 
                         key={i} 
                         className="group flex flex-col bg-white dark:bg-dark-surface border-[1.5px] border-slate-100 dark:border-dark-border rounded-xl overflow-hidden  transition-all cursor-pointer print:shadow-none print:border-slate-200 dark:border-dark-border print:break-inside-avoid"
                         onClick={() => setSelectedPhotoIndex(globalIndex)}
                      >
                         <div className="aspect-[4/3] relative overflow-hidden bg-slate-100 dark:bg-dark-surface">
                            <img 
                              src={photo.data || photo.url || undefined} 
                              alt={photo.name || photo.caption || 'Photo'} 
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4 print:hidden">
                               <button 
                                 onClick={(e) => downloadImage(photo, e)}
                                 className="p-2 bg-white/20 hover:bg-white dark:bg-dark-surface text-white hover:text-slate-900 dark:hover:text-dark-text-primary rounded-lg backdrop-blur-sm transition-colors ml-auto"
                                 title="Télécharger"
                               >
                                 <Download className="w-4 h-4" />
                               </button>
                            </div>
                         </div>
                         <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                               <p className="text-sm font-bold text-slate-900 dark:text-dark-text-primary line-clamp-2" title={photo.caption || photo.name || 'Sans titre'}>
                                  {photo.caption || photo.name || 'Photo du chantier'}
                               </p>
                               <div className="text-xs text-slate-500 dark:text-dark-text-disabled mt-2 space-y-1">
                                  <p>Rapport: {report.reportId}</p>
                                  <p>Uploadé le: {new Date(photo.date).toLocaleDateString('fr-FR')}</p>
                                  {photo.uploadedBy && <p>Par: {photo.uploadedBy}</p>}
                               </div>
                            </div>
                         </div>
                      </div>
                   )})}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Photo Viewer */}
      {selectedPhotoIndex !== null && flatPhotosList[selectedPhotoIndex] && (
        <>
          <div id={`photo-preview-print-${selectedPhotoIndex}`} className="hidden print:block isolated-target">
         <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary mb-2">{flatPhotosList[selectedPhotoIndex].caption || flatPhotosList[selectedPhotoIndex].name || 'Photo du chantier'}</h2>
            <p className="text-slate-600 dark:text-dark-text-disabled">Projet: {flatPhotosList[selectedPhotoIndex].projectName || currentProjectName} | Rapport N°: {flatPhotosList[selectedPhotoIndex].reportId}</p>
         </div>
         <img 
           src={flatPhotosList[selectedPhotoIndex].data || flatPhotosList[selectedPhotoIndex].url || undefined}
           alt="Print"
           className="max-w-full max-h-[800px] mx-auto border-[1.5px] border-slate-200 dark:border-dark-border rounded-xl"
         />
         <div className="mt-8 text-sm text-slate-500 dark:text-dark-text-disabled text-center border-t border-slate-200 dark:border-dark-border pt-4">
            Imprimé via {BRANDING.appName} le {new Date().toLocaleDateString('fr-FR')}
         </div>
     </div>
     <div className="fixed inset-0 bg-slate-950/95 dark:bg-dark-bg/95 backdrop-blur-sm z-[100] flex print:hidden" onClick={() => setSelectedPhotoIndex(null)}>
          {/* Main Viewer Area */}
          <div className="flex-1 flex flex-col relative" onClick={(e) => e.stopPropagation()} onWheel={handleWheel}>
             {/* Toolbar */}
             <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10 bg-gradient-to-b from-slate-900/80 to-transparent">
                <div className="text-white font-medium drop-">
                   Photo {selectedPhotoIndex + 1} sur {flatPhotosList.length}
                </div>
                <div className="flex items-center gap-2">
                   <button onClick={() => setZoom(z => Math.min(z + 0.2, 5))} className="p-2 bg-slate-800/50 dark:bg-dark-bg/80 hover:bg-slate-700 dark:hover:bg-dark-border text-white rounded-lg transition-colors backdrop-blur-sm"><ZoomIn className="w-5 h-5"/></button>
                   <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))} className="p-2 bg-slate-800/50 dark:bg-dark-bg/80 hover:bg-slate-700 dark:hover:bg-dark-border text-white rounded-lg transition-colors backdrop-blur-sm"><ZoomOut className="w-5 h-5"/></button>
                   <button onClick={() => setRotation(r => r + 90)} className="p-2 bg-slate-800/50 dark:bg-dark-bg/80 hover:bg-slate-700 dark:hover:bg-dark-border text-white rounded-lg transition-colors backdrop-blur-sm"><RotateCw className="w-5 h-5"/></button>
                   <button onClick={toggleFullscreen} className="p-2 bg-slate-800/50 dark:bg-dark-bg/80 hover:bg-slate-700 dark:hover:bg-dark-border text-white rounded-lg transition-colors backdrop-blur-sm hidden sm:block"><Maximize className="w-5 h-5"/></button>
                   <button onClick={(e) => downloadImage(flatPhotosList[selectedPhotoIndex], e)} className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-lg"><Download className="w-5 h-5"/></button>
                   <button onClick={() => setSelectedPhotoIndex(null)} className="p-2 bg-slate-800/50 dark:bg-dark-bg/80 hover:bg-slate-700 dark:hover:bg-dark-border text-white rounded-lg transition-colors backdrop-blur-sm ml-2"><X className="w-6 h-6"/></button>
                </div>
             </div>

             {/* Image Container */}
             <div className="flex-1 flex items-center justify-center overflow-hidden relative cursor-grab active:cursor-grabbing">
                <img 
                   src={flatPhotosList[selectedPhotoIndex].data || flatPhotosList[selectedPhotoIndex].url || undefined}
                   alt="Preview"
                   className="max-w-full max-h-full object-contain ease-out"
                   style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }}
                   onDoubleClick={() => { setZoom(1); setRotation(0); }}
                />
             </div>

             {/* Navigation Arrows */}
             <button 
                onClick={(e) => { e.stopPropagation(); setSelectedPhotoIndex(prev => prev! > 0 ? prev! - 1 : prev); setZoom(1); setRotation(0); }}
                disabled={selectedPhotoIndex === 0}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-slate-900/50 dark:bg-dark-bg/80 hover:bg-slate-800 dark:hover:bg-dark-border dark:bg-dark-secondary text-white rounded-full backdrop-blur-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all"
             >
                <ChevronLeft className="w-8 h-8" />
             </button>
             <button 
                onClick={(e) => { e.stopPropagation(); setSelectedPhotoIndex(prev => prev! < flatPhotosList.length - 1 ? prev! + 1 : prev); setZoom(1); setRotation(0); }}
                disabled={selectedPhotoIndex === flatPhotosList.length - 1}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-slate-900/50 dark:bg-dark-bg/80 hover:bg-slate-800 dark:hover:bg-dark-border dark:bg-dark-secondary text-white rounded-full backdrop-blur-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all"
             >
                <ChevronRight className="w-8 h-8" />
             </button>
          </div>

          {/* Info Sidebar */}
          <div className="w-80 bg-white dark:bg-dark-surface h-full flex flex-col shadow-2xl z-20" onClick={(e) => e.stopPropagation()}>
             <div className="p-6 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-dark-text-primary">Détails de la Photo</h3>
             </div>
             <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                   <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium uppercase tracking-wider mb-1">Description</p>
                   <p className="text-slate-900 dark:text-dark-text-primary font-medium">{flatPhotosList[selectedPhotoIndex].caption || flatPhotosList[selectedPhotoIndex].name || 'Aucune description fournie.'}</p>
                </div>
                
                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-dark-border">
                   <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium mb-1">Projet</p>
                      <p className="text-sm text-slate-900 dark:text-dark-text-primary font-semibold">{flatPhotosList[selectedPhotoIndex].projectName || currentProjectName}</p>
                   </div>
                   <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium mb-1">Numéro de Contrat</p>
                      <p className="text-sm text-slate-900 dark:text-dark-text-primary">{currentContractNumber}</p>
                   </div>
                   <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium mb-1">Rapport Journalier</p>
                      <p className="text-sm text-blue-600 dark:text-blue-500 font-medium">N° {flatPhotosList[selectedPhotoIndex].reportId}</p>
                   </div>
                   <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium mb-1">Date du Rapport</p>
                      <p className="text-sm text-slate-900 dark:text-dark-text-primary">{new Date(flatPhotosList[selectedPhotoIndex].date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                   </div>
                   <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium mb-1">Date d'Upload</p>
                      <p className="text-sm text-slate-900 dark:text-dark-text-primary">{new Date(flatPhotosList[selectedPhotoIndex].date).toLocaleDateString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>
                   </div>
                   {flatPhotosList[selectedPhotoIndex].uploadedBy && (
                   <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium mb-1">Photographe / Uploadé par</p>
                      <div className="text-sm text-slate-900 dark:text-dark-text-primary flex items-center gap-2">
                         <div className="w-6 h-6 bg-slate-200 dark:bg-dark-border rounded-full flex items-center justify-center text-xs font-bold text-slate-600 dark:text-dark-text-disabled">
                            {flatPhotosList[selectedPhotoIndex].uploadedBy.substring(0,2).toUpperCase()}
                         </div>
                         {flatPhotosList[selectedPhotoIndex].uploadedBy}
                      </div>
                   </div>
                   )}
                </div>

                <div className="pt-6">
                   <button 
                     onClick={() => handleIsolatedPrint(`photo-preview-print-${selectedPhotoIndex}`)}
                     className="w-full py-2.5 bg-slate-50 dark:bg-dark-bg hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                   >
                     <Printer className="w-4 h-4" />
                     Imprimer cette photo
                   </button>
                   
                   {/* Hidden element just for printing this specific photo nicely */}
                   
                </div>
             </div>
          </div>
        </div>
              </>
      )}
    </div>
  );
}
